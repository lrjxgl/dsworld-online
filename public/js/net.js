/**
 * ============================================================
 *  三国·烽烟 联机版 — WebSocket 客户端
 * ============================================================
 */
window.Net = (function () {
  'use strict';

  var ws = null;
  var connected = false;
  var url = (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws';
  var handlers = {};
  var onStatus = null;
  var reconnectTimer = null;

  function connect() {
    try {
      ws = new WebSocket(url);
    } catch (e) { scheduleReconnect(); return; }

    ws.onopen = function () {
      connected = true;
      if (onStatus) onStatus(true);
      // 连接成功后主动拉取最新房间列表，保证后进入网页的用户也能看到已有房间
      requestLobby();
    };
    ws.onclose = function () {
      connected = false;
      if (onStatus) onStatus(false);
      scheduleReconnect();
    };
    ws.onerror = function () { /* onclose 会触发 */ };
    ws.onmessage = function (ev) {
      var msg;
      try { msg = JSON.parse(ev.data); } catch (e) { return; }
      if (handlers[msg.type]) handlers[msg.type].forEach(function (h) { h(msg); });
    };
  }

  function scheduleReconnect() {
    if (reconnectTimer) return;
    reconnectTimer = setTimeout(function () {
      reconnectTimer = null;
      connect();
    }, 2000);
  }

  function send(obj) {
    if (ws && ws.readyState === WebSocket.OPEN) {
      try { ws.send(JSON.stringify(obj)); } catch (e) { /* ignore */ }
    }
  }

  function on(type, fn) {
    (handlers[type] = handlers[type] || []).push(fn);
  }
  function off(type, fn) {
    if (handlers[type]) handlers[type] = handlers[type].filter(function (h) { return h !== fn; });
  }

  // 便捷指令
  function sendCmd(cmd) { send({ type: 'cmd', cmd: cmd }); }
  function chat(text) { send({ type: 'chat', text: text }); }
  function setReady(v) { send({ type: 'ready', ready: v }); }
  function requestStart() { send({ type: 'start' }); }
  function createRoom(name, maxPlayers, ptype) { send({ type: 'createRoom', name: name, maxPlayers: maxPlayers, ptype: ptype }); }
  function joinRoom(id, ptype) { send({ type: 'joinRoom', roomId: id, ptype: ptype }); }
  function leaveRoom() { send({ type: 'leaveRoom' }); }
  function login(name) { send({ type: 'login', name: name }); }
  function requestLobby() { send({ type: 'lobby' }); }

  return {
    connect: connect,
    send: send,
    on: on,
    off: off,
    sendCmd: sendCmd,
    chat: chat,
    setReady: setReady,
    requestStart: requestStart,
    createRoom: createRoom,
    joinRoom: joinRoom,
    leaveRoom: leaveRoom,
    login: login,
    requestLobby: requestLobby,
    setOnStatus: function (fn) { onStatus = fn; },
    isConnected: function () { return connected; }
  };
})();
