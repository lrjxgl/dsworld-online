/**
 * ============================================================
 *  三国·烽烟 联机版 — 客户端游戏状态与渲染同步
 *  维护服务器状态的客户端镜像，并驱动 Three.js 实体可视化
 * ============================================================
 */
window.Game = (function () {
  'use strict';

  var myId = null;
  var mapSize = GAMEDATA.MAP_SIZE;
  var players = {};               // id -> {id,name,colorIdx,alive}
  var entities = {};              // id -> client entity
  var selected = {};              // id -> true（已选中的我方单位）
  var scene, camera;
  var statics = new THREE.Group(); // 静态地形装饰
  var fxGroup = new THREE.Group();  // 特效（伤害数字等）
  var damageTexts = [];
  var showHpBars = true;          // Ctrl+Z 血条显示开关
  // 英雄模型注册 id（与 models/heroes/*.js 中的 id 保持一致）
  var heroIdByColor = [
    'default_general', 'caocao_v2', 'dianwei', 'guanyu_v3_noweapon', 'huangzhong', 'liubei_v2', 'lvbu_v3_noweapon', 'machao',
    'simayi', 'sunquan_v2', 'xiahoudun', 'xuchu', 'zhangfei_v3_noweapon', 'zhaoyun_v3_noweapon', 'zhugeliang', 'zhouyu'
  ];

  function init() {
    scene = Renderer.getScene();
    camera = Renderer.getCamera();
    scene.add(statics);
    scene.add(fxGroup);
  }

  function colorHex(playerId) {
    var p = players[playerId];
    var idx = p ? p.colorIdx : 0;
    return GAMEDATA.COLORS[idx];
  }
  function colorIdxOf(playerId) {
    var p = players[playerId];
    return p ? p.colorIdx : 0;
  }
  function colorStyle(playerId) {
    var c = colorHex(playerId);
    return '#' + c.toString(16).padStart(6, '0');
  }

  /* ============ 服务器状态应用 ============ */
  function setMyId(id) { myId = id; }
  function getMyId() { return myId; }

  function applyPlayers(list) {
    players = {};
    (list || []).forEach(function (p) {
      players[p.id] = { id: p.id, name: p.name, colorIdx: p.c, alive: p.alive === 1 };
    });
  }

  function applyFull(state) {
    // 全量重建
    clearAll();
    mapSize = state.mapSize || GAMEDATA.MAP_SIZE;
    window._mapSize = mapSize;
    Renderer.setMapSize(mapSize, state.spawns);
    applyPlayers(state.players);
    (state.entities || []).forEach(function (e) { upsert(e); });
  }

  function applyDelta(delta) {
    if (delta.players) applyPlayers(delta.players);
    (delta.changed || []).forEach(function (e) { upsert(e); });
    (delta.removed || []).forEach(function (id) { remove(id); });
    (delta.events || []).forEach(handleEvent);
  }

  function clearAll() {
    var ids = Object.keys(entities);
    ids.forEach(function (id) {
      var e = entities[id];
      if (e.visual && e.visual.parent) e.visual.parent.remove(e.visual);
      if (e.hpBar && e.hpBar.parent) e.hpBar.parent.remove(e.hpBar);
      if (e.ring && e.ring.parent) e.ring.parent.remove(e.ring);
    });
    entities = {};
    selected = {};
  }
  // 离开对局返回大厅时清空本地状态
  function reset() {
    clearAll();
    skillFx.length = 0;
  }

  /* ============ 实体 upsert/remove ============ */
  function upsert(c) {
    var e = entities[c.id];
    if (!e) {
      e = { id: c.id, kind: c.k, targetX: c.x, targetZ: c.z, rx: c.x, rz: c.z, rotY: c.r || 0, rrot: c.r || 0, targetRot: c.r || 0 };
      entities[c.id] = e;
      buildVisual(e, c);
    } else {
      e.targetX = c.x; e.targetZ = c.z;
      e.targetRot = c.r || 0;
      if (c.hp !== undefined) e.hp = c.hp;
      if (c.m !== undefined) e.maxHp = c.m;
      if (c.lv !== undefined) e.lv = c.lv;
      if (c.s !== undefined && e.state !== c.s) {
        var oldState = e.state;
        e.state = c.s;
        // 建筑状态变化（construct→built）：地基重建为完整建筑
        if (c.k === 2 && e.visual && ((oldState === 'construct') !== (c.s === 'construct'))) {
          rebuildVisual(e, c);
        }
      }
      if (c.bp !== undefined) e.buildProgress = c.bp;
      if (c.qt !== undefined) e.queueLen = c.qt;
      if (c.ct !== undefined) e.curTrain = c.ct;
      if (c.rly !== undefined) e.rally = c.rly;
      if (c.ti !== undefined) e.targetId = c.ti;
      if (c.mp !== undefined) e.mp = c.mp;               // 英雄法力值
      if (c.scd !== undefined) e.skillCd = c.scd;        // 英雄技能冷却
      if (c.sk !== undefined) e.skills = c.sk;           // 英雄技能列表（2 默认 + 4 随机）
    }
    // 首次设置 hp / 类型信息
    if (e.hp === undefined && c.hp !== undefined) e.hp = c.hp;
    if (e.maxHp === undefined && c.m !== undefined) e.maxHp = c.m;
    if (c.g !== undefined) e.gathered = c.g === 1;

    // 投射物不参与平滑（目标点由 targetId 驱动）
    if (e.kind === 4 && e.targetId) {
      e.targetX = c.x; e.targetZ = c.z;
    }
  }

  function remove(id) {
    var e = entities[id];
    if (!e) return;
    if (e.visual && e.visual.parent) e.visual.parent.remove(e.visual);
    if (e.hpBar && e.hpBar.parent) e.hpBar.parent.remove(e.hpBar);
    if (e.ring && e.ring.parent) e.ring.parent.remove(e.ring);
    delete entities[id];
    delete selected[id];
    if (onSelectionChanged) onSelectionChanged();
  }

  /* ============ 模型构建 ============ */
  // 建造中的建筑：仅显示地基底座（配合 buildProgress 略微抬高/不显示已建成外观）
  function buildFoundation(c) {
    var g = new THREE.Group();
    var def = GAMEDATA.BUILDINGS[c.t];
    var w, d;
    if (def && def.rect) {
      w = def.hitW; d = def.hitD;
    } else {
      var r = (def && (def.hitR || def.foot)) || 2;
      w = r * 2; d = r * 2;
    }
    // 石质底座
    var baseMat = new THREE.MeshLambertMaterial({ color: 0x8a8270 });
    var base = new THREE.Mesh(new THREE.BoxGeometry(w, 0.25, d), baseMat);
    base.position.y = 0.125;
    g.add(base);
    // 边缘土方/木框
    var frameMat = new THREE.MeshLambertMaterial({ color: 0x6b4a2a });
    var hw = w / 2, hd = d / 2;
    [
      { s: [w, 0.1, 0.12], p: [0, 0.08, -hd + 0.06] },
      { s: [w, 0.1, 0.12], p: [0, 0.08, hd - 0.06] },
      { s: [0.12, 0.1, d], p: [-hw + 0.06, 0.08, 0] },
      { s: [0.12, 0.1, d], p: [hw - 0.06, 0.08, 0] }
    ].forEach(function (f) {
      var m = new THREE.Mesh(new THREE.BoxGeometry(f.s[0], f.s[1], f.s[2]), frameMat);
      m.position.set(f.p[0], f.p[1], f.p[2]);
      g.add(m);
    });
    g.traverse(function (m) { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    return g;
  }

  function buildModel(c) {
    var g = new THREE.Group();
    var teamIdx = c.o;

    if (c.k === 1) { // 单位
      if (c.t === 'farmer') {
        g.add(SG.SOLDIER_MODELS.get('farmer') ? SG.SOLDIER_MODELS.get('farmer').fn({ color: colorHex(teamIdx) }) : new THREE.Mesh());
      } else if (c.t === 'hero') {
        var hid = heroIdByColor[colorIdxOf(teamIdx)] || 'default';
        var heroDef = SG.HERO_MODELS.get(hid);
        g.add(heroDef ? heroDef.fn({ color: colorHex(teamIdx), scale: 1.6 }) : new THREE.Mesh());
      } else {
        var sd = SG.SOLDIER_MODELS.get(c.t);
        g.add(sd ? sd.fn({ color: colorHex(teamIdx) }) : new THREE.Mesh());
      }
      g.traverse(function (m) { if (m.isMesh) { m.castShadow = true; } });
    } else if (c.k === 2) { // 建筑
      // 建造中：只显示地基底座，建成后显示完整建筑
      if (c.s === 'construct' || (c.bp !== undefined && c.bp < 100)) {
        g.add(buildFoundation(c));
      } else {
        var bd = SG.BUILDING_MODELS.get(c.t);
        if (bd) {
          var opts = {};
          if (c.t === 'townhall' || c.t === 'tower') opts.lv = c.lv || 1;
          g.add(bd.fn(opts));
        }
      }
      g.traverse(function (m) { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    } else if (c.k === 3) { // 资源
      if (c.t === 'gold') {
        var mine = SG.BUILDING_MODELS.get('gold_mine');
        if (mine) { var mg = mine.fn({}); mg.scale.setScalar(1); g.add(mg); }
      } else if (c.t === 'forest') {
        var tree = SG.FLORA_MODELS.get('tree');
        if (tree) { var tg = tree.fn({}); var s = 0.8 + Math.random() * 0.5; tg.scale.setScalar(s); g.add(tg); }
      } else if (c.t === 'grain') {
        var wf = SG.STATIC_OBJECT_MODELS.get('wheat_field');
        if (wf) { var wg = wf.fn({}); wg.scale.setScalar(1.2); g.add(wg); }
      }
    } else if (c.k === 5) { // 野怪（中立敌对）
      g.add(SG.MODELS.buildMonster(c.t));
      g.traverse(function (m) { if (m.isMesh) { m.castShadow = true; } });
    } else if (c.k === 4) { // 投射物
      var cone = new THREE.ConeGeometry(0.18, 0.9, 5);
      var coneMat = new THREE.MeshLambertMaterial({ color: 0xd8a84a });
      var cm = new THREE.Mesh(cone, coneMat);
      cm.rotation.x = Math.PI / 2;
      cm.position.y = 1.2;
      g.add(cm);
    }
    return g;
  }

  function buildVisual(e, c) {
    var isResource = (c.k === 3);
    var g = buildModel(c);
    if (isResource) e.isResource = true;
    if (c.k === 4) e.isProjectile = true;

    e.visual = g;
    e.snap = c;
    e.type = c.t;
    e.hp = c.hp; e.maxHp = c.m; e.lv = c.lv || 1; e.state = c.s; e.buildProgress = c.bp; e.queueLen = c.qt; e.curTrain = c.ct; e.targetId = c.ti;
    e.rally = c.rly || 'base';
    e.mp = c.mp; e.skillCd = c.scd; e.skills = c.sk;   // 英雄法力/冷却/技能列表
    e.owner = c.o;

    g.position.set(c.x, 0, c.z);
    g.rotation.y = c.r || 0;

    // 血条（资源/投射物不显示）
    if (!isResource && c.k !== 4) {
      e.hpBar = makeHpBar();
      e.hpBar.visible = showHpBars;
      scene.add(e.hpBar);
    }
    // 阵营环（单位/建筑；野怪中立不显示）
    if (!isResource && c.k !== 4 && c.k !== 5 && c.o !== undefined) {
      e.ring = makeRing(colorHex(c.o));
      scene.add(e.ring);
    }
    scene.add(g);
  }

  /* 素材加载完成后重建所有实体视觉（start 先于模型就绪到达时修正空模型） */
  function rebuildVisuals() {
    var ids = Object.keys(entities);
    ids.forEach(function (id) {
      var e = entities[id];
      if (!e || !e.snap) return;
      // 用当前状态合成快照（避免建造完成的建筑被重建为地基）
      var snap = e.snap;
      var c = { k: snap.k, t: snap.t, o: snap.o, lv: e.lv !== undefined ? e.lv : snap.lv, s: e.state || snap.s, bp: e.buildProgress !== undefined ? e.buildProgress : snap.bp };
      var g = buildModel(c);
      g.position.set(e.rx, 0, e.rz);
      g.rotation.y = e.rrot;
      if (e.visual && e.visual.parent) e.visual.parent.remove(e.visual);
      e.visual = g;
      scene.add(g);
    });
  }

  // 单个实体重建视觉（状态变化时：建造地基→完整建筑）
  function rebuildVisual(e, c) {
    var g = buildModel(c || e.snap);
    g.position.set(e.rx, 0, e.rz);
    g.rotation.y = e.rrot;
    if (e.visual && e.visual.parent) e.visual.parent.remove(e.visual);
    e.visual = g;
    scene.add(g);
  }

  function makeHpBar() {
    var canvas = document.createElement('canvas');
    canvas.width = 64; canvas.height = 8;
    var tex = new THREE.CanvasTexture(canvas);
    var mat = new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true });
    var sp = new THREE.Sprite(mat);
    sp.scale.set(2.4, 0.3, 1);
    sp.renderOrder = 10;
    sp.userData.canvas = canvas;
    sp.userData.tex = tex;
    sp.userData.lastFrac = -1;
    return sp;
  }
  function makeRing(color) {
    var geo = new THREE.RingGeometry(1.1, 1.45, 24);
    var mat = new THREE.MeshBasicMaterial({ color: color, side: THREE.DoubleSide, transparent: true, opacity: 0.85, depthTest: false });
    var ring = new THREE.Mesh(geo, mat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.05;
    ring.renderOrder = 5;
    return ring;
  }

  function updateHpBar(e) {
    if (!e.hpBar || !e.maxHp) return;
    var frac = Math.max(0, Math.min(1, e.hp / e.maxHp));
    var ctx = e.hpBar.userData.canvas.getContext('2d');
    if (Math.abs(frac - e.hpBar.userData.lastFrac) < 0.02) return;
    e.hpBar.userData.lastFrac = frac;
    ctx.clearRect(0, 0, 64, 8);
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, 64, 8);
    ctx.fillStyle = frac > 0.5 ? '#58c95f' : (frac > 0.25 ? '#d8c24a' : '#d84a4a');
    ctx.fillRect(2, 2, 60 * frac, 4);
    e.hpBar.userData.tex.needsUpdate = true;
  }

  /* ============ 特效 ============ */
  function handleEvent(ev) {
    if (ev.type === 'dmg') {
      spawnDamageText(ev.id, ev.amount);
    } else if (ev.type === 'die') {
      // 移除时已处理
    } else if (ev.type === 'system') {
      if (onSystemMsg) onSystemMsg(ev.text);
    } else if (ev.type === 'chat') {
      if (onChat) onChat(ev);
    } else if (ev.type === 'gameover') {
      if (onGameOver) onGameOver(ev);
    } else if (ev.type === 'fire') {
      // 投射物已由实体驱动
    } else if (ev.type === 'skill') {
      spawnSkillFx(ev);
    }
  }

  /* ---------- 技能特效 ---------- */
  var skillFx = [];   // { ring, cyl, r1, life, maxLife }
  function spawnSkillFx(ev) {
    var skill = GAMEDATA.SKILLS[ev.skill];
    if (!skill) return;
    var color = skill.color || 0xffd76a;
    // 扩散光圈（缩放模拟扩散）
    var ring = new THREE.Mesh(
      new THREE.RingGeometry(0.3, 0.75, 40),
      new THREE.MeshBasicMaterial({ color: color, side: THREE.DoubleSide, transparent: true, opacity: 0.95, depthTest: false })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(ev.x, 0.2, ev.z);
    ring.renderOrder = 15;
    fxGroup.add(ring);
    // 垂直光柱
    var cyl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4, 0.9, 6, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.4, depthTest: false, side: THREE.DoubleSide })
    );
    cyl.position.set(ev.x, 3, ev.z);
    fxGroup.add(cyl);
    skillFx.push({ ring: ring, cyl: cyl, r1: skill.radius, life: 0.85, maxLife: 0.85 });
  }

  function spawnDamageText(id, amount) {
    var e = entities[id];
    if (!e) return;
    var isHeal = amount > 0;
    var txt = (isHeal ? '+' : '-') + Math.abs(amount);
    var canvas = document.createElement('canvas');
    canvas.width = 128; canvas.height = 48;
    var ctx = canvas.getContext('2d');
    ctx.font = 'bold 34px sans-serif';
    ctx.fillStyle = isHeal ? '#58c95f' : '#ffd76a';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 4;
    ctx.textAlign = 'center';
    ctx.strokeText(txt, 64, 34);
    ctx.fillText(txt, 64, 34);
    var tex = new THREE.CanvasTexture(canvas);
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
    sp.position.set(e.rx, 3.2, e.rz);
    sp.scale.set(3, 1.1, 1);
    sp.renderOrder = 20;
    fxGroup.add(sp);
    damageTexts.push({ sp: sp, life: 1.0, vy: 1.6 });
  }

  /* ============ 每帧更新 ============ */
  function update(dt) {
    var ids = Object.keys(entities);
    for (var i = 0; i < ids.length; i++) {
      var e = entities[ids[i]];
      if (!e) continue;
      var k = Math.min(1, dt * 14);
      // 投射物：目标点 = 目标实体当前位置
      if (e.isProjectile && e.targetId && entities[e.targetId]) {
        var t = entities[e.targetId];
        e.targetX = t.rx; e.targetZ = t.rz;
        k = Math.min(1, dt * 20);
      }
      e.rx += (e.targetX - e.rx) * k;
      e.rz += (e.targetZ - e.rz) * k;
      e.rrot += (e.targetRot - e.rrot) * Math.min(1, dt * 10);

      if (e.visual) {
        e.visual.position.set(e.rx, 0, e.rz);
        e.visual.rotation.y = e.rrot;
      }
      if (e.ring) {
        e.ring.position.set(e.rx, 0, e.rz);
        var showRing = selected[e.id] || (e.owner === myId && e.kind === 2 && e.state === 'construct');
        e.ring.visible = showRing;
      }
      if (e.hpBar) {
        var yOff = (e.kind === 2) ? (GAMEDATA.BUILDINGS[e.type || 'townhall'] ? GAMEDATA.BUILDINGS[e.type].foot * 0.9 + 2.2 : 3) : (e.type === 'hero' ? 3.2 : 2.3);
        e.hpBar.position.set(e.rx, yOff, e.rz);
        updateHpBar(e);
      }
    }
    // 伤害数字
    for (var j = damageTexts.length - 1; j >= 0; j--) {
      var d = damageTexts[j];
      d.life -= dt;
      d.sp.position.y += d.vy * dt;
      d.sp.material.opacity = Math.max(0, d.life);
      if (d.life <= 0) {
        fxGroup.remove(d.sp);
        d.sp.material.dispose();
        d.sp.material.map.dispose();
        damageTexts.splice(j, 1);
      }
    }
    // 技能特效（光圈扩散 + 淡出）
    for (var s = skillFx.length - 1; s >= 0; s--) {
      var fx = skillFx[s];
      fx.life -= dt;
      var k = Math.min(1, (1 - fx.life / fx.maxLife) * 1.6);
      fx.ring.scale.setScalar((0.75 + (fx.r1 - 0.75) * k) / 0.75);
      fx.ring.material.opacity = Math.max(0, fx.life / fx.maxLife);
      fx.cyl.material.opacity = Math.max(0, 0.4 * fx.life / fx.maxLife);
      fx.cyl.position.y = 3 + k * 2;
      if (fx.life <= 0) {
        fxGroup.remove(fx.ring);
        fxGroup.remove(fx.cyl);
        fx.ring.geometry.dispose(); fx.ring.material.dispose();
        fx.cyl.geometry.dispose(); fx.cyl.material.dispose();
        skillFx.splice(s, 1);
      }
    }
  }

  /* ============ 血条显示开关（Ctrl+Z） ============ */
  function toggleHpBars() {
    showHpBars = !showHpBars;
    Object.keys(entities).forEach(function (id) {
      var e = entities[id];
      if (e && e.hpBar) e.hpBar.visible = showHpBars;
    });
    return showHpBars;
  }
  function isHpBarsVisible() { return showHpBars; }

  /* ============ 选中 ============ */
  function setSelected(ids) {
    selected = {};
    (ids || []).forEach(function (id) { if (entities[id]) selected[id] = true; });
    if (onSelectionChanged) onSelectionChanged();
  }
  function getSelectedIds() { return Object.keys(selected); }
  function getSelectedUnits() {
    return getSelectedIds().map(function (id) { return entities[id]; }).filter(function (e) { return e && e.kind === 1 && e.owner === myId; });
  }
  function hasSelection() { return Object.keys(selected).length > 0; }
  function isSelected(id) { return !!selected[id]; }

  // 返回选中的我方英雄（未选中英雄时返回 null，用于技能栏）
  function getMyHero() {
    var ids = getSelectedIds();
    for (var i = 0; i < ids.length; i++) {
      var e = entities[ids[i]];
      if (e && e.kind === 1 && e.type === 'hero' && e.owner === myId) return e;
    }
    return null;
  }

  function pickEntityAt(x, z, radius) {
    // 从实体中查找离指定点最近的实体（用于点击选择）
    var best = null, bd = radius;
    Object.keys(entities).forEach(function (id) {
      var e = entities[id];
      if (!e || e.kind === 4 || e.kind === 3) return;
      var d = Math.hypot(e.rx - x, e.rz - z);
      if (d < bd) { bd = d; best = e; }
    });
    return best;
  }

  // 拾取资源（金矿/森林/粮田），用于右键采集
  function pickResourceAt(x, z, radius) {
    var best = null, bd = radius;
    Object.keys(entities).forEach(function (id) {
      var e = entities[id];
      if (!e || e.kind !== 3) return;
      var d = Math.hypot(e.rx - x, e.rz - z);
      if (d < bd) { bd = d; best = e; }
    });
    return best;
  }

  function getEntity(id) { return entities[id]; }
  function getMyPlayer() { return players[myId]; }

  function allEntities() { return entities; }

  // 回调
  var onSelectionChanged = null;
  var onSystemMsg = null;
  var onChat = null;
  var onGameOver = null;
  function bind(cbs) {
    onSelectionChanged = cbs.onSelectionChanged || null;
    onSystemMsg = cbs.onSystemMsg || null;
    onChat = cbs.onChat || null;
    onGameOver = cbs.onGameOver || null;
  }

  return {
    init: init,
    setMyId: setMyId, getMyId: getMyId,
    applyFull: applyFull,
    applyDelta: applyDelta,
    reset: reset,
    rebuildVisuals: rebuildVisuals,
    update: update,
    setSelected: setSelected,
    toggleHpBars: toggleHpBars,
    isHpBarsVisible: isHpBarsVisible,
    getSelectedIds: getSelectedIds,
    getSelectedUnits: getSelectedUnits,
    hasSelection: hasSelection,
    isSelected: isSelected,
    getMyHero: getMyHero,
    pickEntityAt: pickEntityAt,
    pickResourceAt: pickResourceAt,
    getEntity: getEntity,
    getMyPlayer: getMyPlayer,
    allEntities: allEntities,
    bind: bind,
    colorHex: colorHex,
    colorStyle: colorStyle,
    getPlayers: function () { return players; }
  };
})();
