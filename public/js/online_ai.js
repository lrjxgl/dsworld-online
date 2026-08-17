/**
 * ============================================================
 *  三国·烽烟 联机版 — 玩家 AI 托管（自动指挥）
 *
 *  每个玩家可在对局中开启"AI 托管"：让大模型代替自己决策。
 *  - 选择服务商（默认 deepseek / glm / qwen，支持自定 OpenAI 兼容接口）
 *  - 填入自己的 api_key，填写游戏策略（自然语言）
 *  - AI 依据策略 + 本地战场快照，生成"指挥指令 JSON"，再由客户端下发指令
 *  - API Key 只保存在本人浏览器 localStorage，不上传服务器
 * ============================================================
 */
window.PlayerAI = (function () {
  'use strict';

  // ===== 默认服务商（OpenAI 标准接口） =====
  var PROVIDERS = [
    { key: 'deepseek', name: 'DeepSeek',     base: 'https://api.deepseek.com/v1',            model: 'deepseek-chat' },
    { key: 'glm',      name: '智谱 GLM',     base: 'https://open.bigmodel.cn/api/paas/v4',    model: 'glm-4-flash' },
    { key: 'qwen',     name: '通义千问 Qwen', base: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-plus' }
  ];
  var DEFAULT_STRATEGY = [
    '前期（<12 分钟）：优先保证经济。持续训练农民直到农民上限，建造农屋(cottage)提升农民上限；',
    '尽快建造兵营(barracks)并训练步兵(dunbing)积累兵力；派农民采金/伐木不要空闲。',
    '中期：升级主城(townhall)和兵营，建造防御塔(tower)、粮田(farmfield)、伐木场(lumbermill)、粮仓(granary)；',
    '兵力≥8 时进攻敌方主城，兵力不足时先清剿地图上的野怪(monster)练级拿资源。',
    '后期：保持经济与军事平衡，兵力充足时全力摧毁敌方所有主城。',
    '防守优先级最高：当自家主城或建筑正被攻击时，优先撤回部队防守、修复受损建筑，不要外出。'
  ].join(' ');

  var settings = null;          // { provider, apiKey, base, model, strategy, on }
  var tickPlayers = [];         // 最近一次 tick 的玩家资源快照
  var curTick = 0;              // 最近一次 tick 的服务器模拟 tick 数（换算游戏时间/阶段）
  var enabled = false;          // AI 托管是否开启
  var inGame = false;           // 是否在对局中
  var decideTimer = 0;          // 决策周期计时（秒）
  var DECIDE_INTERVAL = 6;      // 每次决策间隔（秒）
  var pending = null;           // 进行中的请求（避免并发）
  var lastStatus = { ok: null, error: null, time: null, count: 0 };
  var snapCache = null;         // 用于同周期内多次取快照
  var cmdLog = [];              // 最近几轮的指挥命令列表（对局内展示）

  /* ================= 设置存取 ================= */
  function loadSettings() {
    try {
      settings = JSON.parse(localStorage.getItem('sg_ai_settings') || 'null') || {};
    } catch (e) { settings = {}; }
    if (!settings.provider) settings.provider = 'deepseek';
    // 保证 base/model 跟随服务商（允许自定义）
    var pr = providerInfo(settings.provider);
    settings.base = settings.base || (pr && pr.base) || 'https://api.deepseek.com/v1';
    settings.model = settings.model || (pr && pr.model) || 'deepseek-chat';
    settings.strategy = settings.strategy || DEFAULT_STRATEGY;
    settings.on = !!settings.on;
    return settings;
  }
  function saveSettings() {
    try { localStorage.setItem('sg_ai_settings', JSON.stringify(settings)); } catch (e) { /* ignore */ }
  }
  function providerInfo(key) {
    for (var i = 0; i < PROVIDERS.length; i++) if (PROVIDERS[i].key === key) return PROVIDERS[i];
    return null;
  }
  function setSettings(s) {
    settings = s || {};
    saveSettings();
  }
  function getSettings() { return settings; }
  function isConfigured() {
    return !!settings && !!settings.apiKey;
  }

  // ===== 对战状态更新（main.js 每 tick 调用） =====
  function updateTick(playersList, tickNum) {
    tickPlayers = playersList || [];
    curTick = tickNum || curTick;
    snapCache = null;
    if (enabled && inGame && !pending) updateDecision();
  }

  // ===== 对局生命周期 =====
  function onGameStart() {
    inGame = true;
    // 不从 settings.on 恢复：以当前开关状态（用户在大厅看到的）为准，
    // 避免刷新页面后旧持久化状态导致"大厅显示关、进对局却托管"
    snapCache = null;
    decideTimer = 0;
    cmdLog.length = 0;   // 新对局清空指挥命令日志
  }
  function onGameEnd() { inGame = false; enabled = false; }

  /* ================= 战场快照 ================= */
  function myPlayerData() {
    for (var i = 0; i < tickPlayers.length; i++) {
      if (tickPlayers[i].id === Game.getMyId()) return tickPlayers[i];
    }
    return null;
  }
  function snapshot() {
    if (snapCache) return snapCache;
    var me = myPlayerData();
    if (!me || !me.alive) return snapCache = null;

    var ents = Game.allEntities();
    var mine = [];
    var enemies = [];
    var monsters = [];
    var resources = [];
    var townhall = null, barracks = null;
    Object.keys(ents).forEach(function (id) {
      var e = ents[id];
      if (!e) return;
      var item = {
        id: e.id, k: e.kind, t: e.type, o: e.owner,
        x: Math.round(e.rx), z: Math.round(e.rz),
        hp: Math.round(e.hp || 0), m: e.maxHp || 0,
        s: e.state || '', lv: e.lv || 1, rally: e.rally, qt: e.queueLen || 0
      };
      if (e.kind === 1 && e.owner === me.id) {
        mine.push(item);
        if (e.type === 'hero') item.isHero = true;
      } else if (e.kind === 2 && e.owner === me.id) {
        mine.push(item);
        if (e.type === 'townhall') townhall = item;
        if (e.type === 'barracks') barracks = item;
      } else if ((e.kind === 1 || e.kind === 2) && e.owner !== me.id && e.owner !== undefined && e.owner !== null) {
        enemies.push(item);
      } else if (e.kind === 5) {
        monsters.push(item);
      } else if (e.kind === 3) {
        resources.push(item);
      }
    });

    var farmers = mine.filter(function (u) { return u.k === 1 && u.t === 'farmer'; });
    var soldiers = mine.filter(function (u) { return u.k === 1 && u.t !== 'farmer'; });
    // 已投入人口 = 已生成单位 + 训练队列中的单位（与服务器口径一致，防止队列绕过上限）
    var farmCommitted = farmers.length, armyCommitted = soldiers.length;
    mine.forEach(function (u) {
      if (u.k === 2 && u.t === 'townhall') farmCommitted += (u.qt || 0);
      else if (u.k === 2 && u.t === 'barracks') armyCommitted += (u.qt || 0);
    });
    var enemyUnits = enemies.filter(function (e) { return e.k === 1; });
    var enemyBldgs = enemies.filter(function (e) { return e.k === 2; });
    var enemyTH = enemyBldgs.filter(function (b) { return b.t === 'townhall'; });

    var underAttack = enemies.some(function (e) {
      var th = townhall;
      if (!th) return false;
      return e.k === 1 && Math.hypot(e.x - th.x, e.z - th.z) < 35;
    });

    // 游戏时间与阶段（与策略中的"前期/中期/后期"对应，供分阶段策略判断）
    var gameMin = curTick / GAMEDATA.TICK_RATE / 60;
    var phase = gameMin < 12 ? '前期' : (gameMin < 25 ? '中期' : '后期');

    snapCache = {
      resource: {
        gold: Math.round(me.gold || 0), food: Math.round(me.food || 0), wood: Math.round(me.wood || 0)
      },
      gameTime: Math.round(gameMin * 10) / 10 + ' 分钟',
      phase: phase,
      townhall: townhall, barracks: barracks,
      farmers: farmers.length,
      farmerCommitted: farmCommitted,
      farmerCap: (townhall ? GAMEDATA.FARMER.capPerTownhall : 0) +
        mine.filter(function (u) { return u.k === 2 && u.t === 'cottage' && u.s !== 'construct'; }).length * GAMEDATA.FARMER.capPerCottage,
      soldiers: soldiers.length,
      armyCommitted: armyCommitted,
      armyCap: (townhall ? GAMEDATA.ARMY.capPerTownhall : 0) +
        mine.filter(function (u) { return u.k === 2 && u.t === 'tent' && u.s !== 'construct'; }).length * GAMEDATA.ARMY.capPerTent,
      myBuildings: mine.filter(function (u) { return u.k === 2; }),
      enemyTownhalls: enemyTH.length,
      enemySoldiers: enemyUnits.length,
      enemyBuildings: enemyBldgs.length,
      monsters: monsters.length,
      underAttack: underAttack,
      heroAlive: soldiers.some(function (u) { return u.isHero; })
    };
    return snapCache;
  }

  /* ================= 指令执行 ================= */
  function findMyBuildings(type) {
    var out = [];
    var ents = Game.allEntities();
    Object.keys(ents).forEach(function (id) {
      var e = ents[id];
      if (e && e.kind === 2 && e.type === type && e.owner === Game.getMyId()) out.push(e);
    });
    return out;
  }
  function myCombatUnits() {
    var out = [];
    var ents = Game.allEntities();
    Object.keys(ents).forEach(function (id) {
      var e = ents[id];
      if (e && e.kind === 1 && e.type !== 'farmer' && e.owner === Game.getMyId()) out.push(e);
    });
    return out;
  }
  function myFarmers() {
    var out = [];
    var ents = Game.allEntities();
    Object.keys(ents).forEach(function (id) {
      var e = ents[id];
      if (e && e.kind === 1 && e.type === 'farmer' && e.owner === Game.getMyId()) out.push(e);
    });
    return out;
  }
  function nearestEntity(list, x, z) {
    var best = null, bd = Infinity;
    list.forEach(function (e) {
      var d = Math.hypot(e.rx - x, e.rz - z);
      if (d < bd) { bd = d; best = e; }
    });
    return best;
  }

  function placeBuildingNear(key, near) {
    var def = GAMEDATA.BUILDINGS[key];
    if (!def) return;
    var nr = def.hitR !== undefined ? def.hitR : def.foot;
    var bx = near.rx, bz = near.rz;
    for (var att = 0; att < 14; att++) {
      var ang = Math.random() * Math.PI * 2;
      var r = 6 + att * 2 + Math.random() * 4;
      var x = bx + Math.cos(ang) * r;
      var z = bz + Math.sin(ang) * r;
      if (Math.hypot(x, z) > (window._mapSize || 300) - 5) continue;
      // 检查与所有我方建筑的间距
      var ok = true;
      var ents = Game.allEntities();
      Object.keys(ents).forEach(function (id) {
        var e = ents[id];
        if (!e || e.kind !== 2 || e.owner !== Game.getMyId()) return;
        var ed = GAMEDATA.BUILDINGS[e.type];
        var er = (ed && (ed.hitR !== undefined ? ed.hitR : ed.foot)) || 2;
        if (Math.hypot(e.rx - x, e.rz - z) < er + nr + 1.5) ok = false;
      });
      if (!ok) continue;
      Net.sendCmd({ type: 'build', key: key, x: Math.round(x), z: Math.round(z) });
      return;
    }
  }

  function execTrain(typeKey, count) {
    count = Math.max(0, Math.floor(count || 0));
    var from = (typeKey === 'farmer') ? 'townhall' : 'barracks';
    var bldgs = findMyBuildings(from);
    var i = 0;
    while (i < count && bldgs.length) {
      var b = bldgs[i % bldgs.length];
      if (b && b.state === 'built') {
        Net.sendCmd(typeKey === 'farmer' ? { type: 'trainFarmer', buildingId: b.id } : { type: 'train', buildingId: b.id, typeKey: typeKey });
      }
      i++;
    }
  }

  function execAttack() {
    var units = myCombatUnits();
    if (!units.length) return;
    var ents = Game.allEntities();
    var me = Game.getMyId();
    var target = null, bd = Infinity;
    // 优先敌方主城，其次敌方单位，最后野怪
    Object.keys(ents).forEach(function (id) {
      var e = ents[id];
      if (!e || e.kind === 4 || e.kind === 3) return;
      if (e.owner === me || e.owner === undefined || e.owner === null) return;
      if (e.kind === 2 && e.type === 'townhall') { if (e.hp > 0 && Math.hypot(e.rx - units[0].rx, e.rz - units[0].rz) < bd) { bd = Math.hypot(e.rx - units[0].rx, e.rz - units[0].rz); target = e; } }
    });
    if (!target) {
      Object.keys(ents).forEach(function (id) {
        var e = ents[id];
        if (!e || e.kind === 4 || e.kind === 3) return;
        if (e.owner === me || e.owner === undefined || e.owner === null) return;
        if (e.hp > 0 && Math.hypot(e.rx - units[0].rx, e.rz - units[0].rz) < bd) { bd = Math.hypot(e.rx - units[0].rx, e.rz - units[0].rz); target = e; }
      });
    }
    if (target) {
      units.forEach(function (u) { Net.sendCmd({ type: 'attack', unitIds: [u.id], targetId: target.id }); });
    } else {
      // 没有敌人就攻击移动
      var th = findMyBuildings('townhall')[0];
      if (th) {
        var tx = th.rx + (Math.random() * 2 - 1) * 80;
        var tz = th.rz + (Math.random() * 2 - 1) * 80;
        units.forEach(function (u) { Net.sendCmd({ type: 'attackMove', unitIds: [u.id], x: Math.round(tx), z: Math.round(tz) }); });
      }
    }
  }

  function execDefend() {
    var th = findMyBuildings('townhall')[0];
    if (!th) return;
    // 撤回主城附近的作战单位回防；深入敌方腹地（已投入进攻）的部队留在前线施压，
    // 避免整个部队在地图上来回空跑。
    var recallR = Math.max(60, Math.min(160, (window._mapSize || 300) * 0.4));
    var units = myCombatUnits();
    units.forEach(function (u) {
      var d = Math.hypot(u.rx - th.rx, u.rz - th.rz);
      if (d > 20 && d <= recallR) Net.sendCmd({ type: 'move', unitIds: [u.id], x: Math.round(th.rx), z: Math.round(th.rz) });
    });
  }

  // 将一轮指挥指令转成可读文本并记入日志
  function recordCmd(cmd) {
    var parts = [];
    var tr = cmd.train || {};
    if (tr.farmer > 0) parts.push('训练 农民×' + tr.farmer);
    ['dunbing', 'gongbing', 'qiangbing', 'qibing', 'paobing'].forEach(function (k) {
      if (tr[k] > 0) parts.push('训练 ' + (GAMEDATA.UNITS[k] ? GAMEDATA.UNITS[k].name : k) + '×' + tr[k]);
    });
    (cmd.build || []).forEach(function (key) {
      parts.push('建造 ' + (GAMEDATA.BUILDINGS[key] ? GAMEDATA.BUILDINGS[key].name : key));
    });
    if (cmd.upgrade) parts.push('升级 ' + (GAMEDATA.BUILDINGS[cmd.upgrade] ? GAMEDATA.BUILDINGS[cmd.upgrade].name : cmd.upgrade));
    if (cmd.attack) parts.push('⚔️ 进攻敌方');
    if (cmd.defend) parts.push('🛡️ 防守基地');
    cmdLog.unshift({ time: Date.now(), text: parts.length ? parts.join(' · ') : '（维持现状）' });
    if (cmdLog.length > 20) cmdLog.pop();
  }

  function execCommand(cmd) {
    if (!cmd) return;
    recordCmd(cmd);
    var snap = snapshot();
    var tr = cmd.train || {};
    if (snap) {
      // 训练硬门槛：按"已投入人口(含训练队列)"校验剩余名额，避免人口满后 AI 仍反复下发训练命令
      var fRoom = Math.max(0, snap.farmerCap - snap.farmerCommitted);
      if (tr.farmer > 0 && fRoom > 0) execTrain('farmer', Math.min(tr.farmer, fRoom, 4));
      var aRoom = Math.max(0, snap.armyCap - snap.armyCommitted);
      ['dunbing', 'gongbing', 'qiangbing', 'qibing', 'paobing'].forEach(function (k) {
        if (tr[k] > 0 && aRoom > 0) {
          var n = Math.min(tr[k], aRoom, 4);
          execTrain(k, n);
          aRoom -= n;
        }
      });
    } else {
      if (tr.farmer > 0) execTrain('farmer', Math.min(tr.farmer, 4));
      ['dunbing', 'gongbing', 'qiangbing', 'qibing', 'paobing'].forEach(function (k) {
        if (tr[k] > 0) execTrain(k, Math.min(tr[k], 4));
      });
    }
    // 建造
    (cmd.build || []).forEach(function (key) {
      var th = findMyBuildings('townhall')[0];
      if (th) placeBuildingNear(key, th);
    });
    // 升级
    if (cmd.upgrade) {
      var bldgs = findMyBuildings(cmd.upgrade);
      if (bldgs.length) {
        var b = bldgs[0];
        var def = GAMEDATA.BUILDINGS[b.type];
        if (def && def.canUpgrade && b.lv < (def.maxLv || 3) && b.state === 'built') {
          Net.sendCmd({ type: 'upgrade', buildingId: b.id });
        }
      }
    }
    // 进攻 / 防守：仅当基地真正被攻击时才撤回防守；否则执行进攻/清野。
    // （避免模型频繁输出 defend 导致部队在进攻途中被反复召回、遇到敌人就撤退）
    if (snap && snap.underAttack) execDefend();
    else if (cmd.attack) execAttack();
  }

  /* ================= AI 决策（OpenAI 标准接口） ================= */
  function systemPrompt(strategyText) {
    var lines = [
      '你是一个即时战略(RTS)游戏"三国·烽烟"中，一位玩家的AI军师。',
      '你的唯一职责：严格执行下方【玩家的游戏策略】，帮玩家赢得游戏。',
      '',
      '★★★★★【玩家的游戏策略】（最高优先级指令，必须逐条严格执行）★★★★★',
      strategyText || '（未填写策略，请按通用稳健玩法决策）',
      '',
      '---------------------- 战场快照字段说明 ----------------------',
      '你每回合会收到"当前战场状态"JSON，关键字段：',
      '  gameTime 当前游戏时间(分钟)；phase 当前阶段(前期<12分钟/中期<25分钟/后期)；',
      '  resource:{gold,food,wood} 我方资源；farmers/farmerCommitted/farmerCap 农民数/含训练队列的投入数/上限；soldiers/armyCommitted/armyCap 兵力/含训练队列的投入数/上限；',
      '  townhall/barracks 我方对应建筑(含lv,hp)；myBuildings 我方建筑列表(含type,lv)；',
      '  enemyTownhalls 敌方主城数；enemySoldiers 敌方兵力；enemyBuildings 敌方建筑数；',
      '  monsters 野怪数；underAttack 基地是否正被攻击；heroAlive 英雄是否存活。',
      '注意：游戏时间与阶段是重要的决策依据。策略中针对"前期/中期/后期"的要求，必须匹配当前 phase 执行。',
      '',
      '---------------------- 通用能力与规则 ----------------------',
      '可用建筑（建造需农民在基地附近，会自动找空位）：',
      '  townhall主城(升级提高人口上限)、barracks兵营(训练士兵)、tower防御塔、',
      '  farmfield粮田(产粮)、granary粮仓(金/粮加成)、lumbermill伐木场(木加成)、',
      '  cottage农屋(提高农民上限)、tent帐篷(提高军队上限)。',
      '兵营训练：dunbing步兵/1级、gongbing弓兵/2级、qiangbing枪兵/2级、qibing骑兵/3级、paobing炮兵/3级。',
      '农民在 townhall 训练，成本很低(40金/10粮/5木)；资源由空闲农民自动采集。',
      '',
      '输出必须是一个合法 JSON 对象，不要任何其他文字、markdown代码块或注释。',
      'JSON 字段说明：',
      '  "train": { "farmer": 数量, "dunbing": 数量, "gongbing": 数量, "qiangbing": 数量, "qibing": 数量, "paobing": 数量 }',
      '  "build": ["barracks","cottage","tower","farmfield","granary","lumbermill","tent"]',
      '  "upgrade": "townhall" | "barracks" | "tower" | "farmfield" | null',
      '  "attack": true|false  是否派军队主动进攻敌人/清剿野怪',
      '  "defend": true|false  是否撤回部队防守基地',
      '',
      '【铁律】',
      '- 你的策略（★★★★★部分）是最优先级，与下面通用规则冲突时，一律以策略为准。',
      '- 每回合必须给出至少一个【有效动作】。输出空指令({"train":{},"build":[],"upgrade":null,"attack":false,"defend":false})属于严重失职，将被系统立即否决。',
      '- 资源暂时不足时，也要给出当前阶段最该做的最低成本动作，例如：',
      '  农民没满就训练农民(成本极低)；没兵营且金木足够就建造兵营；有兵营就训练步兵攒兵；',
      '  兵力≥6 就 attack 清野/进攻。不要因为"暂时没资源"就维持现状。',
      '- 严禁连续输出空指令或"维持现状"；本回合必须持续推进玩家策略。',
      '- underAttack=true（基地正被攻击）时优先 defend。',
      '- 农民达到 farmerCap、士兵达到 armyCap 上限时（含训练队列中的单位，即 farmerCommitted/armyCommitted 已满）不要再训练对应单位。',
      '',
      '示例（你返回的必须是这种非空 JSON）：',
      '{"train":{"farmer":2,"dunbing":1},"build":["cottage"],"upgrade":null,"attack":false,"defend":false}'
    ];
    return lines.join('\n');
  }

  function buildMessages(snapshot, strategyText) {
    return [
      { role: 'system', content: systemPrompt(strategyText) },
      { role: 'user', content: '当前战场状态：\n' + JSON.stringify(snapshot) + '\n\n请给出本回合指挥指令。' }
    ];
  }

  function callAI(snapshot) {
    var s = loadSettings();
    if (!s.apiKey) return Promise.reject(new Error('未配置 API Key，请在 AI 设置中填写'));
    var base = (s.base || '').replace(/\/+$/, '');
    var messages = buildMessages(snapshot, s.strategy || DEFAULT_STRATEGY);
    var body = {
      model: s.model || 'deepseek-chat',
      messages: messages,
      temperature: s.temperature,
      max_tokens: 10000,
      stream: false,
      // 所有服务商统一：要求 JSON 输出 + 关闭思考模式（加快响应，避免 reasoning_content 干扰）
      response_format: { type: 'json_object' },
      thinking: { type: 'disabled' }
    };

    return fetch(base + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + s.apiKey
      },
      body: JSON.stringify(body)
    }).then(function (res) {
      if (!res.ok) {
        return res.text().then(function (txt) {
          throw new Error('API ' + res.status + ': ' + (txt || res.statusText).slice(0, 200));
        });
      }
      return res.json();
    }).then(function (data) {
      var content = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      if (!content) throw new Error('API 返回为空');
      return parseCommand(content);
    });
  }

  function parseCommand(text) {
    if (!text) return null;
    var t = String(text).trim();
    var m = t.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (m) t = m[1].trim();
    var obj = null;
    try { obj = JSON.parse(t); }
    catch (e) {
      var o = t.match(/\{[\s\S]*\}/);
      if (o) { try { obj = JSON.parse(o[0]); } catch (e2) { obj = null; } }
    }
    if (!obj || typeof obj !== 'object') return null;
    return {
      train: obj.train || {},
      build: Array.isArray(obj.build) ? obj.build.slice(0, 4) : [],
      upgrade: obj.upgrade || null,
      attack: !!obj.attack,
      defend: !!obj.defend
    };
  }

  // 判断指令是否"空指令"（无任何有效动作）
  function isEmptyCommand(cmd) {
    if (!cmd) return true;
    var tr = cmd.train || {};
    var hasTrain = Object.keys(tr).some(function (k) { return tr[k] > 0; });
    return !hasTrain && !(cmd.build && cmd.build.length) && !cmd.upgrade && !cmd.attack && !cmd.defend;
  }

  // 当模型连续输出空指令时，依据快照做最小化自动决策兜底，保证 AI 持续行动（避免"维持现状"刷屏）
  // 采用"优先经济→补兵营→练兵→补人口/经济建筑→兵力足够则进攻"的稳健节奏，且保证指令永远非空。
  function fallbackCommand(snap) {
    var cmd = { train: {}, build: [], upgrade: null, attack: false, defend: false };
    if (!snap) return cmd;
    var r = snap.resource || {};
    var gold = r.gold || 0, food = r.food || 0, wood = r.wood || 0;
    function afford(c) { return (!c.gold || gold >= c.gold) && (!c.food || food >= c.food) && (!c.wood || wood >= c.wood); }
    function hasBld(t) { return snap.myBuildings.some(function (b) { return b.t === t; }); }

    // 1. 基地受袭 → 防守（最高优先）
    if (snap.underAttack) cmd.defend = true;

    // 2. 经济：补农民（成本最低、回报最高，优先于其他）
    if (snap.farmerCommitted < snap.farmerCap && afford(GAMEDATA.FARMER.trainCost)) {
      cmd.train.farmer = Math.min(2, snap.farmerCap - snap.farmerCommitted);
    }

    // 3. 缺兵营建兵营
    if (!snap.barracks && afford({ gold: GAMEDATA.BUILDINGS.barracks.costs.gold, wood: GAMEDATA.BUILDINGS.barracks.costs.wood })) {
      cmd.build.push('barracks');
    }

    // 4. 有兵营则训练步兵攒兵（人口未满）
    if (snap.barracks && snap.armyCommitted < snap.armyCap && afford(GAMEDATA.TRAIN.dunbing.cost)) {
      cmd.train.dunbing = Math.min(2, snap.armyCap - snap.armyCommitted);
    }

    // 5. 关键人口/经济建筑（各一座即可，避免刷屏重复建造）
    if (!hasBld('cottage') && afford(GAMEDATA.BUILDINGS.cottage.costs)) cmd.build.push('cottage');
    if (!hasBld('tent') && afford(GAMEDATA.BUILDINGS.tent.costs)) cmd.build.push('tent');
    if (!hasBld('farmfield') && afford(GAMEDATA.BUILDINGS.farmfield.costs)) cmd.build.push('farmfield');
    if (!hasBld('lumbermill') && afford(GAMEDATA.BUILDINGS.lumbermill.costs)) cmd.build.push('lumbermill');

    // 6. 兵力足够 → 主动进攻/清野
    if (snap.soldiers >= 6 && (snap.enemyTownhalls > 0 || snap.monsters > 0)) cmd.attack = true;

    // 7. 兜底：即使资源紧张也给出最低成本动作，保证指令非空（避免"维持现状"刷屏）
    if (isEmptyCommand(cmd)) {
      if (snap.farmerCommitted < snap.farmerCap) cmd.train.farmer = 1;                       // 农民永远值得训练
      else if (snap.barracks && snap.armyCommitted < snap.armyCap) cmd.train.dunbing = 1;
      else if (!hasBld('tent')) cmd.build.push('tent');
      else if (!hasBld('cottage')) cmd.build.push('cottage');
      else if (!hasBld('farmfield')) cmd.build.push('farmfield');
      else if (!hasBld('lumbermill')) cmd.build.push('lumbermill');
      else if (snap.soldiers > 0) cmd.attack = true;                                  // 至少有兵就出动
      else cmd.train.farmer = 1;                                                      // 最终保底
    }
    return cmd;
  }

  function updateDecision() {
    if (!enabled || !inGame) return;
    if (pending) return;
    decideTimer += (1 / GAMEDATA.TICK_RATE);
    if (decideTimer < DECIDE_INTERVAL) return;
    decideTimer = 0;
    var snap = snapshot();
    if (!snap) return;
    pending = true;
    callAI(snap).then(function (cmd) {
      pending = false;
      if (cmd) {
        lastStatus = { ok: true, error: null, time: Date.now(), count: (lastStatus.count || 0) + 1 };
        if (isEmptyCommand(cmd)) cmd = fallbackCommand(snap);   // 空指令 → 自动兜底，保证持续行动
        execCommand(cmd);
      } else {
        lastStatus = { ok: false, error: 'AI 返回无法解析的指令', time: Date.now(), count: lastStatus.count || 0 };
      }
    }).catch(function (err) {
      pending = false;
      lastStatus = { ok: false, error: (err && err.message) || String(err), time: Date.now(), count: lastStatus.count || 0 };
      console.warn('[PlayerAI]', err);
    });
  }

  /* ================= 开关 ================= */
  function setEnabled(v) {
    enabled = !!v;
    settings.on = enabled;
    saveSettings();
    decideTimer = 0;
  }
  function isEnabled() { return enabled; }
  function getStatus() { return lastStatus; }
  function getCmdLog() { return cmdLog; }

  /* ================= 提供配置给 UI ================= */
  function getProviders() { return PROVIDERS; }

  return {
    loadSettings: loadSettings,
    saveSettings: saveSettings,
    getSettings: getSettings,
    setSettings: setSettings,
    isConfigured: isConfigured,
    updateTick: updateTick,
    onGameStart: onGameStart,
    onGameEnd: onGameEnd,
    setEnabled: setEnabled,
    isEnabled: isEnabled,
    getStatus: getStatus,
    getCmdLog: getCmdLog,
    getProviders: getProviders,
    _debug: { snapshot: snapshot }
  };
})();
