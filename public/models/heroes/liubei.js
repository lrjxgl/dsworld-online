/**
 * 英雄素材：刘备（昭烈帝 · 仁德之主）
 * 设计语言：修长端正、金白配色、双股剑对称、垂手过膝、帝王冠冕
 * 与关羽(绿/神威)、张飞(黑/猛烈)构成"仁·义·勇"三位一体视觉体系
 */
window.SG = window.SG || {};
SG.HERO_MODELS = SG.HERO_MODELS || { _list: [], _map: {}, register: function (d) { this._map[d.id] = d; this._list.push(d); } };

SG.HERO_MODELS.register({
  id: 'liubei_v2',
  name: '刘备·昭烈',
  category: '英雄',
  description: '昭烈皇帝。面如冠玉，唇若涂脂，两耳垂肩，双手过膝。手持雌雄双股剑，心怀天下。',
  use: '蜀汉开国君主 · 统帅/辅助型英雄',

  stats: { iq: 72, force: 68, charm: 98, hp: 1000, mp: 300, magicDef: 30, physDef: 30 },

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
    var skinMat     = createMat(0xf5deb3, 0.05, 0.6);           // 面如冠玉：白皙温润
    var hairMat     = createMat(0x1a1a1a, 0.0, 0.9);            // 乌黑须发
    var robeWhite   = createMat(0xf8f4e8, 0.0, 0.65);           // 素白内袍
    var robeGold    = createMat(0xc9a84c, 0.6, 0.35);           // 鎏金外袍/纹饰
    var armorSilver = createMat(0xd0d5da, 0.85, 0.2);           // 银甲（区别于关张的金/黑）
    var jadeMat     = createMat(0x7ec8a0, 0.3, 0.4, 0x112211);  // 玉饰：通透自发光
    var swordSteel  = createMat(0xe8ecf0, 0.95, 0.1);          // 双股剑：寒光凛冽
    var tasselGold  = createMat(0xd4af3a, 0.2, 0.6);            // 金色剑穗
    var crownMat    = createMat(0xb8860b, 0.9, 0.15);           // 帝王冠冕纯金
    var pearlMat    = createMat(0xfff8ee, 0.1, 0.3, 0x221100);  // 珠旒：莹润微光
    var eyeMat      = createMat(0x2a1a0a, 0.0, 0.4);            // 温和眼眸

    var g = new THREE.Group();
    var scaleF = 2.2;
    var hipY = 1.0;
    var torsoH = 0.88;
    var legLen = 1.0;

    /* ========== 1. 下肢：修长端方 ========== */
    // 比关张更纤细的腿型，体现文主气质
    var legGeo = new THREE.CylinderGeometry(0.10, 0.12, legLen, 8);
    var bootGeo = new THREE.BoxGeometry(0.18, 0.12, 0.30);
    var bootMat = createMat(0xf0e6d0, 0.1, 0.6); // 白色云履

    var legL = pivot(); legL.position.set(-0.16, hipY, 0);
    addMesh(legL, legGeo, robeWhite, 0, -legLen / 2, 0);
    addMesh(legL, bootGeo, bootMat, 0, -legLen - 0.04, 0.01);
    // 袍摆遮膝
    addMesh(legL, new THREE.CylinderGeometry(0.13, 0.16, 0.35, 8), robeGold, 0, -legLen * 0.2, 0);

    var legR = pivot(); legR.position.set(0.16, hipY, 0);
    addMesh(legR, legGeo, robeWhite, 0, -legLen / 2, 0);
    addMesh(legR, bootGeo, bootMat, 0, -legLen - 0.04, 0.01);
    addMesh(legR, new THREE.CylinderGeometry(0.13, 0.16, 0.35, 8), robeGold, 0, -legLen * 0.2, 0);
    g.add(legL, legR);

    /* ========== 2. 躯干：修长+层叠袍服 ========== */
    // 关键区别：不用球体也不用粗圆柱，用纤细修长的Cylinder
    var torsoGeo = new THREE.CylinderGeometry(0.24, 0.20, torsoH, 8);
    var torso = addMesh(g, torsoGeo, robeWhite, 0, hipY + torsoH / 2, 0);

    // 外袍马甲（金色，敞开式，露出白袍）
    addMesh(g, new THREE.CylinderGeometry(0.26, 0.22, torsoH * 0.7, 8, 1, true, -Math.PI * 0.35, Math.PI * 0.7), robeGold, 0, hipY + torsoH * 0.55, 0.01);

    // 银质护胸（小巧精致，非武将重甲）
    addMesh(g, new THREE.CylinderGeometry(0.14, 0.16, 0.15, 8), armorSilver, 0, hipY + torsoH * 0.65, 0.12);
    // 玉佩腰带扣（核心标识：君子如玉）
    addMesh(g, new THREE.TorusGeometry(0.22, 0.025, 8, 16), robeGold, 0, hipY + 0.12, 0, Math.PI / 2);
    addMesh(g, new THREE.CylinderGeometry(0.05, 0.05, 0.02, 12), jadeMat, 0, hipY + 0.12, 0.22, Math.PI / 2);
    // 垂挂玉珮
    addMesh(g, new THREE.BoxGeometry(0.04, 0.12, 0.015), jadeMat, -0.12, hipY - 0.02, 0.18);
    addMesh(g, new THREE.BoxGeometry(0.04, 0.12, 0.015), jadeMat, 0.12, hipY - 0.02, 0.18);

    /* ========== 3. 头部：面如冠玉+帝王冠冕 ========== */
    var headGrp = pivot();
    headGrp.position.set(0, hipY + torsoH + 0.20, 0);

    // 脸型：椭圆温润
    addMesh(headGrp, new THREE.SphereGeometry(0.20, 12, 10), skinMat, 0, 0, 0, 0,0,0, 0.95, 1.08, 0.98);

    // ★ 两耳垂肩（夸张化处理，象征福相）
    addMesh(headGrp, new THREE.SphereGeometry(0.045, 6, 6), skinMat, -0.20, -0.06, 0, 0,0,0, 0.7, 1.6, 0.6);
    addMesh(headGrp, new THREE.SphereGeometry(0.045, 6, 6), skinMat, 0.20, -0.06, 0, 0,0,0, 0.7, 1.6, 0.6);

    // 温和眉眼（不同于关的凤眼、飞的环眼）
    addMesh(headGrp, new THREE.BoxGeometry(0.07, 0.018, 0.02), hairMat, -0.08, 0.06, 0.16, 0,0,0.05); // 平眉
    addMesh(headGrp, new THREE.BoxGeometry(0.07, 0.018, 0.02), hairMat, 0.08, 0.06, 0.16, 0,0,-0.05);
    addMesh(headGrp, new THREE.SphereGeometry(0.025, 6, 6), eyeMat, -0.08, 0.02, 0.17); // 柔和眼神
    addMesh(headGrp, new THREE.SphereGeometry(0.025, 6, 6), eyeMat, 0.08, 0.02, 0.17);
    addMesh(headGrp, new THREE.BoxGeometry(0.035, 0.012, 0.015), createMat(0xcc8888), 0, -0.06, 0.18); // 淡唇

    // 短须（修剪整齐，文人/君主风范，非武将长髯）
    addMesh(headGrp, new THREE.ConeGeometry(0.06, 0.18, 6), hairMat, 0, -0.18, 0.1, 0.15);
    addMesh(headGrp, new THREE.ConeGeometry(0.03, 0.12, 5), hairMat, -0.06, -0.14, 0.08, 0.1, 0, 0.15);
    addMesh(headGrp, new THREE.ConeGeometry(0.03, 0.12, 5), hairMat, 0.06, -0.14, 0.08, 0.1, 0, -0.15);

    // ★ 帝王冠冕（旒冕）—— 最高辨识度
    // 冠基
    addMesh(headGrp, new THREE.CylinderGeometry(0.18, 0.20, 0.12, 10), crownMat, 0, 0.18, -0.02);
    // 冠顶平板（綖板）
    addMesh(headGrp, new THREE.BoxGeometry(0.32, 0.02, 0.22), crownMat, 0, 0.25, 0);
    // 前后珠旒（各5串，简化为代表性几串）
    for (var i = -2; i <= 2; i++) {
      // 前旒
      addMesh(headGrp, new THREE.CylinderGeometry(0.006, 0.006, 0.18, 4), pearlMat, i * 0.055, 0.15, 0.11);
      addMesh(headGrp, new THREE.SphereGeometry(0.012, 5, 5), pearlMat, i * 0.055, 0.06, 0.11);
      // 后旒
      addMesh(headGrp, new THREE.CylinderGeometry(0.006, 0.006, 0.18, 4), pearlMat, i * 0.055, 0.15, -0.11);
      addMesh(headGrp, new THREE.SphereGeometry(0.012, 5, 5), pearlMat, i * 0.055, 0.06, -0.11);
    }

    g.add(headGrp);

    /* ========== 4. 手臂：双手过膝 ========== */
    var armGeo = new THREE.CylinderGeometry(0.065, 0.08, 0.7, 8); // 比关张更长更细
    var shoulderY = hipY + torsoH - 0.06;

    var armL = pivot(); armL.position.set(-0.28, shoulderY, 0);
    // 银质小肩甲（礼甲，非战甲）
    addMesh(armL, new THREE.SphereGeometry(0.09, 8, 8), armorSilver, 0, 0, 0, 0,0,0, 1, 0.7, 0.9);
    addMesh(armL, armGeo, robeWhite, 0, -0.38, 0);
    // ★ 手部位置更低，模拟"双手过膝"
    addMesh(armL, new THREE.SphereGeometry(0.04, 6, 6), skinMat, 0, -0.76, 0); // 手

    var armR = pivot(); armR.position.set(0.28, shoulderY, 0);
    addMesh(armR, new THREE.SphereGeometry(0.09, 8, 8), armorSilver, 0, 0, 0, 0,0,0, 1, 0.7, 0.9);
    addMesh(armR, armGeo, robeWhite, 0, -0.38, 0);
    addMesh(armR, new THREE.SphereGeometry(0.04, 6, 6), skinMat, 0, -0.76, 0);
    g.add(armL, armR);

    /* ========== 5. 雌雄双股剑 (核心武器·对称美学) ========== */
    // ★ 左手雄剑（略长略宽）
    var swordL = pivot();
    addMesh(swordL, new THREE.CylinderGeometry(0.012, 0.015, 0.55, 6), swordSteel, 0, 0.28, 0); // 剑身
    addMesh(swordL, new THREE.BoxGeometry(0.06, 0.015, 0.02), armorSilver, 0, 0.0, 0); // 护手
    addMesh(swordL, new THREE.CylinderGeometry(0.015, 0.012, 0.12, 6), robeGold, 0, -0.07, 0); // 剑柄
    addMesh(swordL, new THREE.SphereGeometry(0.02, 6, 6), jadeMat, 0, -0.14, 0); // 玉首
    addMesh(swordL, new THREE.ConeGeometry(0.015, 0.1, 5), tasselGold, 0, -0.2, 0, Math.PI); // 金穗
    swordL.position.set(0, -0.76, 0.08);
    swordL.rotation.x = 0.15;
    swordL.rotation.z = 0.1;
    armL.add(swordL);

    // ★ 右手雌剑（略短略窄）
    var swordR = pivot();
    addMesh(swordR, new THREE.CylinderGeometry(0.010, 0.013, 0.48, 6), swordSteel, 0, 0.24, 0);
    addMesh(swordR, new THREE.BoxGeometry(0.05, 0.015, 0.02), armorSilver, 0, 0.0, 0);
    addMesh(swordR, new THREE.CylinderGeometry(0.013, 0.010, 0.11, 6), robeGold, 0, -0.065, 0);
    addMesh(swordR, new THREE.SphereGeometry(0.018, 6, 6), jadeMat, 0, -0.13, 0);
    addMesh(swordR, new THREE.ConeGeometry(0.013, 0.09, 5), tasselGold, 0, -0.18, 0, Math.PI);
    swordR.position.set(0, -0.76, 0.08);
    swordR.rotation.x = 0.15;
    swordR.rotation.z = -0.1;
    armR.add(swordR);

    /* ========== 6. 披风 & 气场 ========== */
    // 白色长披风，边缘金纹（通过双层叠加模拟）
    var capeOuter = addMesh(g, new THREE.PlaneGeometry(0.8, 1.15), robeGold, 0, hipY + torsoH * 0.65, -0.22, 0.2);
    var capeInner = addMesh(g, new THREE.PlaneGeometry(0.72, 1.1), robeWhite, 0, hipY + torsoH * 0.65, -0.21, 0.2);
    g.userData.cape = capeOuter;
    g.userData.capeInner = capeInner;

    // 脚下气场：金+白，神圣仁德之光
    var auraGold = new THREE.MeshBasicMaterial({ color: 0xffd700, transparent: true, opacity: 0.45, side: THREE.DoubleSide });
    var auraWhite = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25, side: THREE.DoubleSide });
    addMesh(g, new THREE.RingGeometry(0.48, 0.58, 32), auraGold, 0, 0.02, 0, -Math.PI / 2);
    addMesh(g, new THREE.RingGeometry(0.64, 0.68, 32), auraWhite, 0, 0.02, 0, -Math.PI / 2);
    // 额外：中心柔光点（仁德核心的象征）
    addMesh(g, new THREE.CircleGeometry(0.2, 24), new THREE.MeshBasicMaterial({ color: 0xfff8dc, transparent: true, opacity: 0.2, side: THREE.DoubleSide }), 0, 0.025, 0, -Math.PI / 2);

    /* ========== 数据绑定 ========== */
    g.userData.anim = { legL, legR, armL, armR, body: torso, head: headGrp };
    g.userData.scaleF = scaleF;
    g.userData.isHero = true;

    return g;
  }
});