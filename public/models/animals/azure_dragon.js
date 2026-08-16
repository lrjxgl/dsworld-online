/**
动物素材：青龙（四象 · 东方）
形象：蛇躯蜿蜒、鹿角驼首、鬼眼金瞳、长须飘拂、背鬣如焰、鹰爪虎掌、踏祥云。
*/
window.SG = window.SG || {};
SG.ANIMAL_MODELS.register({
id: 'azure_dragon',
name: '青龙',
category: '动物',
description: '东方四象之青龙：青鳞蛇躯、鹿角驼首、金瞳长须、背鬣如焰、鹰爪踏云。',
use: '神话场景 · 东方神兽 · 四象 · 祥瑞',
flat: false,
stats: { hp: 750, atk: 62, def: 24, atkRange: 14, atkArea: 3, atkCd: 1.3, moveSpeed: 5.0 },
fn: function (opts) {
opts = opts || {};
var g = new THREE.Group();
g.scale.setScalar(2.8); // 体型缩放：青龙为大体型神兽
// —— 自包含底层工具 ——
function addMesh(parent, geo, mat, x, y, z, rx, ry, rz) {
var m = new THREE.Mesh(geo, mat);
m.position.set(x || 0, y || 0, z || 0);
if (rx) m.rotation.x = rx;
if (ry) m.rotation.y = ry;
if (rz) m.rotation.z = rz;
parent.add(m);
return m;
}
function sph(parent, r, mat, x, y, z, sx, sy, sz) {
var m = addMesh(parent, new THREE.SphereGeometry(r, 18, 14), mat, x, y, z);
m.scale.set(sx || 1, sy || 1, sz || 1);
return m;
}
function cone(parent, rb, h, mat, x, y, z, rx, ry, rz, seg) {
return addMesh(parent, new THREE.ConeGeometry(rb, h, seg || 6), mat, x, y, z, rx, ry, rz);
}
// —— 材质（青鳞主调）——
var body = new THREE.MeshLambertMaterial({ color: 0x0e7a6e }); // 青鳞
var bodyD = new THREE.MeshLambertMaterial({ color: 0x0a5c54 }); // 深青
var belly = new THREE.MeshLambertMaterial({ color: 0xd9f2ec }); // 腹玉白
var horn = new THREE.MeshLambertMaterial({ color: 0xc9a86a }); // 鹿角
var mane = new THREE.MeshLambertMaterial({ color: 0x0d4f66 }); // 鬣（深蓝青）
var whisk = new THREE.MeshLambertMaterial({ color: 0xeef8ff }); // 长须
var eye = new THREE.MeshBasicMaterial({ color: 0xffd24a }); // 金瞳
var pupil = new THREE.MeshBasicMaterial({ color: 0x141414 }); // 瞳孔
var fang = new THREE.MeshLambertMaterial({ color: 0xffffff }); // 獠牙
var spine = new THREE.MeshLambertMaterial({ color: 0x0a4d6e }); // 背棘
var cloud = new THREE.MeshLambertMaterial({ color: 0xf4f8ff }); // 祥云
var flame = new THREE.MeshLambertMaterial({ color: 0x2fb79a }); // 焰形鬃
// ============ 蛇形蜿蜒龙身（头朝 +Z，昂首）============
var N = 34, pts = [];
for (var i = 0; i <= N; i++) {
var t = i / N;
var z = -3.4 + t * 5.0;
var amp = 0.5 * Math.sin(t * Math.PI) + 0.12;
var x = Math.sin(t * Math.PI * 2.1 + 0.4) * amp * 0.55;
var y = 0.62 + 1.05 * t + Math.sin(t * Math.PI * 2.0 + 0.3) * 0.20;
var r = 0.15 + 0.27 * Math.sin(t * Math.PI);
pts.push({ x: x, y: y, z: z, r: r });
}
for (var s = 0; s < pts.length; s++) {
var p = pts[s];
sph(g, p.r, body, p.x, p.y, p.z, 1.12, 1.0, 1.0);
// 腹部玉白
sph(g, p.r * 0.72, belly, p.x, p.y - p.r * 0.42, p.z, 0.8, 0.5, 0.92);
// 背棘（中段高大，两端渐小，后掠）
var spH = p.r * (0.7 + 0.5 * Math.sin((s / N) * Math.PI));
cone(g, p.r * 0.20, spH, spine, p.x, p.y + p.r * 0.82, p.z, -0.35, 0, 0, 4);
}
// 尾尖渐细 + 焰形尾鬃
var tp = pts[0];
sph(g, 0.10, body, tp.x, tp.y, tp.z - 0.18, 1, 0.8, 0.9);
cone(g, 0.13, 0.42, flame, tp.x, tp.y + 0.10, tp.z - 0.30, -1.15, 0, 0);
cone(g, 0.09, 0.30, flame, tp.x - 0.10, tp.y + 0.06, tp.z - 0.24, -1.0, 0, 0.4);
cone(g, 0.09, 0.30, flame, tp.x + 0.10, tp.y + 0.06, tp.z - 0.24, -1.0, 0, -0.4);
// ============ 头部（驼首、鹿角、鬼眼）============
var hp = pts[pts.length - 1];
var head = new THREE.Group();
head.position.set(hp.x, hp.y + 0.05, hp.z + 0.10);
head.rotation.x = -0.12; // 昂首
g.add(head);
// 颅与吻
sph(head, 0.34, body, 0, 0.06, 0.30, 0.98, 0.92, 1.18);
sph(head, 0.22, body, 0, -0.02, 0.72, 0.95, 0.72, 1.45);
// 鼻隆
sph(head, 0.10, bodyD, 0, 0.10, 1.02, 1, 0.8, 1.2);
addMesh(head, new THREE.SphereGeometry(0.035, 6, 4), belly, -0.07, 0.04, 1.12);
addMesh(head, new THREE.SphereGeometry(0.035, 6, 4), belly, 0.07, 0.04, 1.12);
// 上下颌（微张）
addMesh(head, new THREE.BoxGeometry(0.30, 0.07, 0.42), body, 0, -0.06, 0.86);
addMesh(head, new THREE.BoxGeometry(0.28, 0.06, 0.38), belly, 0, -0.16, 0.84, 0.28, 0, 0);
// 獠牙
for (var f = -1; f <= 1; f += 2) {
cone(head, 0.028, 0.14, fang, f * 0.10, -0.10, 1.02, 0.15, 0, f * 0.22);
cone(head, 0.022, 0.11, fang, f * 0.06, -0.15, 0.96, -2.9, 0, f * -0.2);
}
// 金瞳 + 眉骨
for (var e = -1; e <= 1; e += 2) {
addMesh(head, new THREE.SphereGeometry(0.06, 10, 8), eye, e * 0.16, 0.16, 0.52);
addMesh(head, new THREE.SphereGeometry(0.025, 8, 6), pupil, e * 0.165, 0.165, 0.565);
sph(head, 0.06, horn, e * 0.17, 0.22, 0.46, 1.5, 0.45, 0.7);
}
// 鹿角（主干后掠 + 双分叉）
function buildAntler(xSign) {
var ag = new THREE.Group();
ag.position.set(xSign * 0.15, 0.30, 0.22);
head.add(ag);
var beam = addMesh(ag, new THREE.CylinderGeometry(0.028, 0.05, 0.55, 6), horn, 0, 0.22, -0.10, -0.5, 0, xSign * -0.18);
beam.rotation.z = xSign * -0.1;
cone(ag, 0.03, 0.26, horn, xSign * 0.12, 0.44, -0.20, -0.7, 0, xSign * -0.55, 6);
cone(ag, 0.026, 0.22, horn, xSign * -0.04, 0.46, -0.14, -0.6, 0, xSign * 0.45, 6);
cone(ag, 0.022, 0.18, horn, xSign * 0.16, 0.56, -0.28, -0.8, 0, xSign * -0.6, 6);
}
buildAntler(-1);
buildAntler(1);
// 长须（向前飘拂）
for (var w = -1; w <= 1; w += 2) {
var wg = new THREE.Group();
wg.position.set(w * 0.14, -0.02, 1.05);
head.add(wg);
var wm = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.006, 0.85, 6), whisk);
wm.position.z = 0.42;
wm.rotation.x = Math.PI / 2;
wg.add(wm);
wg.rotation.x = -0.18;
wg.rotation.z = w * 0.22;
// 第二缕较短
var w2 = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.005, 0.5, 6), whisk);
w2.position.set(w * 0.05, -0.06, 0.28);
w2.rotation.x = Math.PI / 2;
wg.add(w2);
}
// 颌下须
cone(head, 0.03, 0.30, whisk, 0, -0.30, 0.60, 2.6, 0, 0);
// 脑后大鬣（向后披散）
for (var mm = 0; mm < 6; mm++) {
var ang = (mm / 5 - 0.5) * 1.6;
cone(head, 0.05, 0.55 + 0.12 * Math.cos(ang), mane,
Math.sin(ang) * 0.24, 0.20 + Math.cos(ang) * 0.10, -0.12 - Math.abs(Math.sin(ang)) * 0.06,
-1.5, 0, ang * 0.6, 5);
}
// 颈鬣（沿颈背分布）
for (var nk = pts.length - 4; nk > pts.length - 11; nk--) {
var np = pts[nk];
cone(g, np.r * 0.22, np.r * 1.6, mane, np.x, np.y + np.r * 0.9, np.z - 0.05, -1.45, 0, 0, 5);
}
// ============ 四爪（鹰爪虎掌 + 肘鬃）============
var legs = [
{ x: -0.34, z: 0.55 }, { x: 0.34, z: 0.55 },
{ x: -0.32, z: -1.55 }, { x: 0.32, z: -1.55 }
];
for (var L = 0; L < legs.length; L++) {
var lx = legs[L].x, lz = legs[L].z, dir = lx < 0 ? -1 : 1;
// 大腿 / 小腿
sph(g, 0.14, body, lx * 0.8, 0.52, lz, 1, 1.1, 1);
addMesh(g, new THREE.CylinderGeometry(0.06, 0.05, 0.44, 8), bodyD, lx, 0.28, lz);
// 肘鬃（后掠焰形）
cone(g, 0.05, 0.24, flame, lx + dir * 0.02, 0.48, lz - 0.12, 1.9, 0, 0, 5);
// 掌
sph(g, 0.09, body, lx, 0.08, lz + 0.04, 1.2, 0.7, 1.2);
// 三前一后鹰爪
for (var c = -1; c <= 1; c++) {
cone(g, 0.022, 0.13, horn, lx + c * 0.05, 0.02, lz + 0.13, 1.25, 0, 0, 5);
}
cone(g, 0.02, 0.10, horn, lx, 0.02, lz - 0.10, -1.9, 0, 0, 5);
// 爪下祥云
var cg = new THREE.Group();
cg.position.set(lx, -0.02, lz + 0.02);
g.add(cg);
sph(cg, 0.13, cloud, 0, 0, 0.05, 1.5, 0.5, 1.1);
sph(cg, 0.09, cloud, -0.12, 0.02, 0.02, 1.3, 0.5, 1);
sph(cg, 0.09, cloud, 0.12, 0.02, 0.02, 1.3, 0.5, 1);
sph(cg, 0.06, cloud, 0, 0.05, -0.08, 1.2, 0.5, 0.9);
}
return g;
}
});

﻿

