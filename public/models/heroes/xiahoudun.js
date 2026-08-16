/**
 * 英雄素材：夏侯惇（独眼将军）
 * 设计语言：玄青甲+乌金、刚烈雄壮、独眼左眼罩、持大刀、怒火腾腾
 */
window.SG = window.SG || {};
SG.HERO_MODELS = SG.HERO_MODELS || { _list: [], _map: {}, register: function (d) { this._map[d.id] = d; this._list.push(d); } };

SG.HERO_MODELS.register({
  id: 'xiahoudun',
  name: '夏侯惇·独眼将军',
  category: '英雄',
  description: '魏之宗室元勋，拔矢啖睛，刚烈无双。独眼黑罩，大刀霍霍，威震三军。',
  use: '曹魏宗室大将 · 刚烈猛攻型',

  stats: { iq: 74, force: 94, charm: 70, hp: 1240, mp: 180, magicDef: 18, physDef: 47 },

  fn: function (opts) {
    opts = opts || {};
    function pivot() { return new THREE.Group(); }
    function createMat(color, metalness, roughness, emissive) {
      return new THREE.MeshStandardMaterial({
        color: color, metalness: metalness || 0, roughness: roughness || 0.8,
        emissive: emissive || 0x000000, side: THREE.DoubleSide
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
    // —— 材质定义 ——
    var skin = createMat(0xc8a888, 0.05, 0.5);
    var hairBlack = createMat(0x0a0a0a, 0.0, 0.9);
    var robeDark = createMat(0x2a3438, 0.0, 0.7);
    var underDark = createMat(0x1c2428, 0.0, 0.75);
    var armorBlack = createMat(0x30343a, 0.85, 0.25);
    var blackBright = createMat(0x5a6068, 0.9, 0.18);
    var goldMat = createMat(0xc8a030, 0.9, 0.15);
    var eyeBand = createMat(0x0a0a0a, 0.0, 0.85);
    var bootMat = createMat(0x1c1a18, 0.3, 0.7);

    var g = new THREE.Group();
    var scaleF = 2.2;
    var hipY = 1.0;
    var torsoH = 0.95;
    var legLen = 1.0;

    /* ========== 1. 下肢 ========== */
    var legGeo = new THREE.CylinderGeometry(0.15, 0.17, legLen, 8);
    var bootGeo = new THREE.BoxGeometry(0.23, 0.15, 0.35);
    var legL = pivot(); legL.position.set(-0.21, hipY, 0);
    addMesh(legL, legGeo, underDark, 0, -legLen / 2, 0);
    addMesh(legL, bootGeo, bootMat, 0, -legLen - 0.05, 0.01);
    addMesh(legL, new THREE.CylinderGeometry(0.175, 0.185, 0.30, 8), armorBlack, 0, -legLen * 0.28, 0.02);
    addMesh(legL, new THREE.BoxGeometry(0.02, 0.28, 0.02), blackBright, 0, -legLen * 0.28, 0.18);
    var legR = pivot(); legR.position.set(0.21, hipY, 0);
    addMesh(legR, legGeo, underDark, 0, -legLen / 2, 0);
    addMesh(legR, bootGeo, bootMat, 0, -legLen - 0.05, 0.01);
    addMesh(legR, new THREE.CylinderGeometry(0.175, 0.185, 0.30, 8), armorBlack, 0, -legLen * 0.28, 0.02);
    addMesh(legR, new THREE.BoxGeometry(0.02, 0.28, 0.02), blackBright, 0, -legLen * 0.28, 0.18);
    g.add(legL, legR);

    /* ========== 2. 躯干 ========== */
    var torsoGeo = new THREE.CylinderGeometry(0.33, 0.24, torsoH, 8);
    var torso = addMesh(g, torsoGeo, robeDark, 0, hipY + torsoH / 2, 0);
    addMesh(g, new THREE.CylinderGeometry(0.35, 0.26, torsoH * 0.72, 8, 1, true, -Math.PI * 0.28, Math.PI * 0.56), underDark, 0, hipY + torsoH * 0.55, 0.01);
    addMesh(g, new THREE.CylinderGeometry(0.23, 0.25, 0.22, 8), armorBlack, 0, hipY + torsoH * 0.65, 0.12);
    addMesh(g, new THREE.CylinderGeometry(0.08, 0.08, 0.02, 12), blackBright, 0, hipY + torsoH * 0.65, 0.24, Math.PI / 2);
    addMesh(g, new THREE.TorusGeometry(0.25, 0.028, 8, 16), goldMat, 0, hipY + 0.12, 0, Math.PI / 2);
    addMesh(g, new THREE.DodecahedronGeometry(0.06), goldMat, 0, hipY + 0.12, 0.25);
    addMesh(g, new THREE.BoxGeometry(0.06, 0.36, 0.02), underDark, -0.16, hipY - 0.15, 0.2);
    addMesh(g, new THREE.BoxGeometry(0.06, 0.36, 0.02), underDark, 0.16, hipY - 0.15, 0.2);

    /* ========== 3. 头部：刚面+独眼罩+玄兜鍪 ========== */
    var headGrp = pivot();
    headGrp.position.set(0, hipY + torsoH + 0.22, 0);
    addMesh(headGrp, new THREE.SphereGeometry(0.205, 12, 10), skin, 0, 0, 0, 0, 0, 0, 1.0, 1.05, 1.0);
    addMesh(headGrp, new THREE.BoxGeometry(0.07, 0.016, 0.018), hairBlack, -0.08, 0.065, 0.17, 0, 0, 0.15);
    addMesh(headGrp, new THREE.BoxGeometry(0.07, 0.016, 0.018), hairBlack, 0.08, 0.065, 0.17, 0, 0, -0.15);
    // ★ 独眼：左眼罩（黑布），右眼正常
    addMesh(headGrp, new THREE.BoxGeometry(0.055, 0.035, 0.02), eyeBand, -0.08, 0.028, 0.185);
    addMesh(headGrp, new THREE.BoxGeometry(0.02, 0.02, 0.02), eyeBand, -0.075, 0.028, 0.185);
    addMesh(headGrp, new THREE.SphereGeometry(0.024, 6, 6), createMat(0x1a0808, 0.0, 0.3, 0x1a0808), 0.08, 0.028, 0.175); // 右眼怒目
    addMesh(headGrp, new THREE.BoxGeometry(0.032, 0.012, 0.014), createMat(0x986a50), 0, -0.052, 0.178);
    // 钢髯络腮
    addMesh(headGrp, new THREE.ConeGeometry(0.05, 0.18, 6), hairBlack, 0, -0.17, 0.12, 0.1);
    addMesh(headGrp, new THREE.ConeGeometry(0.035, 0.14, 5), hairBlack, -0.14, -0.06, 0.09, 0.08, 0, 0.25);
    addMesh(headGrp, new THREE.ConeGeometry(0.035, 0.14, 5), hairBlack, 0.14, -0.06, 0.09, 0.08, 0, -0.25);

    // ★ 玄兜鍪
    addMesh(headGrp, new THREE.CylinderGeometry(0.20, 0.22, 0.15, 10), armorBlack, 0, 0.18, -0.02);
    addMesh(headGrp, new THREE.TorusGeometry(0.21, 0.022, 8, 14), goldMat, 0, 0.18, 0, Math.PI / 2);
    addMesh(headGrp, new THREE.ConeGeometry(0.045, 0.15, 8), createMat(0x5a2a6a), 0, 0.31, -0.02);
    addMesh(headGrp, new THREE.ConeGeometry(0.025, 0.09, 6), blackBright, 0, 0.29, -0.02);
    g.add(headGrp);

    /* ========== 4. 手臂 ========== */
    var armGeo = new THREE.CylinderGeometry(0.10, 0.12, 0.70, 8);
    var shoulderY = hipY + torsoH - 0.06;
    var armL = pivot(); armL.position.set(-0.36, shoulderY, 0);
    addMesh(armL, new THREE.SphereGeometry(0.13, 8, 8), armorBlack, 0, 0, 0, 0, 0, 0, 1, 0.78, 0.95);
    addMesh(armL, new THREE.BoxGeometry(0.02, 0.12, 0.02), blackBright, 0, 0, 0.12);
    addMesh(armL, armGeo, robeDark, 0, -0.38, 0);
    addMesh(armL, new THREE.BoxGeometry(0.07, 0.06, 0.07), skin, 0, -0.76, 0);
    var armR = pivot(); armR.position.set(0.36, shoulderY, 0);
    addMesh(armR, new THREE.SphereGeometry(0.13, 8, 8), armorBlack, 0, 0, 0, 0, 0, 0, 1, 0.78, 0.95);
    addMesh(armR, new THREE.BoxGeometry(0.02, 0.12, 0.02), blackBright, 0, 0, 0.12);
    addMesh(armR, armGeo, robeDark, 0, -0.38, 0);

    /* ========== 5. 武器：大刀（右手持） ========== */
    var bladeMat = createMat(0xc8ccd4, 0.9, 0.12);
    var handleMat = createMat(0x4a2e18, 0.2, 0.6);
    addMesh(armR, new THREE.CylinderGeometry(0.027, 0.027, 1.25, 6), handleMat, 0, -0.92, 0.26, 0.15);
    addMesh(armR, new THREE.BoxGeometry(0.10, 0.60, 0.02), bladeMat, 0, -1.42, 0.26, 0.15);
    addMesh(armR, new THREE.BoxGeometry(0.11, 0.06, 0.02), goldMat, 0, -1.14, 0.26, 0.15);
    addMesh(armR, new THREE.ConeGeometry(0.05, 0.10, 6), blackBright, 0, -1.70, 0.26, 0.15);
    addMesh(armR, new THREE.CylinderGeometry(0.02, 0.02, 0.12, 6), createMat(0x5a2a6a), 0, -0.64, 0.26, 0.15);

    armL.rotation.x = -0.15;
    armL.rotation.z = 0.1;
    armR.rotation.x = -0.12;
    armR.rotation.z = -0.12;
    g.add(armL, armR);

    /* ========== 6. 披风 & 气场 ========== */
    var capeOuter = addMesh(g, new THREE.PlaneGeometry(0.92, 1.28), robeDark, 0, hipY + torsoH * 0.65, -0.25, 0.22);
    var capeInner = addMesh(g, new THREE.PlaneGeometry(0.84, 1.22), underDark, 0, hipY + torsoH * 0.65, -0.24, 0.22);
    g.userData.cape = capeOuter;
    g.userData.capeInner = capeInner;
    var auraBlack = new THREE.MeshBasicMaterial({ color: 0x5a6068, transparent: true, opacity: 0.4, side: THREE.DoubleSide });
    var auraPurple = new THREE.MeshBasicMaterial({ color: 0x5a2a6a, transparent: true, opacity: 0.25, side: THREE.DoubleSide });
    addMesh(g, new THREE.RingGeometry(0.56, 0.70, 32), auraBlack, 0, 0.02, 0, -Math.PI / 2);
    addMesh(g, new THREE.RingGeometry(0.76, 0.83, 32), auraPurple, 0, 0.02, 0, -Math.PI / 2);

    g.userData.anim = { legL: legL, legR: legR, armL: armL, armR: armR, body: torso, head: headGrp };
    g.userData.scaleF = scaleF;
    g.userData.isHero = true;
    return g;
  }
});