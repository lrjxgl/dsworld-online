/**
动物素材：袋鼠（写实重绘版）
形象：站立姿态——红棕色、前倾粗壮躯干、巨大后腿长脚、粗壮拖地长尾、
短小前臂、超大直立耳、长吻、腹部育儿袋、肌肉线条分明。
*/
window.SG = window.SG || {};
SG.ANIMAL_MODELS.register({
id: 'kangaroo',
name: '袋鼠',
category: '动物',
description: '袋鼠：站立姿态，红棕色，巨大后腿与长脚，粗壮拖地长尾，腹部育儿袋。',
use: '草原 · 澳洲荒野 · 跳跃野兽',
flat: false,
fn: function (opts) {
opts = opts || {};
var g = new THREE.Group();
g.scale.setScalar(1.1); // 体型缩放：袋鼠站立接近人高
// ========== 自包含底层工具 ==========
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
var m = addMesh(parent, new THREE.SphereGeometry(r, 20, 16), mat, x, y, z);
m.scale.set(sx || 1, sy || 1, sz || 1);
return m;
}
function cyl(parent, rTop, rBot, h, seg, mat, x, y, z, rx, ry, rz) {
return addMesh(parent, new THREE.CylinderGeometry(rTop, rBot, h, seg), mat, x, y, z, rx, ry, rz);
}
function cone(parent, r, h, seg, mat, x, y, z, rx, ry, rz) {
return addMesh(parent, new THREE.ConeGeometry(r, h, seg), mat, x, y, z, rx, ry, rz);
}
// ========== 材质 ==========
var coatMain = new THREE.MeshLambertMaterial({ color: 0x8b5e3c }); // 红棕主体
var coatDark = new THREE.MeshLambertMaterial({ color: 0x6b4226 }); // 深棕（背/尾）
var coatMid = new THREE.MeshLambertMaterial({ color: 0x9e6b42 }); // 过渡色
var bellyFur = new THREE.MeshLambertMaterial({ color: 0xd4b896 }); // 腹部/胸浅米色
var pouchMat = new THREE.MeshLambertMaterial({ color: 0xc4a07a }); // 育儿袋
var earInner = new THREE.MeshLambertMaterial({ color: 0xd4a090 }); // 耳内粉棕
var noseDark = new THREE.MeshLambertMaterial({ color: 0x1a1210 }); // 鼻头
var eyeMat = new THREE.MeshBasicMaterial({ color: 0x1a1008 }); // 深棕黑眼
var eyeShine = new THREE.MeshBasicMaterial({ color: 0xffffff }); // 眼高光
var clawMat = new THREE.MeshLambertMaterial({ color: 0x2a1e14 }); // 爪
var footPad = new THREE.MeshLambertMaterial({ color: 0x3a2a1e }); // 脚底深色
var muscleLine = new THREE.MeshLambertMaterial({ color: 0x7a4e30 }); // 肌肉线条
// ========== 躯干（前倾直立，头朝+Z，整体略前倾5°）==========
// 胸腔（上段，宽厚）
sph(g, 0.38, coatMain, 0, 1.15, 0.12, 0.82, 1.1, 0.72);
// 腹部（中段，圆润）
sph(g, 0.42, coatMid, 0, 0.82, 0.02, 0.85, 1.15, 0.68);
// 臀部（下段，宽厚有力）
sph(g, 0.40, coatMain, 0, 0.52, -0.10, 0.90, 0.95, 0.75);
// 背部深色（脊柱线）
sph(g, 0.30, coatDark, 0, 1.20, -0.08, 0.5, 1.0, 0.6);
sph(g, 0.35, coatDark, 0, 0.85, -0.12, 0.45, 0.9, 0.55);
// 胸前浅色区
sph(g, 0.30, bellyFur, 0, 1.10, 0.28, 0.55, 0.85, 0.45);
// 腹部浅色
sph(g, 0.32, bellyFur, 0, 0.78, 0.22, 0.60, 0.95, 0.42);
// 肩部肌肉隆起
sph(g, 0.18, coatMid, -0.22, 1.28, 0.08, 0.8, 0.9, 0.7);
sph(g, 0.18, coatMid, 0.22, 1.28, 0.08, 0.8, 0.9, 0.7);
// ========== 颈部（粗短，连接头与躯干）==========
cyl(g, 0.14, 0.18, 0.28, 10, coatMain, 0, 1.48, 0.12, 0.15, 0, 0);
// 颈部肌肉线
cyl(g, 0.06, 0.10, 0.22, 8, coatMid, -0.08, 1.46, 0.10, 0.12, 0, 0.08);
cyl(g, 0.06, 0.10, 0.22, 8, coatMid, 0.08, 1.46, 0.10, 0.12, 0, -0.08);
// ========== 头部（小头，长吻，大眼）==========
// 头颅主体
sph(g, 0.20, coatMain, 0, 1.72, 0.14, 0.92, 0.88, 1.0);
// 额头
sph(g, 0.14, coatMid, 0, 1.82, 0.16, 0.85, 0.7, 0.8);
// 吻部（长而窄，前伸）
sph(g, 0.12, coatMid, 0, 1.66, 0.36, 0.72, 0.62, 1.3);
sph(g, 0.09, coatMain, 0, 1.64, 0.48, 0.65, 0.55, 1.1);
// 下颌
sph(g, 0.09, bellyFur, 0, 1.60, 0.38, 0.60, 0.42, 1.1);
// 鼻头（黑色，湿润感）
sph(g, 0.045, noseDark, 0, 1.66, 0.54, 1.0, 0.7, 0.8);
// 鼻孔
sph(g, 0.015, noseDark, -0.02, 1.655, 0.56, 1, 0.6, 0.8);
sph(g, 0.015, noseDark, 0.02, 1.655, 0.56, 1, 0.6, 0.8);
// 嘴缝线
cyl(g, 0.003, 0.003, 0.10, 4, noseDark, 0, 1.62, 0.50, Math.PI / 2, 0, 0);
// 眼睛（大，深棕色，带高光）
function addEye(xSign) {
// 眼窝
sph(g, 0.05, coatDark, xSign * 0.13, 1.76, 0.24, 0.9, 0.85, 0.6);
// 虹膜
sph(g, 0.042, eyeMat, xSign * 0.13, 1.76, 0.27, 0.85, 0.9, 0.5);
// 高光
sph(g, 0.012, eyeShine, xSign * 0.115, 1.775, 0.29, 1, 1, 0.5);
}
addEye(-1);
addEye(1);
// ========== 大耳（超大直立，长锥形，内耳粉色）==========
function addEar(xSign) {
var earG = new THREE.Group();
earG.position.set(xSign * 0.12, 1.90, 0.08);
earG.rotation.set(-0.2, xSign * 0.08, xSign * 0.12);
g.add(earG);
// 外耳（长锥形）
cone(earG, 0.075, 0.48, 8, coatMain, 0, 0.22, 0, 0, 0, 0);
// 耳内侧（粉棕色，略前移）
cone(earG, 0.048, 0.36, 8, earInner, 0, 0.20, 0.018, 0.06, 0, 0);
// 耳尖加深
cone(earG, 0.03, 0.10, 6, coatDark, 0, 0.42, 0, 0, 0, 0);
// 耳根过渡
sph(earG, 0.06, coatMain, 0, -0.02, 0, 1.1, 0.5, 0.9);
}
addEar(-1);
addEar(1);
// ========== 育儿袋（腹部前方，半圆形口袋开口）==========
// 袋体隆起
sph(g, 0.18, pouchMat, 0, 0.58, 0.28, 0.9, 0.65, 0.6);
// 袋口（深色弧线）
addMesh(g, new THREE.TorusGeometry(0.12, 0.018, 8, 12, Math.PI), coatDark,
0, 0.62, 0.30, -0.3, 0, 0);
// 袋口内阴影
sph(g, 0.10, coatDark, 0, 0.60, 0.32, 0.7, 0.4, 0.4);
// ========== 前臂（短小，贴胸，小爪）==========
function addArm(xSign) {
var armG = new THREE.Group();
armG.position.set(xSign * 0.20, 1.05, 0.30);
armG.rotation.set(0.5, xSign * 0.15, xSign * -0.1);
g.add(armG);
// 上臂（短）
cyl(armG, 0.04, 0.035, 0.18, 8, coatMain, 0, -0.08, 0.02, 0.3, 0, 0);
// 肘关节
sph(armG, 0.035, coatMid, 0, -0.16, 0.04, 1, 1, 1);
// 前臂
cyl(armG, 0.032, 0.025, 0.14, 8, coatMid, 0, -0.22, 0.08, 0.5, 0, 0);
// 小爪（五趾简化为三瓣）
sph(armG, 0.028, coatMain, 0, -0.28, 0.12, 0.8, 0.6, 1.2);
// 爪尖
for (var t = -1; t <= 1; t++) {
sph(armG, 0.008, clawMat, t * 0.015, -0.29, 0.15, 1, 0.5, 1.2);
}
}
addArm(-1);
addArm(1);
// ========== 巨大后腿（粗壮有力，大腿肌肉分明）==========
function addHindLeg(xSign) {
var legG = new THREE.Group();
legG.position.set(xSign * 0.28, 0.42, -0.12);
g.add(legG);
// 大腿（巨大肌肉球）
sph(legG, 0.28, coatMain, 0, 0.12, 0, 0.75, 1.05, 0.85);
// 大腿外侧肌肉线
sph(legG, 0.20, muscleLine, xSign * 0.08, 0.15, -0.05, 0.6, 0.8, 0.7);
// 大腿内侧浅色
sph(legG, 0.15, bellyFur, -xSign * 0.10, 0.05, 0.08, 0.5, 0.7, 0.6);
// 膝关节
sph(legG, 0.12, coatMid, 0, -0.12, 0.06, 0.9, 0.8, 0.9);
// 小腿（粗壮，前倾）
cyl(legG, 0.12, 0.08, 0.38, 10, coatMain, 0, -0.28, 0.10, 0.25, 0, 0);
// 小腿肌肉
sph(legG, 0.10, coatMid, 0, -0.20, 0.04, 0.8, 0.9, 0.8);
// 踝关节
sph(legG, 0.07, coatMid, 0, -0.44, 0.14, 0.9, 0.7, 1.0);
// 长脚（极长，平放向前）
// 脚掌主体
sph(legG, 0.12, coatMain, 0, -0.50, 0.38, 0.42, 0.22, 1.8);
// 脚底深色
sph(legG, 0.11, footPad, 0, -0.53, 0.36, 0.38, 0.12, 1.7);
// 脚跟
sph(legG, 0.08, coatMain, 0, -0.50, 0.18, 0.5, 0.3, 0.8);
// 脚趾（袋鼠特征：第4趾最大，2/3趾愈合）
// 第4趾（中央大趾）
sph(legG, 0.04, coatMain, 0, -0.52, 0.58, 0.5, 0.25, 1.6);
sph(legG, 0.018, clawMat, 0, -0.52, 0.68, 0.6, 0.4, 1.2);
// 第2-3趾（愈合，偏内）
sph(legG, 0.03, coatMain, -xSign * 0.03, -0.52, 0.54, 0.5, 0.22, 1.4);
sph(legG, 0.014, clawMat, -xSign * 0.03, -0.52, 0.62, 0.6, 0.4, 1.2);
// 第5趾（外侧小趾）
sph(legG, 0.025, coatMain, xSign * 0.035, -0.52, 0.50, 0.5, 0.2, 1.2);
sph(legG, 0.012, clawMat, xSign * 0.035, -0.52, 0.57, 0.6, 0.4, 1.0);
}
addHindLeg(-1);
addHindLeg(1);
// ========== 粗壮长尾（粗→细，向后下方拖地，微弯）==========
var tailRoot = new THREE.Group();
tailRoot.position.set(0, 0.38, -0.32);
tailRoot.rotation.x = 0.85; // 向后下方
g.add(tailRoot);
// 尾根段（极粗）
cyl(tailRoot, 0.18, 0.16, 0.35, 12, coatMain, 0, 0, -0.18, Math.PI / 2, 0, 0);
sph(tailRoot, 0.17, coatMain, 0, 0, 0, 1, 0.9, 1);
// 尾中段（渐细）
var tailMid = new THREE.Group();
tailMid.position.set(0, 0, -0.35);
tailMid.rotation.x = 0.15;
tailRoot.add(tailMid);
cyl(tailMid, 0.15, 0.11, 0.40, 10, coatMid, 0, 0, -0.20, Math.PI / 2, 0, 0);
// 尾上段（更细）
var tailUp = new THREE.Group();
tailUp.position.set(0, 0, -0.40);
tailUp.rotation.x = 0.12;
tailMid.add(tailUp);
cyl(tailUp, 0.10, 0.065, 0.38, 10, coatMain, 0, 0, -0.19, Math.PI / 2, 0, 0);
// 尾末段（细，深色）
var tailTip = new THREE.Group();
tailTip.position.set(0, 0, -0.38);
tailTip.rotation.x = 0.10;
tailUp.add(tailTip);
cyl(tailTip, 0.06, 0.03, 0.30, 8, coatDark, 0, 0, -0.15, Math.PI / 2, 0, 0);
// 尾尖
sph(tailTip, 0.035, coatDark, 0, 0, -0.32, 1, 0.8, 1.3);
// ========== 全身细节补充 ==========
// 锁骨/胸口V形浅色毛区
sph(g, 0.10, bellyFur, 0, 1.30, 0.22, 0.6, 0.5, 0.5);
// 臀部到尾部过渡（避免断裂）
sph(g, 0.22, coatMain, 0, 0.40, -0.25, 0.85, 0.8, 0.9);
return g;
}
});

