/**
 * ============================================================
 *  三国·烽烟 联机版 — 操作输入（选择 / 框选 / 右键指令 / 建造放置）
 * ============================================================
 */
window.Input = (function () {
  'use strict';

  var dom, isDragging = false, dragStart = null, dragCur = null, wasDrag = false;
  var placingBuild = null;      // { key, def, mesh }
  var lastRightClick = 0;
  var rbDown = false, rbOrbiting = false, rbDownT = 0, rbStart = null;   // 右键长按拖动 → 旋转视角
  var BASE_RADIUS = 36;         // 基地判定半径（与服务器一致）：此范围内视为“基地附近”

  function init() {
    dom = Renderer.getRenderer().domElement;

    dom.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mousemove', onMouseMove);
    dom.addEventListener('wheel', onWheel, { passive: false });
    dom.addEventListener('dblclick', onDblClick);

    window.addEventListener('keydown', onKey);
    Game.bind({
      onSelectionChanged: function () { UI.refreshSelection(); },
      onSystemMsg: function (t) { UI.toast(t); },
      onChat: function (ev) { UI.addChat(ev); },
      onGameOver: function (ev) { UI.showGameOver(ev.winner); }
    });
  }

  /* ---------- 建造放置 ---------- */
  function startBuild(key) {
    var def = GAMEDATA.BUILDINGS[key];
    if (!def) return;
    cancelBuild();
    placingBuild = { key: key, def: def, mesh: null };
    UI.hideBuildPanel();
    UI.toast('点击地图放置「' + def.name + '」（右键/Esc 取消）');
  }
  function cancelBuild() {
    if (placingBuild && placingBuild.mesh) {
      Renderer.getScene().remove(placingBuild.mesh);
      disposeGroup(placingBuild.mesh);
    }
    placingBuild = null;
  }
  function disposeGroup(g) {
    g.traverse(function (m) { if (m.isMesh) { if (m.material && m.material.map) m.material.map.dispose(); m.material.dispose(); } });
  }
  function isPlacing() { return !!placingBuild; }

  function buildGhost() {
    if (!placingBuild) return null;
    var key = placingBuild.key;
    var bd = SG.BUILDING_MODELS.get(key);
    if (!bd) return null;
    var g = bd.fn({ lv: 1 });
    g.traverse(function (m) {
      if (m.isMesh) {
        m.castShadow = false;
        if (m.material) { m.material.transparent = true; m.material.opacity = 0.6; }
      }
    });
    return g;
  }

  function placeBuild(pt) {
    if (!placingBuild) return;
    Net.sendCmd({ type: 'build', key: placingBuild.key, x: pt.x, z: pt.z });
    cancelBuild();
  }

  /* ---------- 鼠标 ---------- */
  function onMouseDown(e) {
    Renderer.setMouse(e.clientX, e.clientY);
    if (e.button === 1) { isDragging = true; wasDrag = false; dragStart = { x: e.clientX, y: e.clientY }; dragCur = dragStart; return; } // 中键平移
    if (e.button === 2) {
      Renderer.setEdgePan(false);
      if (placingBuild) { cancelBuild(); return; }
      // 长按右键：按住拖动超阈值 → 旋转视角；快速点击 → 松手时发右键指令
      rbDown = true; rbOrbiting = false;
      rbDownT = Date.now();
      rbStart = { x: e.clientX, y: e.clientY };
      return;
    }
    if (e.button !== 0) return;
    // 左键
    if (placingBuild) {
      var pt0 = Renderer.screenToGround(e.clientX, e.clientY);
      if (pt0) placeBuild(pt0);
      return;
    }
    isDragging = true; wasDrag = false;
    dragStart = { x: e.clientX, y: e.clientY };
    dragCur = dragStart;
  }

  function onMouseMove(e) {
    Renderer.setMouse(e.clientX, e.clientY);
    // 右键长按拖动 → 旋转视角（拖动 >10px 且按住 >150ms 判定为旋转，参照 single 项目）
    if (rbDown) {
      var rdx = e.clientX - rbStart.x, rdy = e.clientY - rbStart.y;
      if (!rbOrbiting && (Math.hypot(rdx, rdy) > 10) && (Date.now() - rbDownT > 150)) rbOrbiting = true;
      if (rbOrbiting) {
        Renderer.orbitBy(rdx, rdy);
        rbStart = { x: e.clientX, y: e.clientY };
      }
      return;
    }
    if (!isDragging) return;
    dragCur = { x: e.clientX, y: e.clientY };
    if (Math.abs(dragCur.x - dragStart.x) + Math.abs(dragCur.y - dragStart.y) > 5) wasDrag = true;
    // 中键平移
    if (e.buttons === 4) {
      var s2 = 2.2;
      Renderer.panBy((dragCur.x - dragStart.x) * s2, (dragCur.y - dragStart.y) * s2);
      dragStart = { x: e.clientX, y: e.clientY };
      dragCur = dragStart;
    }
  }

  function onMouseUp(e) {
    if (e.button === 2) {
      rbDown = false;
      // 右键快速点击（未旋转）→ 正常发送右键指令；已旋转视角则不发送
      if (!rbOrbiting) handleRightClick(e);
      rbOrbiting = false;
      return;
    }
    if (e.button !== 0) { isDragging = false; return; }
    if (!isDragging) return;
    isDragging = false;
    if (placingBuild) return;
    if (wasDrag) {
      doBoxSelect();
    } else {
      doClickSelect(e);
    }
  }

  function onWheel(e) {
    e.preventDefault();
    var factor = e.deltaY > 0 ? 1.12 : 0.9;
    Renderer.zoomBy(factor);
  }

  // 双击选择：农民→周边所有农民；士兵→周边同兵种士兵
  function onDblClick(e) {
    var pt = Renderer.screenToGround(e.clientX, e.clientY);
    if (!pt) return;
    var hit = Game.pickEntityAt(pt.x, pt.z, 2.4);
    if (!hit || hit.kind !== 1 || hit.owner !== Game.getMyId() || hit.hp <= 0) return;
    var mine = Game.getMyId();
    var isFarmer = hit.type === 'farmer';
    var RADIUS = 9;
    var picked = [];
    Object.keys(Game.allEntities()).forEach(function (id) {
      var u = Game.allEntities()[id];
      if (!u || u.kind !== 1 || u.owner !== mine || u.hp <= 0) return;
      if (isFarmer ? u.type !== 'farmer' : u.type !== hit.type) return;   // 农民选农民；士兵选同兵种
      if (Math.hypot(u.rx - hit.rx, u.rz - hit.rz) > RADIUS) return;
      picked.push(id);
    });
    if (picked.length > 1) {
      Game.setSelected(picked);
      var name = isFarmer ? '农民' : (GAMEDATA.UNITS[hit.type] ? GAMEDATA.UNITS[hit.type].name : '士兵');
      UI.toast((isFarmer ? '🌾 ' : '⚔️ ') + '已选中周边 ' + picked.length + ' 名' + name);
    }
  }

  /* ---------- 选择 ---------- */
  function doClickSelect(e) {
    var pt = Renderer.screenToGround(e.clientX, e.clientY);
    if (!pt) return;
    var hit = Game.pickEntityAt(pt.x, pt.z, 2.4);
    if (hit) {
      if (hit.owner === Game.getMyId() && (hit.kind === 1)) {
        Game.setSelected([hit.id]);
      } else if (hit.kind === 2 && hit.owner === Game.getMyId()) {
        Game.setSelected([hit.id]);
      } else {
        // 点击敌方/中立：仅查看
        Game.setSelected([]);
        UI.showEnemyInfo(hit);
      }
      return;
    }
    Game.setSelected([]);
  }

  function doBoxSelect() {
    var ptA = Renderer.screenToGround(dragStart.x, dragStart.y);
    var ptB = Renderer.screenToGround(dragCur.x, dragCur.y);
    if (!ptA || !ptB) { Game.setSelected([]); return; }
    var minX = Math.min(ptA.x, ptB.x), maxX = Math.max(ptA.x, ptB.x);
    var minZ = Math.min(ptA.z, ptB.z), maxZ = Math.max(ptA.z, ptB.z);
    var picked = [];
    Object.keys(Game.allEntities()).forEach(function (id) {
      var e = Game.allEntities()[id];
      if (!e || e.kind !== 1 || e.owner !== Game.getMyId()) return;
      if (e.rx >= minX && e.rx <= maxX && e.rz >= minZ && e.rz <= maxZ) picked.push(id);
    });
    Game.setSelected(picked);
  }

  /* ---------- 右键指令 ---------- */
  function handleRightClick(e) {
    var now = Date.now();
    if (now - lastRightClick < 120) return;
    lastRightClick = now;
    var pt = Renderer.screenToGround(e.clientX, e.clientY);
    if (!pt) return;
    var sel = Game.getSelectedUnits();
    if (!sel.length) { return; }

    var hit = Game.pickEntityAt(pt.x, pt.z, 2.2);
    var unitIds = sel.map(function (u) { return u.id; });
    var farmers = sel.filter(function (u) { return u.type === 'farmer'; });
    var combat = sel.filter(function (u) { return u.type !== 'farmer'; });

    // 右键点中资源（树/金矿/粮田）→ 农民采集
    var res = Game.pickResourceAt(pt.x, pt.z, 2.4);
    if (res) {
      if (farmers.length) {
        Net.sendCmd({ type: 'gather', unitIds: farmers.map(function (u) { return u.id; }), resourceId: res.id });
      } else {
        Net.sendCmd({ type: 'attackMove', unitIds: unitIds, x: res.rx, z: res.rz });
      }
      return;
    }

    if (hit) {
      if (hit.owner === Game.getMyId()) {
        if (hit.kind === 2 && farmers.length && hit.hp < hit.maxHp) {
          // 修理损坏建筑
          Net.sendCmd({ type: 'repair', unitIds: farmers.map(function (u) { return u.id; }), buildingId: hit.id });
        } else {
          Net.sendCmd({ type: 'move', unitIds: unitIds, x: hit.rx, z: hit.rz });
        }
        return;
      }
      // 敌方 → 攻击
      if (combat.length) {
        Net.sendCmd({ type: 'attack', unitIds: combat.map(function (u) { return u.id; }), targetId: hit.id });
        return;
      }
      Net.sendCmd({ type: 'move', unitIds: unitIds, x: hit.rx, z: hit.rz });
      return;
    }
    // 空地 → 默认纯移动（玩家控制优先，可拉回正在交战的单位）；按住 Alt 再右键 → 攻击移动（沿途自动交战）
    if (e.altKey) {
      Net.sendCmd({ type: 'attackMove', unitIds: unitIds, x: pt.x, z: pt.z });
    } else {
      Net.sendCmd({ type: 'move', unitIds: unitIds, x: pt.x, z: pt.z });
    }
  }

  /* ---------- 键盘 ---------- */
  function onKey(e) {
    var k = e.key.toLowerCase();
    // 在聊天/输入框打字时不触发快捷键
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (k === 'b' && !e.ctrlKey && !e.shiftKey) {
      e.preventDefault();
      if (placingBuild) cancelBuild();
      else UI.toggleBuildPanel();
    }
    if (k === 'escape') {
      if (placingBuild) { cancelBuild(); return; }
      Game.setSelected([]);
      UI.hideBuildPanel();
    }
    if (!Game.getMyId()) return;   // 未进入对局时忽略游戏内快捷键
    // Ctrl+Z 血条
    if (e.ctrlKey && !e.shiftKey && k === 'z') {
      e.preventDefault();
      var vis = Game.toggleHpBars();
      UI.toast(vis ? '🩸 显示血条' : '🩸 隐藏血条');
      return;
    }
    // Shift+H 快速切换到主城视野
    if (e.shiftKey && !e.ctrlKey && k === 'h') { e.preventDefault(); focusMyTownhall(); return; }
    // Shift+G 循环切换主城视野
    if (e.shiftKey && !e.ctrlKey && k === 'g') { e.preventDefault(); cycleTownhalls(); return; }
    // Shift+1 快速切换到英雄视野（Shift+1 在多数键盘布局下 e.key 为 "!"，需用 e.code 判定）
    if (e.shiftKey && !e.ctrlKey && (k === '1' || e.code === 'Digit1')) { e.preventDefault(); focusMyHero(); return; }
    // Shift+F 切换野外农民视野（仅不在基地的农民）
    if (e.shiftKey && !e.ctrlKey && k === 'f') { e.preventDefault(); cycleFieldUnits('farmer'); return; }
    // Shift+B 切换野外士兵视野（仅不在基地的士兵/战斗单位）
    if (e.shiftKey && !e.ctrlKey && k === 'b') { e.preventDefault(); cycleFieldUnits('combat'); return; }
  }

  /* ---------- 视野快捷键辅助 ---------- */
  function myUnits(match) {
    var mine = Game.getMyId(), list = [];
    Object.keys(Game.allEntities()).forEach(function (id) {
      var e = Game.allEntities()[id];
      if (e && e.kind === 1 && e.owner === mine && match(e)) list.push(e);
    });
    return list;
  }
  function myTownhalls() {
    var mine = Game.getMyId(), list = [];
    Object.keys(Game.allEntities()).forEach(function (id) {
      var e = Game.allEntities()[id];
      if (e && e.kind === 2 && e.type === 'townhall' && e.owner === mine) list.push(e);
    });
    return list;
  }
  function isNearBase(e) {
    var ths = myTownhalls();
    if (!ths.length) return false;
    var th = ths[0];
    return Math.hypot(e.rx - th.rx, e.rz - th.rz) <= BASE_RADIUS;
  }
  function focusMyTownhall() {
    var ths = myTownhalls();
    if (!ths.length) { UI.toast('⚠️ 本方主城已不存在'); return; }
    Renderer.focus(ths[0].rx, ths[0].rz);
    UI.toast('🏛️ 已切换到主城视野');
  }
  function cycleTownhalls() {
    var ths = myTownhalls();
    if (!ths.length) { UI.toast('⚠️ 本方主城已不存在'); return; }
    if (ths.length === 1) { Renderer.focus(ths[0].rx, ths[0].rz); UI.toast('🏛️ 仅有一座主城，已聚焦'); return; }
    var cur = Renderer.getTarget();
    var curIdx = nearestIndex(ths, cur);
    var next = ths[(curIdx + 1) % ths.length];
    Renderer.focus(next.rx, next.rz);
    UI.toast('🏛️ 切换到主城 ' + ((curIdx + 1) % ths.length + 1) + '/' + ths.length);
  }
  function focusMyHero() {
    var heroes = myUnits(function (e) { return e.type === 'hero' && e.hp > 0; });
    if (!heroes.length) { UI.toast('⚠️ 本方英雄已阵亡'); return; }
    Renderer.focus(heroes[0].rx, heroes[0].rz);
    UI.toast('⚔️ 已切换到英雄视野');
  }
  function cycleFieldUnits(kind) {
    var list = kind === 'farmer'
      ? myUnits(function (e) { return e.type === 'farmer' && !isNearBase(e); })
      : myUnits(function (e) { return e.type !== 'farmer' && e.type !== 'hero' && !isNearBase(e); });
    if (!list.length) {
      UI.toast(kind === 'farmer' ? '🌾 野外没有待查看的农民' : '⚔️ 野外没有待查看的士兵');
      return;
    }
    var cur = Renderer.getTarget();
    var curIdx = nearestIndex(list, cur);
    var next = list[(curIdx + 1) % list.length];
    Renderer.focus(next.rx, next.rz);
    UI.toast((kind === 'farmer' ? '🌾 农民' : '⚔️ 士兵') + ' ' + ((curIdx + 1) % list.length + 1) + '/' + list.length);
  }
  function nearestIndex(list, pt) {
    var idx = 0, best = Infinity;
    for (var i = 0; i < list.length; i++) {
      var d = Math.hypot(list[i].rx - pt.x, list[i].rz - pt.z);
      if (d < best) { best = d; idx = i; }
    }
    return idx;
  }

  return {
    init: init,
    startBuild: startBuild,
    cancelBuild: cancelBuild,
    isPlacing: isPlacing,
    buildGhost: buildGhost,
    placeBuild: placeBuild
  };
})();
