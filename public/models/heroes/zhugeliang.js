/**
 * 英雄素材：诸葛亮（卧龙 · 仙风道骨）
 * 设计语言：白鹤氅+青巾纶巾、绒羽扇、长须飘然、明蓝气场
 * 象征"智计无双、运筹帷幄"的儒雅卧龙
 */
window.SG = window.SG || {};
SG.HERO_MODELS = SG.HERO_MODELS || { _list: [], _map: {}, register: function (d) { this._map[d.id] = d; this._list.push(d); } };

SG.HERO_MODELS.register({
  id: 'zhugeliang',
  name: '诸葛亮·卧龙',
  category: '英雄',
  description: '汉丞相。明知不可为而为之，鞠躬尽瘁死而后已。白鹤氅青纶巾，手摇羽扇，仙风道骨，智计无双。',
  use: '蜀汉丞相 · 军师/策略型英雄',

  stats: { iq: 98, force: 45, charm: 90, hp: 700, mp: 600, magicDef: 60, physDef: 20 },

  fn: function (opts) {
    opts = opts || {};

    /* ---------- 辅助工具 ---------- */
    function pivot() { return new THREE.Group(); }
    function createMat(color, metalness, roughness, emissive) {
      return new THREE.MeshStandardMaterial({
        color: color,
        metalness: metalness || 0,
        roughness: roughness || 0.8,
        emissive: emissive || 0x000000,
        side: THREE.DoubleSide
      });
    }
    function addMesh(parent, geo, mat, x, y, z, rx, ry, rz, sx, sy, sz) {
      var mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x || 0, y || 0, z || 0);
      if (rx) mesh.rotation.x = rx;
      if (ry) mesh.rotation.y = ry;
      if (rz) mesh.rotation.z = rz;
      if (sx) mesh.scale.set(sx, sy || sx, sz || sx);
      parent.add(mesh);
      return mesh;
    }

    /* ---------- 材质定义 (PBR) ---------- */
    var skinMat     = createMat(0xe8ccb0, 0.05, 0.5);            // 清朗肤色
    var hairBlack   = createMat(0x101010, 0.0, 0.85);            // 黢黑须发
    var robeWhite   = createMat(0xf2efe8, 0.0, 0.55);            // 白鹤氅（雪白微暖）
    var robeInner   = createMat(0xdfe8e0, 0.0, 0.6);             // 内衬（淡青白）
    var scarfGreen  = createMat(0x2f5a4a, 0.0, 0.6);             // 青巾（纶巾主色）
    var fanWhite    = createMat(0xf7f4ec, 0.0, 0.5);             // 羽扇绒羽
    var fanHandle   = createMat(0x6b4a2a, 0.3, 0.6);             // 羽扇竹柄
    var goldAccent  = createMat(0xb8860b, 0.85, 0.2);            // 暗金饰
    var eyeMat      = createMat(0x1a2a3a, 0.0, 0.3);             // 深邃睿智眼眸
    var bootMat     = createMat(0x2a2a2a, 0.3, 0.6);             // 玄色布履

    var g = new THREE.Group();
    var scaleF = 2.2;
    var hipY = 1.0;
    var torsoH = 0.9;
    var legLen = 1.0;

    /* ========== 1. 下肢：飘逸长袍下摆 ========== */
    var legGeo = new THREE.CylinderGeometry(0.11, 0.13, legLen, 8);
    var bootGeo = new THREE.BoxGeometry(0.20, 0.13, 0.32);

    var legL = pivot(); legL.position.set(-0.17, hipY, 0);
    addMesh(legL, legGeo, robeWhite, 0, -legLen / 2, 0);
    addMesh(legL, bootGeo, bootMat, 0, -legLen - 0.05, 0.01);
    // 白袍下摆（垂坠感）
    addMesh(legL, new THREE.CylinderGeometry(0.15, 0.19, 0.34, 8), robeInner, 0, -legLen * 0.22, 0);

    var legR = pivot(); legR.position.set(0.17, hipY, 0);
    addMesh(legR, legGeo, robeWhite, 0, -legLen / 2, 0);
    addMesh(legR, bootGeo, bootMat, 0, -legLen - 0.05, 0.01);
    addMesh(legR, new THREE.CylinderGeometry(0.15, 0.19, 0.34, 8), robeInner, 0, -legLen * 0.22, 0);
    g.add(legL, legR);

    /* ========== 2. 躯干：宽袍大袖的鹤氅 ========== */
    var torsoGeo = new THREE.CylinderGeometry(0.27, 0.22, torsoH, 8);
    var torso = addMesh(g, torsoGeo, robeWhite, 0, hipY + torsoH / 2, 0);

    // 青巾束带（腰间青带，呼应纶巾）
    addMesh(g, new THREE.TorusGeometry(0.24, 0.03, 8, 16), scarfGreen, 0, hipY + 0.12, 0, Math.PI / 2);
    addMesh(g, new THREE.BoxGeometry(0.05, 0.26, 0.02), scarfGreen, -0.15, hipY - 0.15, 0.2);
    addMesh(g, new THREE.BoxGeometry(0.05, 0.26, 0.02), scarfGreen, 0.15, hipY - 0.15, 0.2);
    // 玉佩（温润白玉，君子之德）
    addMesh(g, new THREE.BoxGeometry(0.04, 0.13, 0.015), createMat(0xe8f0ea, 0.2, 0.3), -0.13, hipY - 0.04, 0.2);

    /* ========== 3. 头部：纶巾+长须卧龙 ========== */
    var headGrp = pivot();
    headGrp.position.set(0, hipY + torsoH + 0.20, 0);

    // 脸型：端正清雅
    addMesh(headGrp, new THREE.SphereGeometry(0.19, 12, 10), skinMat, 0, 0, 0, 0,0,0, 0.95, 1.05, 0.95);
    addMesh(headGrp, new THREE.ConeGeometry(0.12, 0.11, 8), skinMat, 0, -0.12, 0.05, 0, 0, 0, 1, 1, 0.9);

    // 清眉+睿目
    addMesh(headGrp, new THREE.BoxGeometry(0.065, 0.015, 0.018), hairBlack, -0.075, 0.065, 0.155);
    addMesh(headGrp, new THREE.BoxGeometry(0.065, 0.015, 0.018), hairBlack, 0.075, 0.065, 0.155);
    addMesh(headGrp, new THREE.SphereGeometry(0.022, 6, 6), eyeMat, -0.075, 0.028, 0.165);
    addMesh(headGrp, new THREE.SphereGeometry(0.022, 6, 6), eyeMat, 0.075, 0.028, 0.165);
    addMesh(headGrp, new THREE.BoxGeometry(0.03, 0.01, 0.014), createMat(0xaa7766), 0, -0.055, 0.17);

    // ★ 卧龙长须（三缕长须垂胸，飘然）
    addMesh(headGrp, new THREE.ConeGeometry(0.05, 0.16, 6), hairBlack, 0, -0.20, 0.06, 0.15);
    addMesh(headGrp, new THREE.BoxGeometry(0.07, 0.02, 0.02), hairBlack, 0, -0.10, 0.14); // 上唇须
    addMesh(headGrp, new THREE.BoxGeometry(0.012, 0.22, 0.012), hairBlack, -0.035, -0.22, 0.10, 0.1); // 左长须
    addMesh(headGrp, new THREE.BoxGeometry(0.012, 0.22, 0.012), hairBlack, 0.035, -0.22, 0.10, -0.1); // 右长须

    // ★ 青巾纶巾（卧龙标志性头饰）
    addMesh(headGrp, new THREE.CylinderGeometry(0.17, 0.19, 0.14, 10), scarfGreen, 0, 0.17, -0.02);
    // 巾顶长条（横向巾角）
    addMesh(headGrp, new THREE.BoxGeometry(0.20, 0.03, 0.16), scarfGreen, 0, 0.24, -0.02);
    // 两角下垂（青巾巾角）
    addMesh(headGrp, new THREE.ConeGeometry(0.03, 0.16, 5), scarfGreen, -0.16, 0.16, -0.02, 0.3, 0, -0.2);
    addMesh(headGrp, new THREE.ConeGeometry(0.03, 0.16, 5), scarfGreen, 0.16, 0.16, -0.02, 0.3, 0, 0.2);

    g.add(headGrp);

    /* ========== 4. 手臂：宽袖飘飘 ========== */
    var armGeo = new THREE.CylinderGeometry(0.07, 0.085, 0.68, 8);
    var shoulderY = hipY + torsoH - 0.06;

    var armL = pivot(); armL.position.set(-0.30, shoulderY, 0);
    addMesh(armL, new THREE.SphereGeometry(0.10, 8, 8), robeWhite, 0, 0, 0, 0,0,0, 1, 0.75, 0.9);
    addMesh(armL, armGeo, robeWhite, 0, -0.38, 0);
    addMesh(armL, new THREE.SphereGeometry(0.038, 6, 6), skinMat, 0, -0.74, 0); // 手

    var armR = pivot(); armR.position.set(0.30, shoulderY, 0);
    addMesh(armR, new THREE.SphereGeometry(0.10, 8, 8), robeWhite, 0, 0, 0, 0,0,0, 1, 0.75, 0.9);
    addMesh(armR, armGeo, robeWhite, 0, -0.38, 0);

    /* ========== 5. 鹅毛羽扇 (核心道具·右手) ========== */
    var featherFan = pivot();

    // 竹柄
    addMesh(featherFan, new THREE.CylinderGeometry(0.012, 0.014, 0.28, 6), fanHandle, 0, -0.14, 0);
    // 羽面（扇形，多层叠加）
    addMesh(featherFan, new THREE.ConeGeometry(0.16, 0.22, 6), fanWhite, 0, 0.10, 0);
    addMesh(featherFan, new THREE.ConeGeometry(0.13, 0.18, 6), fanWhite, 0, 0.12, 0.01);
    // 羽根装饰
    addMesh(featherFan, new THREE.ConeGeometry(0.02, 0.10, 5), fanHandle, 0, 0.12, 0);
    // 绒羽边缘
    addMesh(featherFan, new THREE.TorusGeometry(0.10, 0.012, 6, 12), fanWhite, 0, 0.20, 0, Math.PI / 2);

    // 持扇姿态：右手轻摇于胸前
    featherFan.position.set(0, -0.72, 0.12);
    featherFan.rotation.x = 0.3;
    featherFan.rotation.z = -0.1;
    armR.add(featherFan);

    // 左手负后（卧龙从容）
    armL.rotation.x = -0.3;
    armL.rotation.z = 0.15;
    g.add(armL, armR);

    /* ========== 6. 披风 & 气场 ========== */
    // 白鹤氅外披（宽大飘逸）
    var capeOuter = addMesh(g, new THREE.PlaneGeometry(0.88, 1.22), robeWhite, 0, hipY + torsoH * 0.65, -0.24, 0.20);
    var capeInner = addMesh(g, new THREE.PlaneGeometry(0.80, 1.16), robeInner, 0, hipY + torsoH * 0.65, -0.23, 0.20);
    g.userData.cape = capeOuter;
    g.userData.capeInner = capeInner;

    // ★ 脚下气场：明蓝+月白（智慧/清正/仙气）
    var auraBlue = new THREE.MeshBasicMaterial({ color: 0x6a9ad0, transparent: true, opacity: 0.4, side: THREE.DoubleSide });
    var auraWhite = new THREE.MeshBasicMaterial({ color: 0xf0f4f8, transparent: true, opacity: 0.25, side: THREE.DoubleSide });
    addMesh(g, new THREE.RingGeometry(0.52, 0.62, 32), auraBlue, 0, 0.02, 0, -Math.PI / 2);
    addMesh(g, new THREE.RingGeometry(0.70, 0.76, 32), auraWhite, 0, 0.02, 0, -Math.PI / 2);

    /* ========== 数据绑定 ========== */
    g.userData.anim = { legL: legL, legR: legR, armL: armL, armR: armR, body: torso, head: headGrp };
    g.userData.scaleF = scaleF;
    g.userData.isHero = true;

    return g;
  }
});