/**
 * 英雄素材：周瑜（美周郎 · 江东都督）
 * 设计语言：白衣锦袍、风流儒雅、羽扇纶巾、佩剑、顾曲周郎之风
 * 儒将风骨，谈笑间樯橹灰飞烟灭
 */
window.SG = window.SG || {};
SG.HERO_MODELS = SG.HERO_MODELS || { _list: [], _map: {}, register: function (d) { this._map[d.id] = d; this._list.push(d); } };

SG.HERO_MODELS.register({
  id: 'zhouyu',
  name: '周瑜·美周郎',
  category: '英雄',
  description: '江东美周郎。羽扇纶巾，谈笑间强虏灰飞烟灭。风流儒雅，多谋善断，文武双全。',
  use: '东吴大都督 · 谋士/统帅型英雄',

  stats: { iq: 92, force: 68, charm: 88, hp: 950, mp: 400, magicDef: 35, physDef: 30 },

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
    var skinFair   = createMat(0xecd8c0, 0.05, 0.45);           // 白皙过人（美周郎）
    var hairBlack  = createMat(0x0a0a0a, 0.0, 0.85);            // 乌黑
    var robeWhite  = createMat(0xf4f0ea, 0.0, 0.55);            // 月白锦袍
    var robeInner  = createMat(0xc8dce8, 0.0, 0.6);             // 淡蓝内衬（儒雅）
    var goldAccent = createMat(0xdaa520, 0.9, 0.2);             // 金饰（锦袍纹）
    var swordGold  = createMat(0xd4af37, 0.9, 0.2);             // 佩剑金鞘
    var swordSteel = createMat(0xd8dce0, 0.95, 0.1);            // 剑寒光
    var eyeMat     = createMat(0x1a2030, 0.0, 0.3);             // 睿智深眸
    var bootMat    = createMat(0x2a2a30, 0.3, 0.6);             // 战靴
    var fanWhite   = createMat(0xf8f4ee, 0.0, 0.6);             // 羽扇白羽
    var fanFeather = createMat(0xe8e0d0, 0.0, 0.6);             // 羽扇

    var g = new THREE.Group();
    var scaleF = 2.2;
    var hipY = 1.0;
    var torsoH = 0.9;
    var legLen = 1.0;

    /* ========== 1. 下肢：修长飘逸 ========== */
    var legGeo = new THREE.CylinderGeometry(0.11, 0.13, legLen, 8);
    var bootGeo = new THREE.BoxGeometry(0.20, 0.14, 0.32);

    var legL = pivot(); legL.position.set(-0.17, hipY, 0);
    addMesh(legL, legGeo, robeInner, 0, -legLen / 2, 0);
    addMesh(legL, bootGeo, bootMat, 0, -legLen - 0.05, 0.01);
    addMesh(legL, new THREE.CylinderGeometry(0.14, 0.17, 0.32, 8), robeWhite, 0, -legLen * 0.22, 0);

    var legR = pivot(); legR.position.set(0.17, hipY, 0);
    addMesh(legR, legGeo, robeInner, 0, -legLen / 2, 0);
    addMesh(legR, bootGeo, bootMat, 0, -legLen - 0.05, 0.01);
    addMesh(legR, new THREE.CylinderGeometry(0.14, 0.17, 0.32, 8), robeWhite, 0, -legLen * 0.22, 0);
    g.add(legL, legR);

    /* ========== 2. 躯干：白衣锦袍 ========== */
    var torsoGeo = new THREE.CylinderGeometry(0.25, 0.20, torsoH, 8);
    var torso = addMesh(g, torsoGeo, robeInner, 0, hipY + torsoH / 2, 0);

    // 月白锦袍（修身，儒雅）
    addMesh(g, new THREE.CylinderGeometry(0.27, 0.22, torsoH * 0.78, 8, 1, true, -Math.PI * 0.3, Math.PI * 0.6), robeWhite, 0, hipY + torsoH * 0.55, 0.01);

    // 金边腰束（文人束带）
    addMesh(g, new THREE.TorusGeometry(0.22, 0.02, 8, 16), goldAccent, 0, hipY + 0.12, 0, Math.PI / 2);
    addMesh(g, new THREE.CylinderGeometry(0.03, 0.03, 0.015, 10), goldAccent, 0, hipY + 0.12, 0.22, Math.PI / 2);

    // 两侧垂带（淡青）
    addMesh(g, new THREE.BoxGeometry(0.05, 0.34, 0.02), robeInner, -0.13, hipY - 0.15, 0.2);
    addMesh(g, new THREE.BoxGeometry(0.05, 0.34, 0.02), robeInner, 0.13, hipY - 0.15, 0.2);

    /* ========== 3. 头部：俊美儒雅+纶巾 ========== */
    var headGrp = pivot();
    headGrp.position.set(0, hipY + torsoH + 0.20, 0);

    // 脸型：俊秀柔中带刚
    addMesh(headGrp, new THREE.SphereGeometry(0.19, 12, 10), skinFair, 0, 0, 0, 0,0,0, 0.92, 1.05, 0.95);

    // 眉目清秀（英气内敛）
    addMesh(headGrp, new THREE.BoxGeometry(0.06, 0.014, 0.018), hairBlack, -0.075, 0.065, 0.16, 0,0,0.05);
    addMesh(headGrp, new THREE.BoxGeometry(0.06, 0.014, 0.018), hairBlack, 0.075, 0.065, 0.16, 0,0,-0.05);
    addMesh(headGrp, new THREE.SphereGeometry(0.022, 6, 6), eyeMat, -0.075, 0.028, 0.17);
    addMesh(headGrp, new THREE.SphereGeometry(0.022, 6, 6), eyeMat, 0.075, 0.028, 0.17);
    addMesh(headGrp, new THREE.BoxGeometry(0.03, 0.01, 0.014), createMat(0xc88a80), 0, -0.052, 0.175); // 薄唇

    // 无胡须（年轻俊美）
    // 束发髻
    addMesh(headGrp, new THREE.CylinderGeometry(0.06, 0.08, 0.14, 8), hairBlack, 0, 0.18, -0.04);
    addMesh(headGrp, new THREE.SphereGeometry(0.065, 8, 6), hairBlack, 0, 0.26, -0.04);

    // ★ 纶巾（白布头巾，儒将标志）
    addMesh(headGrp, new THREE.TorusGeometry(0.17, 0.03, 8, 16), robeWhite, 0, 0.16, -0.02, Math.PI / 2);
    addMesh(headGrp, new THREE.CylinderGeometry(0.16, 0.18, 0.08, 10), robeWhite, 0, 0.16, -0.02);
    // 巾角后垂
    addMesh(headGrp, new THREE.ConeGeometry(0.03, 0.18, 6), robeWhite, 0, 0.14, -0.18, 0.3);

    g.add(headGrp);

    /* ========== 4. 手臂：持扇姿态 ========== */
    var armGeo = new THREE.CylinderGeometry(0.07, 0.085, 0.65, 8);
    var shoulderY = hipY + torsoH - 0.06;

    var armL = pivot(); armL.position.set(-0.30, shoulderY, 0);
    addMesh(armL, new THREE.SphereGeometry(0.095, 8, 8), robeWhite, 0, 0, 0, 0,0,0, 1, 0.75, 0.9);
    addMesh(armL, armGeo, robeWhite, 0, -0.36, 0);
    addMesh(armL, new THREE.SphereGeometry(0.036, 6, 6), skinFair, 0, -0.72, 0);

    var armR = pivot(); armR.position.set(0.30, shoulderY, 0);
    addMesh(armR, new THREE.SphereGeometry(0.095, 8, 8), robeWhite, 0, 0, 0, 0,0,0, 1, 0.75, 0.9);
    addMesh(armR, armGeo, robeWhite, 0, -0.36, 0);
    addMesh(armR, new THREE.SphereGeometry(0.036, 6, 6), skinFair, 0, -0.72, 0);

    // 右手持扇前举，左手负后
    armL.rotation.x = -0.35;
    armL.rotation.z = 0.18;
    armR.rotation.x = -0.45;
    armR.rotation.z = -0.12;
    g.add(armL, armR);

    /* ========== 5. 羽扇 + 佩剑 ========== */
    // ★ 羽扇（核心·右手）
    var feathered = pivot();
    // 扇柄
    addMesh(feathered, new THREE.CylinderGeometry(0.012, 0.012, 0.22, 6), hairBlack, 0, 0, 0);
    // 白羽（扇形排列）
    for (var i = -4; i <= 4; i++) {
      addMesh(feathered, new THREE.ConeGeometry(0.035, 0.30, 6), fanFeather, i * 0.045, 0.20, 0, 0, 0, i * 0.12);
    }
    // 扇面底托
    addMesh(feathered, new THREE.BoxGeometry(0.40, 0.03, 0.02), fanWhite, 0, 0.06, 0);
    addMesh(feathered, new THREE.BoxGeometry(0.40, 0.03, 0.02), fanWhite, 0, 0.34, 0);

    feathered.position.set(0, -0.72, 0.22);
    feathered.rotation.x = -0.3;
    armR.add(feathered);

    // ★ 佩剑（左手腰间）
    var peiJian = pivot();
    addMesh(peiJian, new THREE.BoxGeometry(0.03, 0.5, 0.012), swordSteel, 0, 0.25, 0);
    addMesh(peiJian, new THREE.BoxGeometry(0.07, 0.02, 0.03), swordGold, 0, 0.0, 0);
    addMesh(peiJian, new THREE.CylinderGeometry(0.014, 0.012, 0.12, 6), swordGold, 0, -0.07, 0);
    // 剑鞘（金鞘）
    addMesh(peiJian, new THREE.BoxGeometry(0.04, 0.5, 0.016), swordGold, 0, 0.25, 0);

    peiJian.position.set(-0.12, -0.62, 0.12);
    peiJian.rotation.z = -0.15;
    armL.add(peiJian);

    /* ========== 6. 披风 & 气场（儒雅清辉） ========== */
    var capeOuter = addMesh(g, new THREE.PlaneGeometry(0.80, 1.16), robeWhite, 0, hipY + torsoH * 0.65, -0.23, 0.20);
    var capeInner = addMesh(g, new THREE.PlaneGeometry(0.74, 1.10), robeInner, 0, hipY + torsoH * 0.65, -0.22, 0.20);
    g.userData.cape = capeOuter;
    g.userData.capeInner = capeInner;

    // 脚下气场：白+淡蓝（清雅睿智）
    var auraWhite = new THREE.MeshBasicMaterial({ color: 0xeef2f8, transparent: true, opacity: 0.4, side: THREE.DoubleSide });
    var auraBlue = new THREE.MeshBasicMaterial({ color: 0x7aa8c8, transparent: true, opacity: 0.25, side: THREE.DoubleSide });
    addMesh(g, new THREE.RingGeometry(0.52, 0.64, 32), auraWhite, 0, 0.02, 0, -Math.PI / 2);
    addMesh(g, new THREE.RingGeometry(0.70, 0.76, 32), auraBlue, 0, 0.02, 0, -Math.PI / 2);

    /* ========== 数据绑定 ========== */
    g.userData.anim = { legL, legR, armL, armR, body: torso, head: headGrp };
    g.userData.scaleF = scaleF;
    g.userData.isHero = true;

    return g;
  }
});