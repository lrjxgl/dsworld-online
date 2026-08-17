/**
 * ============================================================
 *  三国·烽烟 联机版 — 入口 / 启动 / 主循环
 * ============================================================
 */
(function () {
  'use strict';

  var last = 0;

  function boot() {
    // 1. 初始化渲染器
    Renderer.init(document.getElementById('game-container'));
    Renderer.setMapSize(GAMEDATA.MAP_SIZE);

    // 2. 初始化游戏/输入/UI
    Game.init();
    Input.init();
    UI.init();
    UI.bindNet();

    // 3. 加载模型
    document.getElementById('loading-msg') && (document.getElementById('loading-msg').textContent = '正在加载 3D 素材…');
    SG.loadModels().then(function () {
      console.log('[Boot] 素材加载完成');
      // 若 start 已在素材就绪前到达（实体为空模型），现在重建所有实体视觉
      Game.rebuildVisuals();
      startLoop();
    });

    // 4. 连接服务器
    Net.setOnStatus(function (ok) {
      UI.toast(ok ? '✅ 已连接服务器' : '⚠️ 连接断开，正在重连…');
    });
    Net.connect();
  }

  function startLoop() {
    requestAnimationFrame(frame);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    var dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    Renderer.update(dt);
    Game.update(dt);
    Renderer.render();
    if (!document.getElementById('hud').classList.contains('hidden')) {
      UI.updateMinimap();
      UI.updateSkillBar();
    }
  }

  /* ============ 网络消息处理 ============ */
  function bindNet() {
    Net.on('start', function (msg) {
      Game.setMyId(msg.you);
      Game.applyFull(msg.state);
      PlayerAI.onGameStart();
      // 开局相机聚焦到本方主城
      var ents = Game.allEntities();
      for (var k in ents) {
        var e = ents[k];
        if (e && e.kind === 2 && e.owner === msg.you && e.type === 'townhall') {
          Renderer.focus(e.rx, e.rz);
          break;
        }
      }
      UI.showGame();
      UI.updateHUD(msg.state.players);
      UI.refreshAIStatus();
      UI.toast('对局开始！摧毁敌人主城取得胜利');
    });

    Net.on('tick', function (msg) {
      Game.applyDelta({
        changed: msg.changed,
        removed: msg.removed,
        events: msg.events,
        players: msg.players
      });
      PlayerAI.updateTick(msg.players, msg.t);
      if (msg.players) UI.updateHUD(msg.players);
      if (msg.over) { /* gameover 由事件处理 */ }
    });

    Net.on('room', function () {
      // 离开房间回到大厅
      PlayerAI.onGameEnd();
      UI.showLobby();
      UI.refreshSelection();
    });

    Net.on('leftRoom', function () {
      // 对局中“返回大厅”→ 清空本地对局状态并切回大厅界面
      PlayerAI.onGameEnd();
      Game.reset();
      UI.refreshSelection();
      UI.showLobby();
    });
  }

  window.addEventListener('load', function () {
    bindNet();
    boot();
  });
})();
