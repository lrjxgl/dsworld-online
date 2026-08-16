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
  function updateTick(playersList) {
    tickPlayers = playersList || [];
    snapCache = null;
    if (enabled && inGame && !pending) updateDecision();
  }

  // ===== 对局生命周期 =====
  function onGameStart() {
    inGame = true;
    enabled = !!settings.on;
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
        s: e.state || '', lv: e.lv || 1, rally: e.rally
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
    var enemyUnits = enemies.filter(function (e) { return e.k === 1; });
    var enemyBldgs = enemies.filter(function (e) { return e.k === 2; });
    var enemyTH = enemyBldgs.filter(function (b) { return b.t === 'townhall'; });

    var underAttack = enemies.some(function (e) {
      var th = townhall;
      if (!th) return false;
      return e.k === 1 && Math.hypot(e.x - th.x, e.z - th.z) < 35;
    });

    snapCache = {
      resource: {
        gold: Math.round(me.gold || 0), food: Math.round(me.food || 0), wood: Math.round(me.wood || 0)
      },
      townhall: townhall, barracks: barracks,
      farmers: farmers.length,
      farmerCap: (townhall ? GAMEDATA.FARMER.capBase + townhall.lv * GAMEDATA.FARMER.capPerTownhallLv : 0) +
        mine.filter(function (u) { return u.k === 2 && u.t === 'cottage'; }).length * GAMEDATA.FARMER.capPerCottage,
      soldiers: soldiers.length,
      armyCap: Math.min(GAMEDATA.ARMY.maxCap, (townhall ? GAMEDATA.ARMY.capBase + townhall.lv * GAMEDATA.ARMY.capPerTownhallLv : 0) +
        mine.filter(function (u) { return u.k === 2 && u.t === 'tent'; }).length * GAMEDATA.ARMY.capPerTent),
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
    // 撤回所有外出作战单位到主城附近
    var units = myCombatUnits();
    units.forEach(function (u) {
      var d = Math.hypot(u.rx - th.rx, u.rz - th.rz);
      if (d > 20) Net.sendCmd({ type: 'move', unitIds: [u.id], x: Math.round(th.rx), z: Math.round(th.rz) });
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
    if (tr.farmer > 0 && snap) {
      var fCap = snap.farmerCap;
      if (snap.farmers < fCap) execTrain('farmer', Math.min(tr.farmer, 4));
    }
    ['dunbing', 'gongbing', 'qiangbing', 'qibing', 'paobing'].forEach(function (k) {
      if (tr[k] > 0) execTrain(k, Math.min(tr[k], 4));
    });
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
    // 进攻 / 防守
    if (cmd.defend) execDefend();
    else if (cmd.attack) execAttack();
  }

  /* ================= AI 决策（OpenAI 标准接口） ================= */
  function systemPrompt(strategyText) {
    var lines = [
      '你是一个即时战略(RTS)游戏"三国·烽烟"中，一位玩家的AI军师。',
      '你的目标是：发展经济、训练军队、摧毁所有敌人的主城，同时保护自己的主城不被摧毁。',
      '你每个决策周期会收到一次"战场状态快照"，请输出下一步要执行的"指挥指令"。',
      '',
      '可用建筑（建造需要农民在基地附近，会自动寻找空位）：',
      '  townhall主城(升级提高人口上限)、barracks兵营(训练士兵)、tower防御塔、',
      '  farmfield粮田(产粮)、granary粮仓(金币/粮草加成)、lumbermill伐木场(木材加成)、',
      '  cottage农屋(提高农民上限)、tent帐篷(提高军队上限)。',
      '兵营训练：dunbing步兵/reqLv1、gongbing弓兵/reqLv2、qiangbing枪兵/reqLv2、qibing骑兵/reqLv3、paobing炮兵/reqLv3。',
      '农民在 townhall 训练（trainFarmer）。资源由空闲农民自动采集。',
      '',
      '输出必须是一个合法 JSON 对象，不要任何其他文字、markdown代码块或注释。',
      '即使无事可做也必须输出完整 JSON：{"train":{},"build":[],"upgrade":null,"attack":false,"defend":false}',
      'JSON 字段说明：',
      '  "train": { "farmer": 数量, "dunbing": 数量, "gongbing": 数量, "qiangbing": 数量, "qibing": 数量, "paobing": 数量 }',
      '     —— 本周期要训练的单位数量（0或省略表示不训练）',
      '  "build": ["barracks","cottage","tower","farmfield","granary","lumbermill","tent"]',
      '     —— 要建造的建筑key数组（无需建则为空数组[]）',
      '  "upgrade": "townhall" | "barracks" | "tower" | "farmfield" | null',
      '     —— 要升级的建筑key（无需升级则为null）',
      '  "attack": true | false',
      '     —— 是否派军队主动进攻敌人/清剿野怪',
      '  "defend": true | false',
      '     —— 是否撤回部队防守基地（被攻击时优先）',
      '',
      '【重要规则】',
      '- underAttack=true（基地正被攻击）时，必须 defend=true，不要 attack。',
      '- 农民达到 farmerCap 上限时不要再训练农民。',
      '- 士兵达到 armyCap 上限时不要再训练士兵。',
      '- 前期优先经济（训练农民/建农屋），尽快出兵营训练士兵。',
      '- 兵力充足时进攻敌方主城；兵力不足时先清剿野怪拿资源练级。',
      '- 敌我资源、兵力、建筑数量仅供参考，结合策略合理决策。'
    ];
    lines.push('', '【玩家的游戏策略】（必须严格遵守）', strategyText || '（未填写，请按通用稳健玩法决策）');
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
      temperature: 0.3,
      max_tokens: 4000,
      stream: false
    };
    // 兼容 json_mode（DeepSeek 支持）
    if (s.provider === 'deepseek') body.response_format = { type: 'json_object' };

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
