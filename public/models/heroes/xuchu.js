/**
 * 英雄素材：许褚（虎痴）
 * 设计语言：紫铜甲+古铜肤、虎背熊腰、裸臂、持大刀、勇猛憨壮
 */
window.SG = window.SG || {};
SG.HERO_MODELS = SG.HERO_MODELS || { _list: [], _map: {}, register: function (d) { this._map[d.id] = d; this._list.push(d); } };

SG.HERO_MODELS.register({
  id: 'xuchu',
  name: '许褚·虎痴',
  category: '英雄',
  description: '魏之宿卫虎士，虎痴许褚。铜甲裸臂，体壮如牛，大刀熊熊，勇猛憨直，护卫主公。',
  use: '曹魏宿卫猛将 · 虎硕攻坚型',

  stats: { iq: 52, force: 96, charm: 66, hp: 1300, mp: 130, magicDef: 13, physDef: 51 },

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
    var skinBronze = createMat(0xc88850, 0.08, 0.5);
    var hairBlack = createMat(0x0a0a0a, 0.0, 0.9);
    var robeDark = createMat(0x3a2a1c, 0.0, 0.7);
    var armorCopper = createMat(0xb0702a, 0.85, 0.22);           // ★ 紫铜甲
    var copperBright = createMat(0xd8a050, 0.9, 0.15);
    var goldMat = createMat(0xe0b050, 0.9, 0.15);
    var eyeMat = createMat(0x1a1a28, 0.0, 0.3);
    var bootMat = createMat(0x241a12, 0.3, 0.7);

    var g = new THREE.Group();
    var scaleF = 2.2;
    var hipY = 1.0;
    var torsoH = 0.97;
    var legLen = 1.0;

    /* ========== 1. 下肢 ========== */
    var legGeo = new THREE.CylinderGeometry(0.16, 0.18, legLen, 8);
    var bootGeo = new THREE.BoxGeometry(0.24, 0.16, 0.36);
    var legL = pivot(); legL.position.set(-0.22, hipY, 0);
    addMesh(legL, legGeo, robeDark, 0, -legLen / 2, 0);
    addMesh(legL, bootGeo, bootMat, 0, -legLen - 0.05, 0.01);
    addMesh(legL, new THREE.CylinderGeometry(0.185, 0.195, 0.30, 8), armorCopper, 0, -legLen * 0.28, 0.02);
    addMesh(legL, new THREE.BoxGeometry(0.02, 0.28, 0.02), copperBright, 0, -legLen * 0.28, 0.18);
    var legR = pivot(); legR.position.set(0.22, hipY, 0);
    addMesh(legR, legGeo, robeDark, 0, -legLen / 2, 0);
    addMesh(legR, bootGeo, bootMat, 0, -legLen - 0.05, 0.01);
    addMesh(legR, new THREE.CylinderGeometry(0.185, 0.195, 0.30, 8), armorCopper, 0, -legLen * 0.28, 0.02);
    addMesh(legR, new THREE.BoxGeometry(0.02, 0.28, 0.02), copperBright, 0, -legLen * 0.28, 0.18);
    g.add(legL, legR);

    /* ========== 2. 躯干：虎背熊腰 ========== */
    var torsoGeo = new THREE.CylinderGeometry(0.35, 0.25, torsoH, 8);
    var torso = addMesh(g, torsoGeo, skinBronze, 0, hipY + torsoH / 2, 0);   // ★ 裸身
    addMesh(g, new THREE.CylinderGeometry(0.37, 0.27, torsoH * 0.72, 8, 1, true, -Math.PI * 0.28, Math.PI * 0.56), robeDark, 0, hipY + torsoH * 0.55, 0.01);
    // 铜胸甲
    addMesh(g, new THREE.CylinderGeometry(0.25, 0.27, 0.22, 8), armorCopper, 0, hipY + torsoH * 0.65, 0.12);
    addMesh(g, new THREE.CylinderGeometry(0.09, 0.09, 0.02, 12), copperBright, 0, hipY + torsoH * 0.65, 0.25, Math.PI / 2);
    addMesh(g, new THREE.TorusGeometry(0.26, 0.03, 8, 16), goldMat, 0, hipY + 0.12, 0, Math.PI / 2);
    addMesh(g, new THREE.DodecahedronGeometry(0.06), goldMat, 0, hipY + 0.12, 0.25);
    addMesh(g, new THREE.BoxGeometry(0.015, 0.10, 0.015), createMat(0xa87848, 0.05, 0.6), 0, hipY + torsoH * 0.72, 0.24);

    /* ========== 3. 头部：圆脸憨壮+铜兜鍪 ========== */
    var headGrp = pivot();
    headGrp.position.set(0, hipY + torsoH + 0.22, 0);
    addMesh(headGrp, new THREE.SphereGeometry(0.21, 12, 10), skinBronze, 0, 0, 0, 0, 0, 0, 1.02, 1.04, 1.02);
    addMesh(headGrp, new THREE.BoxGeometry(0.07, 0.016, 0.018), hairBlack, -0.08, 0.06, 0.17, 0, 0, 0.1);
    addMesh(headGrp, new THREE.BoxGeometry(0.07, 0.016, 0.018), hairBlack, 0.08, 0.06, 0.17, 0, 0, -0.1);
    addMesh(headGrp, new THREE.SphereGeometry(0.026, 6, 6), eyeMat, -0.08, 0.026, 0.175);
    addMesh(headGrp, new THREE.SphereGeometry(0.026, 6, 6), eyeMat, 0.08, 0.026, 0.175);
    addMesh(headGrp, new THREE.BoxGeometry(0.034, 0.012, 0.014), createMat(0x986a50), 0, -0.052, 0.178);
    // 络腮须
    addMesh(headGrp, new THREE.ConeGeometry(0.055, 0.20, 6), hairBlack, 0, -0.19, 0.1, 0.08);
    addMesh(headGrp, new THREE.ConeGeometry(0.04, 0.15, 5), hairBlack, -0.14, -0.06, 0.09, 0.08, 0, 0.25);
    addMesh(headGrp, new THREE.ConeGeometry(0.04, 0.15, 5), hairBlack, 0.14, -0.06, 0.09, 0.08, 0, -0.25);

    // ★ 铜兜鍪
    addMesh(headGrp, new THREE.CylinderGeometry(0.20, 0.22, 0.15, 10), armorCopper, 0, 0.18, -0.02);
    addMesh(headGrp, new THREE.TorusGeometry(0.21, 0.022, 8, 14), goldMat, 0, 0.18, 0, Math.PI / 2);
    addMesh(headGrp, new THREE.ConeGeometry(0.045, 0.15, 8), createMat(0x8a5a28), 0, 0.31, -0.02);
    addMesh(headGrp, new THREE.ConeGeometry(0.025, 0.09, 6), copperBright, 0, 0.29, -0.02);
    g.add(headGrp);

    /* ========== 4. 手臂：裸臂（粗壮） ========== */
    var armGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.70, 8);
    var shoulderY = hipY + torsoH - 0.06;
    var armL = pivot(); armL.position.set(-0.38, shoulderY, 0);
    addMesh(armL, new THREE.SphereGeometry(0.14, 8, 8), armorCopper, 0, 0, 0, 0, 0, 0, 1, 0.8, 0.95);
    addMesh(armL, new THREE.BoxGeometry(0.02, 0.12, 0.02), copperBright, 0, 0, 0.12);
    addMesh(armL, armGeo, skinBronze, 0, -0.38, 0);   // ★ 裸臂
    addMesh(armL, new THREE.BoxGeometry(0.07, 0.06, 0.07), skinBronze, 0, -0.76, 0);
    var armR = pivot(); armR.position.set(0.38, shoulderY, 0);
    addMesh(armR, new THREE.SphereGeometry(0.14, 8, 8), armorCopper, 0, 0, 0, 0, 0, 0, 1, 0.8, 0.95);
    addMesh(armR, new THREE.BoxGeometry(0.02, 0.12, 0.02), copperBright, 0, 0, 0.12);
    addMesh(armR, armGeo, skinBronze, 0, -0.38, 0);

    /* ========== 5. 武器：大刀（右手持） ========== */
    var bladeMat = createMat(0xc8ccd4, 0.9, 0.12);
    var handleMat = createMat(0x5a3820, 0.2, 0.6);
    addMesh(armR, new THREE.CylinderGeometry(0.028, 0.028, 1.25, 6), handleMat, 0, -0.92, 0.26, 0.15);
    addMesh(armR, new THREE.BoxGeometry(0.11, 0.62, 0.02), bladeMat, 0, -1.44, 0.26, 0.15);
    addMesh(armR, new THREE.BoxGeometry(0.12, 0.06, 0.02), goldMat, 0, -1.16, 0.26, 0.15);
    addMesh(armR, new THREE.ConeGeometry(0.055, 0.11, 6), copperBright, 0, -1.72, 0.26, 0.15);
    addMesh(armR, new THREE.CylinderGeometry(0.02, 0.02, 0.12, 6), createMat(0xcc0000), 0, -0.64, 0.26, 0.15);

    armL.rotation.x = -0.15;
    armL.rotation.z = 0.12;
    armR.rotation.x = -0.12;
    armR.rotation.z = -0.14;
    g.add(armL, armR);

    /* ========== 6. 披风 & 气场 ========== */
    var capeOuter = addMesh(g, new THREE.PlaneGeometry(0.95, 1.30), robeDark, 0, hipY + torsoH * 0.65, -0.25, 0.22);
    var capeInner = addMesh(g, new THREE.PlaneGeometry(0.87, 1.24), armorCopper, 0, hipY + torsoH * 0.65, -0.24, 0.22);
    g.userData.cape = capeOuter;
    g.userData.capeInner = capeInner;
    var auraCopper = new THREE.MeshBasicMaterial({ color: 0xd8a050, transparent: true, opacity: 0.4, side: THREE.DoubleSide });
    var auraBronze = new THREE.MeshBasicMaterial({ color: 0xc08a50, transparent: true, opacity: 0.25, side: THREE.DoubleSide });
    addMesh(g, new THREE.RingGeometry(0.58, 0.72, 32), auraCopper, 0, 0.02, 0, -Math.PI / 2);
    addMesh(g, new THREE.RingGeometry(0.78, 0.85, 32), auraBronze, 0, 0.02, 0, -Math.PI / 2);

    g.userData.anim = { legL: legL, legR: legR, armL: armL, armR: armR, body: torso, head: headGrp };
    g.userData.scaleF = scaleF;
    g.userData.isHero = true;
    return g;
  }
});