/**
 * ============================================================
 *  三国·烽烟 联机版 — 服务器入口
 *  职责：
 *    1. HTTP 静态资源服务（客户端页面/脚本）
 *    2. WebSocket 协议：大厅(房间列表)/房间/指令/聊天
 *    3. 每个房间一个权威 RTS 模拟器（20 tick/s）
 * ============================================================
 */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');
const Simulation = require('./simulation.js');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const MAX_ROOMS = 32;
const MAX_PLAYERS_CAP = 32;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.webm': 'video/webm'
};

/* ---------------- HTTP 静态服务 ---------------- */
const server = http.createServer((req, res) => {
  let urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  if (urlPath === '/') urlPath = '/index.html';
  let filePath = path.normalize(path.join(PUBLIC_DIR, urlPath));
  if (!filePath.startsWith(PUBLIC_DIR)) { res.writeHead(403); res.end('Forbidden'); return; }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      // 找不到时回退 index.html（SPA 无路由，但这里只用于直连）
      res.writeHead(404); res.end('Not Found'); return;
    }
    const ext = path.extname(filePath).toLowerCase();
    // 禁止缓存：开发期确保始终加载最新脚本/素材，避免旧版 JS 导致渲染异常
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache, no-store, must-revalidate'
    });
    res.end(data);
  });
});

/* ---------------- WebSocket 服务 ---------------- */
const wss = new WebSocketServer({ server, path: '/ws' });

/* ---------------- 房间管理 ---------------- */
let rooms = [];
let roomIdSeq = 1;
const sockets = new Map();   // ws -> { state:'lobby'|'room', roomId, playerId, name }

function roomInfo(r) {
  return {
    id: r.id,
    name: r.name,
    maxPlayers: r.maxPlayers,
    playerCount: r.players.length,
    started: !!r.started,
    ptype: r.ptype || 'all',
    hostName: r.host ? r.host.name : ''
  };
}

function broadcastLobby() {
  const list = rooms.map(roomInfo);
  sockets.forEach((s, ws) => {
    if (ws.readyState === 1) send(ws, { type: 'lobby', rooms: list });
  });
}

function roomPlayersPayload(r) {
  return r.players.map(p => ({ id: p.playerId, name: p.name, colorIdx: p.colorIdx, ready: p.ready ? 1 : 0, host: p.isHost ? 1 : 0, ptype: p.ptype || 'manual' }));
}

function broadcastRoom(r, msg) {
  r.players.forEach(p => {
    if (p.ws.readyState === 1) send(p.ws, msg);
  });
}

function send(ws, obj) {
  try { ws.send(JSON.stringify(obj)); } catch (e) { /* ignore */ }
}

function findRoom(id) { return rooms.find(r => r.id === id); }

function assignColor(r) {
  const used = new Set(r.players.map(p => p.colorIdx));
  for (let i = 0; i < 16; i++) if (!used.has(i)) return i;
  return 0;
}

function createRoom(ws, name, maxPlayers, ptype) {
  if (rooms.length >= MAX_ROOMS) { send(ws, { type: 'error', text: '房间已满，请稍后再试' }); return null; }
  const id = 'R' + (roomIdSeq++);
  const r = {
    id, name: name || '默认房间',
    maxPlayers: Math.max(2, Math.min(MAX_PLAYERS_CAP, maxPlayers || 8)),
    ptype: (ptype === 'manual' || ptype === 'ai') ? ptype : 'all',
    players: [], host: null, started: null, sim: null, lastRev: 0, tickTimer: null
  };
  rooms.push(r);
  return r;
}

function joinRoom(ws, socketState, roomId, ptype, isCreator) {
  const r = findRoom(roomId);
  if (!r) { send(ws, { type: 'error', text: '房间不存在' }); return; }
  if (socketState.roomId === roomId) { send(ws, { type: 'error', text: '你已在房间中' }); return; }
  if (r.started) { send(ws, { type: 'error', text: '房间对战中，暂不能加入' }); return; }
  if (r.players.length >= r.maxPlayers) { send(ws, { type: 'error', text: '房间人数已满' }); return; }

  // 玩家类型限制（房主创建时不受限）
  const myType = (ptype === 'ai') ? 'ai' : 'manual';
  if (!isCreator && r.ptype === 'manual' && myType === 'ai') {
    send(ws, { type: 'error', text: '该房间仅限手动玩家加入' }); return;
  }
  if (!isCreator && r.ptype === 'ai' && myType === 'manual') {
    send(ws, { type: 'error', text: '该房间仅限AI托管玩家加入（请先开启AI托管）' }); return;
  }

  // 离开原房间
  if (socketState.roomId) leaveRoom(ws, socketState, true);

  const colorIdx = assignColor(r);
  const player = {
    ws, playerId: 'P' + (Date.now().toString(36)) + Math.floor(Math.random() * 1e6).toString(36),
    name: socketState.name, colorIdx, ready: false, isHost: false, ptype: myType
  };
  r.players.push(player);
  socketState.roomId = r.id;
  socketState.playerId = player.playerId;
  if (!r.host) { r.host = player; player.isHost = true; }

  send(ws, { type: 'joined', roomId: r.id, playerId: player.playerId, colorIdx });
  broadcastRoom(r, { type: 'room', roomId: r.id, name: r.name, maxPlayers: r.maxPlayers, ptype: r.ptype, hostId: r.host.playerId, players: roomPlayersPayload(r) });
  broadcastLobby();
}

function leaveRoom(ws, socketState, silent) {
  if (!socketState.roomId) return;
  const r = findRoom(socketState.roomId);
  if (!r) { socketState.roomId = null; return; }
  const idx = r.players.findIndex(p => p.ws === ws);
  const removed = idx >= 0 ? r.players[idx] : null;
  if (idx >= 0) r.players.splice(idx, 1);

  // 游戏进行中：玩家被判定覆灭
  if (r.started && r.sim && removed) {
    r.sim.eliminatePlayer(removed.playerId);
  }

  if (r.host && r.host.ws === ws) {
    r.host = r.players[0] || null;
    if (r.host) r.host.isHost = true;
  }
  // 房间空 → 关闭
  if (r.players.length === 0) {
    stopRoomTicker(r);
    rooms = rooms.filter(x => x !== r);
    if (r.sim && !silent) r.sim.clearFrame();
  } else if (!r.started) {
    broadcastRoom(r, { type: 'room', roomId: r.id, name: r.name, maxPlayers: r.maxPlayers, ptype: r.ptype, hostId: r.host ? r.host.playerId : null, players: roomPlayersPayload(r) });
  }
  socketState.roomId = null;
  socketState.playerId = null;
  broadcastLobby();
  // 通知离开者回到大厅（对局中点击“返回大厅”时也能正确切回大厅界面）
  if (!silent) send(ws, { type: 'leftRoom' });
}

function startGame(r, hostWs) {
  if (r.started) return;
  if (r.host.ws !== hostWs) { send(hostWs, { type: 'error', text: '只有房主可以开始游戏' }); return; }
  if (r.players.length < 2) { send(hostWs, { type: 'error', text: '至少需要 2 名玩家才能开始' }); return; }

  r.started = true;
  r.sim = new Simulation(r);
  r.sim.running = true;
  r.players.forEach(p => { r.sim.addPlayer(p.playerId, p.name, p.colorIdx); });
  r.lastRev = 0;

  // 初始全量状态
  const GAME = require('../public/js/gamedata.js');
  const state = r.sim.getFullState();
  state.mapSize = GAME.mapSizeFor(r.maxPlayers);   // 地图大小随房间人数变化（客户端 applyFull 读取）
  state.spawns = r.sim.spawnPoints();   // 出生点（主城位置），供客户端避开放置装饰树
  const full = { type: 'start', you: null, state };
  r.players.forEach(p => {
    if (p.ws.readyState === 1) send(p.ws, Object.assign({}, full, { you: p.playerId }));
  });

  // 启动模拟时钟（每 tick 广播，保证移动平滑）
  const TICK_MS = 50;
  r.tickTimer = setInterval(() => {
    try {
      r.sim.update(TICK_MS / 1000);
      const delta = r.sim.getChanged(r.lastRev);
      r.lastRev = delta.maxRev;
      // 每条系统消息按归属玩家过滤：带 to 的事件只发给对应玩家，不带 to 的广播给所有人
      r.players.forEach((p) => {
        if (p.ws.readyState !== 1) return;
        const evts = delta.events.filter((ev) => !ev.to || ev.to === p.playerId);
        send(p.ws, {
          type: 'tick', t: r.sim.tick,
          changed: delta.changed, removed: delta.removed, events: evts,
          players: r.sim.playerStats(), over: r.sim.over, winner: r.sim.winner
        });
      });
      r.sim.clearFrame();
    } catch (e) { console.error('[tick error]', e); }
  }, TICK_MS);

  broadcastLobby();
}

function stopRoomTicker(r) {
  if (r.tickTimer) { clearInterval(r.tickTimer); r.tickTimer = null; }
}

/* ---------------- 连接处理 ---------------- */
wss.on('connection', (ws) => {
  const socketState = { state: 'lobby', roomId: null, playerId: null, name: '玩家' };
  sockets.set(ws, socketState);
  send(ws, { type: 'hello', text: '欢迎来到 三国·烽烟 联机版' });
  send(ws, { type: 'lobby', rooms: rooms.map(roomInfo) });

  ws.on('message', (data) => {
    let msg;
    try { msg = JSON.parse(data.toString()); } catch (e) { return; }
    handleMessage(ws, socketState, msg);
  });

  ws.on('close', () => {
    if (socketState.roomId) leaveRoom(ws, socketState, false);
    sockets.delete(ws);
    broadcastLobby();
  });

  ws.on('error', () => { /* ignore */ });
});

function handleMessage(ws, s, msg) {
  switch (msg.type) {
    case 'login': {
      s.name = (msg.name || '').toString().trim().slice(0, 12) || '玩家';
      send(ws, { type: 'hello', text: '已登录：' + s.name });
      // 登录后推送最新房间列表，确保新用户能看到已有房间
      send(ws, { type: 'lobby', rooms: rooms.map(roomInfo) });
      break;
    }
    case 'lobby': {
      // 客户端主动拉取最新房间列表
      send(ws, { type: 'lobby', rooms: rooms.map(roomInfo) });
      break;
    }
    case 'createRoom': {
      const r = createRoom(ws, msg.name, msg.maxPlayers, msg.ptype);
      if (r) joinRoom(ws, s, r.id, msg.ptype, true);
      break;
    }
    case 'joinRoom': {
      joinRoom(ws, s, msg.roomId, msg.ptype, false);
      break;
    }
    case 'leaveRoom': {
      leaveRoom(ws, s, false);
      break;
    }
    case 'ready': {
      const r = findRoom(s.roomId);
      if (!r || r.started) return;
      const p = r.players.find(x => x.ws === ws);
      if (p) { p.ready = !!msg.ready; broadcastRoom(r, { type: 'room', roomId: r.id, name: r.name, maxPlayers: r.maxPlayers, ptype: r.ptype, hostId: r.host ? r.host.playerId : null, players: roomPlayersPayload(r) }); }
      break;
    }
    case 'start': {
      const r = findRoom(s.roomId);
      if (r) startGame(r, ws);
      break;
    }
    case 'cmd': {
      const r = findRoom(s.roomId);
      if (r && r.started && r.sim) r.sim.handleCommand(s.playerId, msg.cmd || {});
      break;
    }
    case 'chat': {
      const r = findRoom(s.roomId);
      if (!r) return;
      const p = r.players.find(x => x.ws === ws);
      const text = (msg.text || '').toString().slice(0, 120);
      if (!text) return;
      broadcastRoom(r, { type: 'chat', from: p ? p.name : '匿名', colorIdx: p ? p.colorIdx : 0, text });
      break;
    }
    default: break;
  }
}

server.listen(PORT, () => {
  console.log('========================================');
  console.log('  三国·烽烟 联机版 服务器已启动');
  console.log('  浏览器访问: http://localhost:' + PORT);
  console.log('========================================');
});
