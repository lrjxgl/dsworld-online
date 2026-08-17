/**
 * ============================================================
 *  三国·烽烟 联机版 — UI / HUD（大厅、资源、选择、建造、小地图、聊天）
 * ============================================================
 */
window.UI = (function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  var rooms = [];
  var roomDetail = null;   // {roomId, name, maxPlayers, hostId, players:[...]}
  var myPlayerId = null;
  var myName = localStorage.getItem('sg_online_name') || '';
  var inGame = false;      // 是否在对局中（决定 AI 面板显示设置还是指挥命令）
  var cmdRefreshTimer = null;

  /* ---------- 初始化绑定 ---------- */
  function init() {
    // 大厅
    $('btn-login').addEventListener('click', doLogin);
    $('inp-name').addEventListener('keydown', function (e) { if (e.key === 'Enter') doLogin(); });
    $('btn-create').addEventListener('click', doCreateRoom);
    if (myName) $('inp-name').value = myName;

    // 对局
    $('chat-input').addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target.value.trim()) {
        Net.chat(e.target.value.trim());
        e.target.value = '';
      }
    });
    // 聊天折叠/展开（默认折叠）
    $('chat-head').addEventListener('click', toggleChat);
    $('chat-toggle').addEventListener('click', function (e) { e.stopPropagation(); toggleChat(); });

    // 小地图点击 → 移动相机
    $('minimap').addEventListener('click', function (e) {
      var rect = $('minimap').getBoundingClientRect();
      var nx = (e.clientX - rect.left) / rect.width;
      var ny = (e.clientY - rect.top) / rect.height;
      var M = window._mapSize || 260;
      var x = (nx - 0.5) * 2 * M;
      var z = -(ny - 0.5) * 2 * M;
      Renderer.focus(x, z);
    });

    // AI 托管
    $('btn-ai-toggle').addEventListener('click', toggleAIPanel);
    $('btn-ai-host').addEventListener('click', toggleAI);
    $('btn-ai-lobby').addEventListener('click', toggleAIPanel);
    $('ai-close').addEventListener('click', function () { $('ai-panel').classList.add('hidden'); });
    $('ai-provider').addEventListener('change', onAIProviderChange);
    $('ai-save').addEventListener('click', saveAI);
    $('ai-toggle').addEventListener('click', toggleAI);
    // AI 指挥命令面板（对局内）
    $('ai-cmd-close').addEventListener('click', function () { $('ai-cmd-panel').classList.add('hidden'); stopCmdRefresh(); });
    PlayerAI.loadSettings();
    refreshAIHostBtn();
  }

  /* ================= AI 托管 ================= */
  function toggleAIPanel() {
    if (inGame) {
      // 对局内：只展示 AI 指挥命令列表
      var cp = $('ai-cmd-panel');
      if (cp.classList.contains('hidden')) { refreshAICommands(); cp.classList.remove('hidden'); startCmdRefresh(); }
      else { cp.classList.add('hidden'); stopCmdRefresh(); }
    } else {
      var panel = $('ai-panel');
      if (panel.classList.contains('hidden')) {
        loadAIForm();
        panel.classList.remove('hidden');
      } else {
        panel.classList.add('hidden');
      }
    }
  }
  function startCmdRefresh() {
    stopCmdRefresh();
    cmdRefreshTimer = setInterval(refreshAICommands, 1500);
  }
  function stopCmdRefresh() {
    if (cmdRefreshTimer) { clearInterval(cmdRefreshTimer); cmdRefreshTimer = null; }
  }
  function refreshAICommands() {
    if (!$('ai-cmd-panel').classList.contains('hidden')) {
      var log = PlayerAI.getCmdLog() || [];
      var el = $('ai-cmd-list');
      if (!log.length) {
        el.innerHTML = '<p class="ai-cmd-empty">暂无指挥命令' + (PlayerAI.isEnabled() ? '（等待 AI 决策…）' : '（开启托管后显示）') + '</p>';
      } else {
        el.innerHTML = log.map(function (c) {
          var d = new Date(c.time);
          var hm = (d.getHours() < 10 ? '0' : '') + d.getHours() + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes() + ':' + (d.getSeconds() < 10 ? '0' : '') + d.getSeconds();
          return '<div class="ai-cmd-item"><span class="ai-cmd-time">' + hm + '</span><span class="ai-cmd-text">' + esc(c.text) + '</span></div>';
        }).join('');
      }
    }
  }
  function loadAIForm() {
    var s = PlayerAI.getSettings();
    $('ai-provider').value = s.provider || 'deepseek';
    $('ai-key').value = s.apiKey || '';
    $('ai-base').value = s.base || '';
    $('ai-model').value = s.model || '';
    $('ai-temp').value = (typeof s.temperature === 'number') ? s.temperature : 0.2;
    $('ai-strategy').value = s.strategy || '';
    onAIProviderChange();
    refreshAIStatus();
  }
  function onAIProviderChange() {
    var key = $('ai-provider').value;
    var provs = PlayerAI.getProviders();
    for (var i = 0; i < provs.length; i++) {
      if (provs[i].key === key) {
        // 仅当用户未手动改过 base/model 时套用默认值
        if (!$('ai-base').value || $('ai-base').dataset.auto !== '0') { $('ai-base').value = provs[i].base; $('ai-base').dataset.auto = '1'; }
        if (!$('ai-model').value || $('ai-model').dataset.auto !== '0') { $('ai-model').value = provs[i].model; $('ai-model').dataset.auto = '1'; }
        return;
      }
    }
  }
  function saveAI() {
    PlayerAI.setSettings({
      provider: $('ai-provider').value,
      apiKey: $('ai-key').value.trim(),
      base: $('ai-base').value.trim(),
      model: $('ai-model').value.trim(),
      strategy: $('ai-strategy').value.trim(),
      temperature: Math.min(2, Math.max(0, parseFloat($('ai-temp').value) || 0.2)),
      on: PlayerAI.isEnabled()
    });
    toast(PlayerAI.isConfigured() ? '✅ AI 设置已保存' : '⚠️ 请填写 API Key');
    refreshAIStatus();
  }
  function toggleAI() {
    var next = !PlayerAI.isEnabled();
    if (next && !PlayerAI.isConfigured()) {
      toast('⚠️ 请先保存 API Key');
      return;
    }
    PlayerAI.setEnabled(next);
    $('btn-ai-toggle').classList.toggle('on', next);
    refreshAIHostBtn();
    toast(next ? '🤖 AI 托管已开启' : '🤖 AI 托管已关闭');
    refreshAIStatus();
  }
  // 主界面 AI 托管快捷按钮状态
  function refreshAIHostBtn() {
    var b = $('btn-ai-host');
    if (!b) return;
    var on = PlayerAI.isEnabled();
    b.classList.toggle('on', on);
    b.textContent = on ? '🤖 托管中' : '🤖 AI托管';
  }
  function refreshAIStatus() {
    var s = PlayerAI.getSettings();
    var st = PlayerAI.getStatus();
    var el = $('ai-status-text');
    var txt = '未开启';
    if (PlayerAI.isEnabled()) {
      txt = st.ok === true ? ('✅ 托管中 · 已决策 ' + (st.count || 0) + ' 次') : (st.ok === false ? '⚠️ ' + st.error : '托管中…');
    } else if (s && s.apiKey) {
      txt = '已配置，未开启';
    }
    el.textContent = txt;
    el.className = PlayerAI.isEnabled() ? (st.ok === false ? 'err' : 'on') : '';
    var t = $('ai-toggle');
    if (t) t.textContent = PlayerAI.isEnabled() ? '关闭托管' : '开启托管';
    // 同步更新命令面板状态
    var ce = $('ai-cmd-status');
    if (ce) {
      ce.textContent = txt;
      ce.className = 'ai-cmd-status' + (PlayerAI.isEnabled() ? (st.ok === false ? ' err' : ' on') : '');
    }
    // 同步更新主界面 AI 托管快捷按钮
    refreshAIHostBtn();
  }

  function doLogin() {
    var name = $('inp-name').value.trim() || '玩家' + Math.floor(Math.random() * 90 + 10);
    myName = name;
    localStorage.setItem('sg_online_name', name);
    Net.login(name);
    toast('已登录：' + name);
  }
  function doCreateRoom() {
    var name = $('inp-room-name').value.trim() || '三国战场';
    var max = parseInt($('sel-max').value, 10) || 8;
    var ptype = $('sel-ptype').value || 'all';
    Net.createRoom(name, max, ptype);
  }

  /* ---------- 大厅 ---------- */
  // 当前玩家类型：以 AI 托管开关为准
  function myPtype() { return PlayerAI.isEnabled() ? 'ai' : 'manual'; }
  function ptypeLabel(t) {
    return t === 'manual' ? '仅限手动' : t === 'ai' ? '仅限AI' : '全部皆可';
  }
  function renderLobby(list) {
    rooms = list || [];
    var el = $('room-list');
    if (!rooms.length) { el.innerHTML = '<p class="room-empty">暂无房间，点击「创建房间」开战</p>'; return; }
    var inRoomId = roomDetail ? roomDetail.roomId : null;
    el.innerHTML = rooms.map(function (r) {
      var inMe = r.id === inRoomId;
      return '<div class="room-item">' +
        '<div><div class="ri-name">' + esc(r.name) + '</div>' +
        '<div class="ri-meta">' + r.playerCount + '/' + r.maxPlayers + ' 人 · ' + (r.started ? '对战中' : ('房主 ' + esc(r.hostName))) + ' · ' + ptypeLabel(r.ptype) + '</div></div>' +
        '<button class="btn sm" data-join="' + r.id + '" ' + ((r.started || inMe) ? 'disabled' : '') + '>' + (inMe ? '已在房间中' : '加入') + '</button></div>';
    }).join('');
    el.querySelectorAll('[data-join]').forEach(function (b) {
      b.addEventListener('click', function () { Net.joinRoom(b.getAttribute('data-join'), myPtype()); });
    });
  }

  function renderRoomDetail() {
    var el = $('room-detail');
    if (!roomDetail) { el.innerHTML = '<p class="empty">加入房间后此处显示玩家列表</p>'; return; }
    var r = roomDetail;
    var host = r.hostId === myPlayerId;
    var html = '<div class="rd-info">房间：' + esc(r.name) + '（' + r.players.length + '/' + r.maxPlayers + '）· 类型 ' + ptypeLabel(r.ptype) + '</div>';
    html += r.players.map(function (p) {
      var c = GAMEDATA.COLORS[p.colorIdx] || 0xffffff;
      var isMe = p.id === myPlayerId;
      return '<div class="rd-player">' +
        '<span class="rd-color" style="background:#' + c.toString(16).padStart(6, '0') + '"></span>' +
        '<span class="rd-name">' + esc(p.name) + (isMe ? '（我）' : '') + '</span>' +
        (p.ptype ? '<span class="rd-tag">' + ptypeLabel(p.ptype) + '</span>' : '') +
        (p.host ? '<span class="rd-tag">👑 房主</span>' : '') +
        (p.ready ? '<span class="rd-tag" style="color:#58c95f">已准备</span>' : '') +
        '</div>';
    }).join('');
    html += '<div class="rd-actions">';
    if (host) html += '<button id="btn-start" class="btn primary">⚔️ 开始游戏</button>';
    else html += '<button id="btn-ready" class="btn">准备 / 取消</button>';
    html += '<button id="btn-leave" class="btn danger">离开房间</button>';
    html += '</div>';
    el.innerHTML = html;

    if ($('btn-start')) $('btn-start').addEventListener('click', function () { Net.requestStart(); });
    if ($('btn-ready')) $('btn-ready').addEventListener('click', function () {
      var p = roomDetail.players.find(function (x) { return x.id === myPlayerId; });
      Net.setReady(!(p && p.ready));
    });
    if ($('btn-leave')) $('btn-leave').addEventListener('click', function () { Net.leaveRoom(); });
  }

  /* ---------- 对局 HUD ---------- */
  function showGame() { inGame = true; $('lobby-screen').classList.add('hidden'); $('hud').classList.remove('hidden'); }
  function showLobby() { inGame = false; stopCmdRefresh(); $('ai-cmd-panel').classList.add('hidden'); $('hud').classList.add('hidden'); $('lobby-screen').classList.remove('hidden'); refreshAIHostBtn(); }

  function updateHUD(playersList) {
    var me = null;
    (playersList || []).forEach(function (p) { if (p.id === Game.getMyId()) me = p; });
    if (!me) return;
    $('res-gold').textContent = me.gold;
    $('res-food').textContent = me.food;
    $('res-wood').textContent = me.wood;

    // 人口（士兵/农民 = 已生成 + 训练队列中；上限 = 主城*6+农屋/帐篷*6，与服务器口径一致，仅统计已建成建筑）
    var farm = 0, farmCap = 0, army = 0, armyCap = 0;
    Object.keys(Game.allEntities()).forEach(function (id) {
      var e = Game.allEntities()[id];
      if (!e || e.owner !== me.id || e.kind === 4) return;
      if (e.kind === 1) { if (e.type === 'farmer') farm++; else army++; }
      if (e.kind === 2) {
        if (e.type === 'townhall') {
          if (e.state !== 'construct') { farmCap += GAMEDATA.FARMER.capPerTownhall; armyCap += GAMEDATA.ARMY.capPerTownhall; }
          if (e.queueLen) farm += e.queueLen;                    // 主城队列 = 农民
        }
        if (e.type === 'cottage' && e.state !== 'construct') farmCap += GAMEDATA.FARMER.capPerCottage;
        if (e.type === 'tent' && e.state !== 'construct') armyCap += GAMEDATA.ARMY.capPerTent;
        if (e.type === 'barracks' && e.queueLen) army += e.queueLen;   // 兵营队列 = 战斗单位
      }
    });
    $('res-farm').textContent = farm; $('res-farm-cap').textContent = farmCap;
    $('res-army').textContent = army; $('res-army-cap').textContent = armyCap;

    // 玩家状态
    var players = Game.getPlayers();
    var chips = (playersList || []).map(function (p) {
      var c = GAMEDATA.COLORS[p.c] || 0xffffff;
      return '<span class="hp-chip' + (p.alive ? '' : ' dead') + '"><span class="dot" style="background:#' + c.toString(16).padStart(6, '0') + '"></span>' + esc(p.name) + '</span>';
    }).join('');
    $('hud-players').innerHTML = chips;
  }

  /* ---------- 选择面板 ---------- */
  function refreshSelection() {
    var panel = $('sel-panel');
    var ids = Game.getSelectedIds();
    if (!ids.length) { panel.classList.add('hidden'); panel.innerHTML = ''; refreshSkillBar(); return; }
    var ents = ids.map(function (id) { return Game.getEntity(id); }).filter(Boolean);
    var units = ents.filter(function (e) { return e.kind === 1 && e.owner === Game.getMyId(); });
    var buildings = ents.filter(function (e) { return e.kind === 2 && e.owner === Game.getMyId(); });

    var html = '';
    if (units.length) {
      var farmerCount = units.filter(function (u) { return u.type === 'farmer'; }).length;
      var combatCount = units.length - farmerCount;
      html += '<div class="sp-title">已选单位 ×' + units.length + '</div>';
      html += '<div class="sp-info">农民 ' + farmerCount + ' · 战斗 ' + combatCount + '</div>';
      if (farmerCount) html += '<div class="sp-btns"><button class="btn" data-act="build">🏗️ 建造</button><button class="btn" data-act="stop">⏹ 停止</button></div>';
      if (combatCount) html += '<div class="sp-btns"><button class="btn" data-act="stop">⏹ 停止</button></div>';
    } else if (buildings.length) {
      var b = buildings[0];
      var name = (GAMEDATA.BUILDINGS[b.type] && GAMEDATA.BUILDINGS[b.type].name) || b.type;
      html += '<div class="sp-title">' + name + ' Lv.' + b.lv + '</div>';
      html += '<div class="sp-info">HP ' + Math.round(b.hp || 0) + ' / ' + (b.maxHp || 0) + '</div>';
      if (b.state === 'construct') html += '<div class="sp-info">建造中 ' + Math.round(b.buildProgress || 0) + '%</div>';
      if (b.curTrain > 0) html += '<div class="sp-info">训练中… ' + Math.round(b.curTrain) + 's</div>';

      html += '<div class="sp-btns">';
      if (b.type === 'townhall' && b.state === 'built') html += '<button class="btn" data-act="trainFarmer">👨‍🌾 训练农民</button>';
      if (b.type === 'barracks') {
        // 出兵去向：基地 / 英雄
        var rally = b.rally || 'base';
        html += '<div class="sp-info">出兵去向：' + (rally === 'hero' ? '👑 英雄' : '🏠 基地') + '</div>';
        html += '<div class="sp-btns">'
          + '<button class="btn' + (rally === 'base' ? ' active' : '') + '" data-act="setRally" data-target="base">🏠 基地</button>'
          + '<button class="btn' + (rally === 'hero' ? ' active' : '') + '" data-act="setRally" data-target="hero">👑 英雄</button>'
          + '</div>';
        html += '<div class="sp-btns">';
        Object.keys(GAMEDATA.TRAIN).forEach(function (k) {
          var t = GAMEDATA.TRAIN[k];
          if (t.from !== 'barracks') return;
          var locked = t.reqLv > b.lv;
          var cost = '💰' + t.cost.gold + ' 🌾' + t.cost.food + ' 🪵' + t.cost.wood;
          html += '<button class="btn' + (locked ? ' locked' : '') + '" data-act="train" data-type="' + k + '" ' + (locked ? 'disabled' : '') + '>' + (GAMEDATA.UNITS[k] ? GAMEDATA.UNITS[k].icon : '') + ' ' + (GAMEDATA.UNITS[k] ? GAMEDATA.UNITS[k].name : k) + '<br><small>' + cost + '</small></button>';
        });
        html += '</div>';
      }
      if (GAMEDATA.BUILDINGS[b.type] && GAMEDATA.BUILDINGS[b.type].canUpgrade && b.lv < GAMEDATA.BUILDINGS[b.type].maxLv && b.state === 'built') {
        html += '<button class="btn" data-act="upgrade">⬆️ 升级</button>';
      }
      if (b.type !== 'townhall') html += '<button class="btn danger" data-act="demolish">🧱 拆除</button>';
      html += '</div>';
    } else {
      panel.classList.add('hidden'); panel.innerHTML = '';
      refreshSkillBar();
      return;
    }
    panel.innerHTML = html;
    panel.classList.remove('hidden');
    refreshSkillBar();
    panel.querySelectorAll('[data-act]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var act = btn.getAttribute('data-act');
        var type = btn.getAttribute('data-type');
        if (act === 'build') toggleBuildPanel();
        else if (act === 'stop') Net.sendCmd({ type: 'stop', unitIds: ids });
        else if (act === 'trainFarmer') Net.sendCmd({ type: 'trainFarmer', buildingId: ids[0] });
        else if (act === 'setRally') {
          Net.sendCmd({ type: 'setRally', buildingId: ids[0], target: btn.getAttribute('data-target') });
          setTimeout(function () { refreshSelection(); }, 120);   // 等服务器回包后刷新按钮高亮
        }
        else if (act === 'train') Net.sendCmd({ type: 'train', buildingId: ids[0], typeKey: type });
        else if (act === 'upgrade') Net.sendCmd({ type: 'upgrade', buildingId: ids[0] });
        else if (act === 'demolish') {
          if (window.confirm('确定拆除该建筑？（返还 50% 建造资源）')) {
            Net.sendCmd({ type: 'demolish', buildingId: ids[0] });
          }
        }
      });
    });
  }

  function showEnemyInfo(e) {
    var name = e.kind === 2 ? (GAMEDATA.BUILDINGS[e.type] ? GAMEDATA.BUILDINGS[e.type].name : e.type) : (GAMEDATA.UNITS[e.type] ? GAMEDATA.UNITS[e.type].name : e.type);
    $('sel-panel').innerHTML = '<div class="sp-title">' + name + '</div><div class="sp-info">敌方 · HP ' + Math.round(e.hp || 0) + ' / ' + (e.maxHp || 0) + '</div>';
    $('sel-panel').classList.remove('hidden');
  }

  /* ---------- 英雄技能栏 ---------- */
  // 施法方式：点击技能按钮直接施放（以英雄自身为中心，无需选择目标）
  function refreshSkillBar() {
    var panel = $('skill-panel');
    var hero = Game.getMyHero && Game.getMyHero();
    if (!hero) { panel.classList.add('hidden'); panel.innerHTML = ''; return; }
    var def = GAMEDATA.UNITS.hero;
    var mp = hero.mp === undefined ? 0 : hero.mp;
    var maxMp = def.maxMp || 100;
    var mpPct = Math.max(0, Math.min(100, mp / maxMp * 100));
    var html = '<div class="sk-hero"><span class="sk-name">' + def.icon + ' ' + def.name + '</span>' +
      '<div class="sk-mpbar"><i style="width:' + mpPct + '%"></i></div>' +
      '<span class="sk-mptxt">' + Math.round(mp) + '/' + maxMp + '</span></div>';
    html += '<div class="sk-btns">';
    (hero.skills || def.defaultSkills || []).forEach(function (key) {
      var s = GAMEDATA.SKILLS[key];
      if (!s) return;
      var cd = (hero.skillCd && hero.skillCd[key]) || 0;
      var ready = cd <= 0 && mp >= (s.mpCost || 0);
      html += '<div class="sk-btn' + (ready ? '' : ' disabled') + '" data-skill="' + s.key + '" title="' + esc(s.name) + '：' + esc(s.desc) + '（法力 ' + (s.mpCost || 0) + '，冷却 ' + s.cd + 's）">' +
        '<span class="sk-ico">' + s.icon + '</span><span>' + s.name + '</span>' +
        '<small>' + (cd > 0 ? Math.ceil(cd) + 's' : (s.mpCost || 0) + '⚡') + '</small>' +
        (cd > 0 ? '<span class="sk-cd">' + Math.ceil(cd) + '</span>' : '') +
        '</div>';
    });
    html += '</div>';
    panel.innerHTML = html;
    panel.classList.remove('hidden');
    panel.querySelectorAll('[data-skill]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var key = btn.getAttribute('data-skill');
        var s = GAMEDATA.SKILLS[key];
        var hero2 = Game.getMyHero();
        if (!hero2 || !s) return;
        var cd2 = (hero2.skillCd && hero2.skillCd[key]) || 0;
        var mp2 = hero2.mp === undefined ? 0 : hero2.mp;
        if (cd2 > 0 || mp2 < (s.mpCost || 0)) { toast('⚠️ ' + s.name + ' 未就绪（冷却中或法力不足）'); return; }
        // 直接施法
        Net.sendCmd({ type: 'skill', unitIds: [hero2.id], skillKey: key });
        toast(s.icon + ' 施放「' + s.name + '」');
      });
    });
  }

  // 每帧更新法力条/冷却数字（不重建按钮）
  function updateSkillBar() {
    var panel = $('skill-panel');
    if (panel.classList.contains('hidden')) return;
    var hero = Game.getMyHero && Game.getMyHero();
    if (!hero) { refreshSkillBar(); return; }
    var def = GAMEDATA.UNITS.hero;
    var mp = hero.mp === undefined ? 0 : hero.mp;
    var maxMp = def.maxMp || 100;
    var mpBar = panel.querySelector('.sk-mpbar i');
    if (mpBar) mpBar.style.width = Math.max(0, Math.min(100, mp / maxMp * 100)) + '%';
    var mpTxt = panel.querySelector('.sk-mptxt');
    if (mpTxt) mpTxt.textContent = Math.round(mp) + '/' + maxMp;
    panel.querySelectorAll('.sk-btn').forEach(function (btn) {
      var key = btn.getAttribute('data-skill');
      var s = GAMEDATA.SKILLS[key];
      if (!s) return;
      var cd = (hero.skillCd && hero.skillCd[key]) || 0;
      var ready = cd <= 0 && mp >= (s.mpCost || 0);
      btn.classList.toggle('disabled', !ready);
      var cdEl = btn.querySelector('.sk-cd');
      if (cd > 0) {
        if (!cdEl) {
          cdEl = document.createElement('span');
          cdEl.className = 'sk-cd';
          btn.appendChild(cdEl);
        }
        cdEl.textContent = Math.ceil(cd);
      } else if (cdEl) {
        cdEl.remove();
      }
      var small = btn.querySelector('small');
      if (small) small.textContent = cd > 0 ? Math.ceil(cd) + 's' : (s.mpCost || 0) + '⚡';
    });
  }

  /* ---------- 建造面板 ---------- */
  function toggleBuildPanel() {
    if ($('build-panel').classList.contains('hidden')) renderBuildPanel();
    else hideBuildPanel();
  }
  function hideBuildPanel() { $('build-panel').classList.add('hidden'); }
  function renderBuildPanel() {
    var panel = $('build-panel');
    var html = '';
    Object.keys(GAMEDATA.BUILDINGS).forEach(function (k) {
      var def = GAMEDATA.BUILDINGS[k];
      if (k === 'townhall' || def.buildTime <= 0) return;
      var cost = '💰' + (def.costs.gold || 0) + ' 🪵' + (def.costs.wood || 0);
      html += '<div class="bp-item" data-build="' + k + '">' +
        '<span class="bp-name">' + def.icon + ' ' + def.name + '</span>' +
        '<span class="bp-cost">' + cost + '</span>' +
        '<span class="bp-cost">' + (def.buildTime || 0) + 's</span></div>';
    });
    html += '<button class="btn bp-cancel" id="bp-cancel">取消</button>';
    panel.innerHTML = html;
    panel.querySelectorAll('[data-build]').forEach(function (b) {
      b.addEventListener('click', function () { Input.startBuild(b.getAttribute('data-build')); });
    });
    $('bp-cancel').addEventListener('click', hideBuildPanel);
    panel.classList.remove('hidden');
  }

  /* ---------- 聊天 / 提示 ---------- */
  function toggleChat() {
    var c = $('chat');
    var collapsed = c.classList.toggle('collapsed');
    $('chat-toggle').textContent = collapsed ? '展开' : '收起';
    if (!collapsed) $('chat-input').focus();
  }

  function addChat(ev) {
    var log = $('chat-log');
    var div = document.createElement('div');
    div.innerHTML = '<span class="who">' + esc(ev.from) + '：</span>' + esc(ev.text);
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
  }
  var toastEl = null;
  function toast(text) {
    var box = $('msg-toast');
    var t = document.createElement('div');
    t.className = 'toast';
    t.textContent = text;
    box.appendChild(t);
    setTimeout(function () { t.remove(); }, 3200);
  }

  /* ---------- 结算 ---------- */
  function showGameOver(winnerId) {
    var ov = $('gameover-overlay');
    var win = winnerId === Game.getMyId();
    var name = Game.getPlayers()[winnerId] ? Game.getPlayers()[winnerId].name : '未知';
    ov.innerHTML = '<div class="go-box glass">' +
      '<h2 class="' + (win ? 'win' : 'lose') + '">' + (win ? '🏆 胜 利' : '💀 败 北') + '</h2>' +
      '<div class="go-desc">' + (win ? '你荡平了所有敌人！' : '胜者是：' + esc(name)) + '</div>' +
      '<button class="btn primary" id="go-back">返回大厅</button></div>';
    ov.classList.remove('hidden');
    $('go-back').addEventListener('click', function () {
      ov.classList.add('hidden');
      Net.leaveRoom();
    });
  }

  /* ---------- 小地图 ---------- */
  function updateMinimap() {
    var canvas = $('minimap');
    var ctx = canvas.getContext('2d');
    var W = canvas.width, H = canvas.height;
    var M = window._mapSize || 260;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#1c2f4a';
    ctx.fillRect(0, 0, W, H);
    function mx(x) { return (x / (M * 2) + 0.5) * W; }
    function mz(z) { return (z / (M * 2) + 0.5) * H; }

    var ents = Game.allEntities();
    Object.keys(ents).forEach(function (id) {
      var e = ents[id];
      if (!e) return;
      var px = mx(e.rx), py = mz(e.rz);
      if (e.kind === 3) { // 资源
        ctx.fillStyle = e.type === 'gold' ? '#d8c24a' : (e.type === 'forest' ? '#3f7a35' : '#b8a24a');
        ctx.fillRect(px - 2, py - 2, 4, 4);
      } else if (e.kind === 2) { // 建筑
        var c = Game.colorHex(e.owner);
        ctx.fillStyle = '#' + c.toString(16).padStart(6, '0');
        ctx.fillRect(px - 3, py - 3, 6, 6);
      } else if (e.kind === 1) { // 单位
        var c2 = Game.colorHex(e.owner);
        var isMe = e.owner === Game.getMyId();
        ctx.fillStyle = isMe ? '#ffffff' : ('#' + c2.toString(16).padStart(6, '0'));
        ctx.beginPath();
        ctx.arc(px, py, isMe ? 2.2 : 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.strokeStyle = '#3a5575';
    ctx.strokeRect(0, 0, W, H);
    // 当前位置：固定宽度的方框，仅标记当前视野所在位置（不做缩放/旋转）
    var t = Renderer.getTarget();
    if (t) {
      var BOX = 8;   // 固定半宽（像素），不随缩放/视角变化
      var cx = mx(t.x), cy = mz(t.z);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(cx - BOX, cy - BOX, BOX * 2, BOX * 2);
      ctx.lineWidth = 1;
    }
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

  /* ---------- 网络事件绑定 ---------- */
  function bindNet() {
    Net.on('lobby', function (msg) { renderLobby(msg.rooms); });
    Net.on('joined', function (msg) { myPlayerId = msg.playerId; });
    Net.on('room', function (msg) {
      roomDetail = msg;
      renderRoomDetail();
      showLobby();
    });
    Net.on('leftRoom', function () {
      roomDetail = null;
      $('gameover-overlay').classList.add('hidden');
      $('hud').classList.add('hidden');
      showLobby();
    });
    Net.on('chat', function (msg) { addChat(msg); });
    Net.on('error', function (msg) { toast('⚠️ ' + msg.text); });
  }

  return {
    init: init,
    bindNet: bindNet,
    renderLobby: renderLobby,
    renderRoomDetail: renderRoomDetail,
    showGame: showGame,
    showLobby: showLobby,
    updateHUD: updateHUD,
    refreshSelection: refreshSelection,
    showEnemyInfo: showEnemyInfo,
    refreshSkillBar: refreshSkillBar,
    updateSkillBar: updateSkillBar,
    toggleBuildPanel: toggleBuildPanel,
    hideBuildPanel: hideBuildPanel,
    addChat: addChat,
    toast: toast,
    showGameOver: showGameOver,
    updateMinimap: updateMinimap,
    refreshAIStatus: refreshAIStatus,
    toggleAI: toggleAI
  };
})();
