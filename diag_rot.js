/* 临时诊断：检查服务器 start 状态中各实体的 r (rotation) 是否合法数字 */
'use strict';
const WebSocket = require('ws');
const T = (ms) => new Promise(r => setTimeout(r, ms));
function client() {
  const ws = new WebSocket('ws://localhost:3000/ws');
  const inbox = [];
  ws.on('message', d => { try { inbox.push(JSON.parse(d)); } catch (e) {} });
  return new Promise(res => ws.on('open', () => res({ ws, inbox, send: o => ws.send(JSON.stringify(o)) })));
}
async function waitFor(cli, type, ms = 6000) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    const hit = cli.inbox.find(m => m.type === type);
    if (hit) return hit;
    await T(30);
  }
  return null;
}
(async () => {
  const a = await client();
  const b = await client();
  a.send({ type: 'login', name: '甲' });
  b.send({ type: 'login', name: '乙' });
  a.send({ type: 'createRoom', name: '房', maxPlayers: 2 });
  await T(200);
  const roomId = a.inbox.filter(m => m.type === 'lobby' && m.rooms && m.rooms.length).pop().rooms[0].id;
  b.send({ type: 'joinRoom', roomId });
  await T(200);
  a.send({ type: 'start' });
  const startA = await waitFor(a, 'start');
  if (!startA) { console.log('NO START'); process.exit(1); }
  const ents = startA.state.entities;
  const nonRes = ents.filter(e => e.k === 1 || e.k === 2);
  let bad = 0;
  for (const e of nonRes) {
    const r = e.r;
    if (typeof r !== 'number' || !isFinite(r)) {
      bad++;
      console.log('BAD ROT:', JSON.stringify(e));
    }
  }
  console.log('非资源实体数:', nonRes.length, '非法旋转数:', bad);
  const townhall = nonRes.find(e => e.k === 2 && e.t === 'townhall');
  const farmer = nonRes.find(e => e.k === 1 && e.t === 'farmer');
  console.log('townhall sample:', townhall ? JSON.stringify(townhall) : 'none');
  console.log('farmer sample:', farmer ? JSON.stringify(farmer) : 'none');
  a.ws.close(); b.ws.close();
  process.exit(0);
})().catch(e => { console.error('ERR:', e); process.exit(1); });
