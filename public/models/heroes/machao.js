/**
 * 英雄素材：马超（锦马超）
 * 设计语言：亮银甲白袍、英武俊朗、银狮盔、虎头银枪、西凉铁骑的凛冽锋芒
 */
window.SG = window.SG || {};
SG.HERO_MODELS = SG.HERO_MODELS || { _list: [], _map: {}, register: function (d) { this._map[d.id] = d; this._list.push(d); } };

SG.HERO_MODELS.register({
  id: 'machao',
  name: '马超·锦马超',
  category: '英雄',
  description: '西凉锦马超。面如冠玉，眼若流星，虎体猿臂，彪腹狼腰，人赞"锦马超"。银甲白袍，枪法如龙，威震西凉。',
  use: '蜀汉五虎上将 · 骑兵冲锋（银甲+长枪）',

  stats: { iq: 70, force: 96, charm: 88, hp: 1150, mp: 260, magicDef: 26, physDef: 42 },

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

    /* ---------- 材质定义 (PBR) ---------- */
    var skinFair     = createMat(0xe8d0b8, 0.05, 0.45);          // 白皙肤色（俊朗）
    var hairBlack    = createMat(0x0a0a0a, 0.0, 0.85);           // 乌黑束发
    var robeWhite    = createMat(0xf4f1ea, 0.0, 0.55);           // 月白战袍
    var robeSilver   = createMat(0xdfe2e8, 0.0, 0.6);            // 银白内衬
    var armorSilver  = createMat(0xd0d0da, 0.92, 0.12);          // 亮银甲
    var silverBright = createMat(0xeeeeff, 0.98, 0.08);          // 极亮银饰件
    var goldBright   = createMat(0xffd700, 0.95, 0.1);           // 狮盔金饰
    var eyeMat       = createMat(0x1a1a2e, 0.0, 0.3);            // 深邃眼眸
    var bootMat      = createMat(0x2a2a30, 0.3, 0.6);            // 深灰蓝战靴

    var g = new THREE.Group();
    var scaleF = 2.2;
    var hipY = 1.0;
    var torsoH = 0.92;
    var legLen = 1.0;

    /* ========== 1. 下肢：稳健修长 ========== */
    var legGeo = new THREE.CylinderGeometry(0.13, 0.15, legLen, 8);
    var bootGeo = new THREE.BoxGeometry(0.21, 0.15, 0.33);

    var legL = pivot(); legL.position.set(-0.19, hipY, 0);
    addMesh(legL, legGeo, robeWhite, 0, -legLen / 2, 0);
    addMesh(legL, bootGeo, bootMat, 0, -legLen - 0.05, 0.01);
    addMesh(legL, new THREE.CylinderGeometry(0.155, 0.165, 0.30, 8), armorSilver, 0, -legLen * 0.28, 0.02);
    addMesh(legL, new THREE.BoxGeometry(0.018, 0.28, 0.018), silverBright, 0, -legLen * 0.28, 0.17);

    var legR = pivot(); legR.position.set(0.19, hipY, 0);
    addMesh(legR, legGeo, robeWhite, 0, -legLen / 2, 0);
    addMesh(legR, bootGeo, bootMat, 0, -legLen - 0.05, 0.01);
    addMesh(legR, new THREE.CylinderGeometry(0.155, 0.165, 0.30, 8), armorSilver, 0, -legLen * 0.28, 0.02);
    addMesh(legR, new THREE.BoxGeometry(0.018, 0.28, 0.018), silverBright, 0, -legLen * 0.28, 0.17);
    g.add(legL, legR);

    /* ========== 2. 躯干：精悍倒三角+亮银胸甲 ========== */
    var torsoGeo = new THREE.CylinderGeometry(0.30, 0.22, torsoH, 8);
    var torso = addMesh(g, torsoGeo, robeWhite, 0, hipY + torsoH / 2, 0);

    addMesh(g, new THREE.CylinderGeometry(0.32, 0.24, torsoH * 0.72, 8, 1, true, -Math.PI * 0.28, Math.PI * 0.56), robeSilver, 0, hipY + torsoH * 0.55, 0.01);

    addMesh(g, new THREE.CylinderGeometry(0.21, 0.23, 0.21, 8), armorSilver, 0, hipY + torsoH * 0.64, 0.11);
    addMesh(g, new THREE.BoxGeometry(0.013, 0.19, 0.013), silverBright, 0, hipY + torsoH * 0.64, 0.22);
    addMesh(g, new THREE.TorusGeometry(0.24, 0.026, 8, 16), goldBright, 0, hipY + 0.12, 0, Math.PI / 2);
    addMesh(g, new THREE.CylinderGeometry(0.036, 0.036, 0.015, 10), goldBright, 0, hipY + 0.12, 0.24, Math.PI / 2);
    addMesh(g, new THREE.BoxGeometry(0.05, 0.36, 0.02), robeSilver, -0.14, hipY - 0.15, 0.2);
    addMesh(g, new THREE.BoxGeometry(0.05, 0.36, 0.02), robeSilver, 0.14, hipY - 0.15, 0.2);

    /* ========== 3. 头部：俊朗面容+银狮盔 ========== */
    var headGrp = pivot();
    headGrp.position.set(0, hipY + torsoH + 0.20, 0);

    addMesh(headGrp, new THREE.SphereGeometry(0.195, 12, 10), skinFair, 0, 0, 0, 0,0,0, 0.95, 1.02, 0.95);

    addMesh(headGrp, new THREE.BoxGeometry(0.065, 0.016, 0.018), hairBlack, -0.075, 0.065, 0.16, 0,0,0.08);
    addMesh(headGrp, new THREE.BoxGeometry(0.065, 0.016, 0.018), hairBlack, 0.075, 0.065, 0.16, 0,0,-0.08);
    addMesh(headGrp, new THREE.SphereGeometry(0.024, 6, 6), eyeMat, -0.075, 0.028, 0.17);
    addMesh(headGrp, new THREE.SphereGeometry(0.024, 6, 6), eyeMat, 0.075, 0.028, 0.17);
    addMesh(headGrp, new THREE.BoxGeometry(0.03, 0.01, 0.014), createMat(0xc0a090), 0, -0.052, 0.175);

    // 束发髻
    addMesh(headGrp, new THREE.CylinderGeometry(0.06, 0.08, 0.14, 8), hairBlack, 0, 0.18, -0.04);
    addMesh(headGrp, new THREE.SphereGeometry(0.065, 8, 6), hairBlack, 0, 0.26, -0.04);

    // ★ 银狮盔（狮首造型：盔体+狮耳+金箍+盔顶银缨）
    addMesh(headGrp, new THREE.CylinderGeometry(0.18, 0.20, 0.13, 10), armorSilver, 0, 0.17, -0.02);
    addMesh(headGrp, new THREE.TorusGeometry(0.19, 0.02, 8, 14), goldBright, 0, 0.17, 0, Math.PI / 2); // 金箍
    // 狮耳（两侧凸耳）
    addMesh(headGrp, new THREE.ConeGeometry(0.035, 0.09, 6), armorSilver, -0.16, 0.20, -0.02, 0, 0, 0.5);
    addMesh(headGrp, new THREE.ConeGeometry(0.035, 0.09, 6), armorSilver, 0.16, 0.20, -0.02, 0, 0, -0.5);
    // 狮额（前突小锥，狮面之相）
    addMesh(headGrp, new THREE.CylinderGeometry(0.05, 0.06, 0.04, 8), silverBright, 0, 0.20, 0.16, -Math.PI / 2);
    // 盔顶银缨（高耸锥体）
    addMesh(headGrp, new THREE.ConeGeometry(0.03, 0.14, 6), silverBright, 0, 0.28, -0.02);

    g.add(headGrp);

    /* ========== 4. 手臂：持枪英姿 ========== */
    var armGeo = new THREE.CylinderGeometry(0.085, 0.105, 0.68, 8);
    var shoulderY = hipY + torsoH - 0.06;

    var armL = pivot(); armL.position.set(-0.33, shoulderY, 0);
    addMesh(armL, new THREE.SphereGeometry(0.115, 8, 8), armorSilver, 0, 0, 0, 0,0,0, 1, 0.75, 0.9);
    addMesh(armL, new THREE.TorusGeometry(0.085, 0.013, 6, 10), silverBright, 0, -0.01, 0, Math.PI / 2);
    addMesh(armL, armGeo, robeWhite, 0, -0.38, 0);
    addMesh(armL, new THREE.SphereGeometry(0.04, 6, 6), skinFair, 0, -0.76, 0);

    var armR = pivot(); armR.position.set(0.33, shoulderY, 0);
    addMesh(armR, new THREE.SphereGeometry(0.115, 8, 8), armorSilver, 0, 0, 0, 0,0,0, 1, 0.75, 0.9);
    addMesh(armR, new THREE.TorusGeometry(0.085, 0.013, 6, 10), silverBright, 0, -0.01, 0, Math.PI / 2);
    addMesh(armR, armGeo, robeWhite, 0, -0.38, 0);
    addMesh(armR, new THREE.CylinderGeometry(0.026, 0.032, 0.09, 6), skinFair, 0, -0.76, 0.02, 0.3); // 虚握拳

    // ★ 虎头亮银枪（绑定到右手，斜持前方）
    var wep = pivot();
    var spearShaft = createMat(0xc8ccd4, 0.85, 0.2);
    var spearHead = createMat(0xeeeeff, 0.98, 0.08);
    addMesh(wep, new THREE.CylinderGeometry(0.018, 0.018, 2.1, 8), spearShaft, 0, -0.9, 0);
    addMesh(wep, new THREE.ConeGeometry(0.035, 0.28, 8), spearHead, 0, 0.32, 0); // 枪头
    addMesh(wep, new THREE.ConeGeometry(0.018, 0.10, 6), spearHead, 0, -1.05, 0); // 枪尾
    addMesh(wep, new THREE.SphereGeometry(0.03, 6, 6), goldBright, 0, 0.05, 0);   // 枪缨金珠
    wep.position.set(0, -0.76, 0.06);
    wep.rotation.z = 0.15;
    wep.rotation.x = 0.1;
    armR.add(wep);

    // 姿态：左臂前探，右臂握枪前举
    armL.rotation.x = -0.3;
    armL.rotation.z = 0.15;
    armR.rotation.x = -0.1;
    armR.rotation.z = -0.18;
    g.add(armL, armR);

    /* ========== 5. 披风 & 气场（银白寒辉） ========== */
    var capeOuter = addMesh(g, new THREE.PlaneGeometry(0.88, 1.22), robeWhite, 0, hipY + torsoH * 0.65, -0.24, 0.20);
    var capeInner = addMesh(g, new THREE.PlaneGeometry(0.80, 1.16), robeSilver, 0, hipY + torsoH * 0.65, -0.23, 0.20);
    g.userData.cape = capeOuter;
    g.userData.capeInner = capeInner;

    var auraSilver = new THREE.MeshBasicMaterial({ color: 0xd8dee8, transparent: true, opacity: 0.4, side: THREE.DoubleSide });
    var auraWhite  = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25, side: THREE.DoubleSide });
    addMesh(g, new THREE.RingGeometry(0.52, 0.64, 32), auraSilver, 0, 0.02, 0, -Math.PI / 2);
    addMesh(g, new THREE.RingGeometry(0.70, 0.76, 32), auraWhite, 0, 0.02, 0, -Math.PI / 2);

    /* ========== 数据绑定 ========== */
    g.userData.anim = { legL, legR, armL, armR, body: torso, head: headGrp };
    g.userData.scaleF = scaleF;
    g.userData.isHero = true;

    return g;
  }
});