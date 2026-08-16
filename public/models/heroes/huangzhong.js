/**
 * 英雄素材：黄忠（老当益壮）
 * 设计语言：黄甲、白须老将、背负长弓、右手持大刀、宝刀未老的沉稳威势
 */
window.SG = window.SG || {};
SG.HERO_MODELS = SG.HERO_MODELS || { _list: [], _map: {}, register: function (d) { this._map[d.id] = d; this._list.push(d); } };

SG.HERO_MODELS.register({
  id: 'huangzhong',
  name: '黄忠·老当益壮',
  category: '英雄',
  description: '南阳黄忠，汉升也。老当益壮，百步穿杨，箭法无双。须发皆白，豪气不减，宝刀未老，实属蜀汉柱石。',
  use: '蜀汉五虎上将 · 弓刀并重（长弓+大刀）',

  stats: { iq: 72, force: 94, charm: 82, hp: 1120, mp: 240, magicDef: 24, physDef: 40 },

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
    var skinYellow  = createMat(0xd8b890, 0.05, 0.5);           // 历经风霜的肤色
    var hairWhite   = createMat(0xe8e8ec, 0.0, 0.8);            // 雪白须发
    var robeYellow  = createMat(0xc8a030, 0.0, 0.6);            // 金黄战袍
    var robeDark    = createMat(0x8a6a1a, 0.0, 0.7);            // 深黄内衬
    var armorGold   = createMat(0xd4a020, 0.9, 0.15);           // 黄铜/金甲
    var goldBright  = createMat(0xffd700, 0.95, 0.1);           // 高亮金饰
    var leatherMat  = createMat(0x5a3a1a, 0.15, 0.7);           // 弓身木/皮革
    var bladeMat    = createMat(0xcfd4da, 0.9, 0.15);           // 刀刃
    var eyeMat      = createMat(0x1a1a20, 0.0, 0.3);            // 深邃眼眸
    var bootMat     = createMat(0x4a2a0a, 0.2, 0.7);            // 深棕战靴

    var g = new THREE.Group();
    var scaleF = 2.2;
    var hipY = 1.0;
    var torsoH = 0.92;
    var legLen = 1.0;

    /* ========== 1. 下肢：沉稳扎实 ========== */
    var legGeo = new THREE.CylinderGeometry(0.13, 0.15, legLen, 8);
    var bootGeo = new THREE.BoxGeometry(0.21, 0.15, 0.33);

    var legL = pivot(); legL.position.set(-0.19, hipY, 0);
    addMesh(legL, legGeo, robeYellow, 0, -legLen / 2, 0);
    addMesh(legL, bootGeo, bootMat, 0, -legLen - 0.05, 0.01);
    addMesh(legL, new THREE.CylinderGeometry(0.155, 0.165, 0.30, 8), armorGold, 0, -legLen * 0.28, 0.02);
    addMesh(legL, new THREE.BoxGeometry(0.018, 0.28, 0.018), goldBright, 0, -legLen * 0.28, 0.17);

    var legR = pivot(); legR.position.set(0.19, hipY, 0);
    addMesh(legR, legGeo, robeYellow, 0, -legLen / 2, 0);
    addMesh(legR, bootGeo, bootMat, 0, -legLen - 0.05, 0.01);
    addMesh(legR, new THREE.CylinderGeometry(0.155, 0.165, 0.30, 8), armorGold, 0, -legLen * 0.28, 0.02);
    addMesh(legR, new THREE.BoxGeometry(0.018, 0.28, 0.018), goldBright, 0, -legLen * 0.28, 0.17);
    g.add(legL, legR);

    /* ========== 2. 躯干：敦实厚重+金黄胸甲 ========== */
    var torsoGeo = new THREE.CylinderGeometry(0.30, 0.23, torsoH, 8);
    var torso = addMesh(g, torsoGeo, robeYellow, 0, hipY + torsoH / 2, 0);

    addMesh(g, new THREE.CylinderGeometry(0.32, 0.25, torsoH * 0.72, 8, 1, true, -Math.PI * 0.28, Math.PI * 0.56), robeDark, 0, hipY + torsoH * 0.55, 0.01);

    addMesh(g, new THREE.CylinderGeometry(0.21, 0.23, 0.21, 8), armorGold, 0, hipY + torsoH * 0.64, 0.11);
    addMesh(g, new THREE.CylinderGeometry(0.07, 0.07, 0.02, 12), goldBright, 0, hipY + torsoH * 0.64, 0.22, Math.PI / 2); // 护心镜
    addMesh(g, new THREE.TorusGeometry(0.24, 0.026, 8, 16), goldBright, 0, hipY + 0.12, 0, Math.PI / 2);
    addMesh(g, new THREE.BoxGeometry(0.05, 0.36, 0.02), robeDark, -0.14, hipY - 0.15, 0.2);
    addMesh(g, new THREE.BoxGeometry(0.05, 0.36, 0.02), robeDark, 0.14, hipY - 0.15, 0.2);

    /* ========== 3. 头部：白须老将+黄盔 ========== */
    var headGrp = pivot();
    headGrp.position.set(0, hipY + torsoH + 0.20, 0);

    addMesh(headGrp, new THREE.SphereGeometry(0.20, 12, 10), skinYellow, 0, 0, 0, 0,0,0, 0.98, 1.02, 0.98);

    addMesh(headGrp, new THREE.BoxGeometry(0.065, 0.016, 0.018), hairWhite, -0.075, 0.065, 0.16, 0,0,0.08);
    addMesh(headGrp, new THREE.BoxGeometry(0.065, 0.016, 0.018), hairWhite, 0.075, 0.065, 0.16, 0,0,-0.08);
    addMesh(headGrp, new THREE.SphereGeometry(0.024, 6, 6), eyeMat, -0.075, 0.028, 0.17);
    addMesh(headGrp, new THREE.SphereGeometry(0.024, 6, 6), eyeMat, 0.075, 0.028, 0.17);
    addMesh(headGrp, new THREE.BoxGeometry(0.03, 0.01, 0.014), createMat(0xb09070), 0, -0.052, 0.175);

    // ★ 白须（长髯垂胸，老当益壮）
    addMesh(headGrp, new THREE.ConeGeometry(0.055, 0.42, 6), hairWhite, 0, -0.28, 0.1, 0.08);
    addMesh(headGrp, new THREE.ConeGeometry(0.04, 0.34, 6), hairWhite, -0.06, -0.24, 0.08, 0.06, 0, 0.12);
    addMesh(headGrp, new THREE.ConeGeometry(0.04, 0.34, 6), hairWhite, 0.06, -0.24, 0.08, 0.06, 0, -0.12);
    addMesh(headGrp, new THREE.BoxGeometry(0.10, 0.025, 0.025), hairWhite, 0, -0.08, 0.16); // 上唇白须
    addMesh(headGrp, new THREE.ConeGeometry(0.033, 0.14, 5), hairWhite, -0.14, -0.06, 0.08, 0.08, 0, 0.25);
    addMesh(headGrp, new THREE.ConeGeometry(0.033, 0.14, 5), hairWhite, 0.14, -0.06, 0.08, 0.08, 0, -0.25);

    // ★ 黄盔（高盔+金箍+盔顶缨）
    addMesh(headGrp, new THREE.CylinderGeometry(0.19, 0.21, 0.14, 10), armorGold, 0, 0.18, -0.02);
    addMesh(headGrp, new THREE.TorusGeometry(0.20, 0.024, 8, 14), goldBright, 0, 0.18, 0, Math.PI / 2);
    addMesh(headGrp, new THREE.ConeGeometry(0.03, 0.13, 6), goldBright, 0, 0.30, -0.02);

    g.add(headGrp);

    /* ========== 4. 手臂：左持弓右握刀 ========== */
    var armGeo = new THREE.CylinderGeometry(0.085, 0.105, 0.68, 8);
    var shoulderY = hipY + torsoH - 0.06;

    var armL = pivot(); armL.position.set(-0.33, shoulderY, 0);
    addMesh(armL, new THREE.SphereGeometry(0.115, 8, 8), armorGold, 0, 0, 0, 0,0,0, 1, 0.75, 0.9);
    addMesh(armL, new THREE.TorusGeometry(0.085, 0.013, 6, 10), goldBright, 0, -0.01, 0, Math.PI / 2);
    addMesh(armL, armGeo, robeYellow, 0, -0.38, 0);
    addMesh(armL, new THREE.SphereGeometry(0.04, 6, 6), skinYellow, 0, -0.76, 0);

    var armR = pivot(); armR.position.set(0.33, shoulderY, 0);
    addMesh(armR, new THREE.SphereGeometry(0.115, 8, 8), armorGold, 0, 0, 0, 0,0,0, 1, 0.75, 0.9);
    addMesh(armR, new THREE.TorusGeometry(0.085, 0.013, 6, 10), goldBright, 0, -0.01, 0, Math.PI / 2);
    addMesh(armR, armGeo, robeYellow, 0, -0.38, 0);
    addMesh(armR, new THREE.CylinderGeometry(0.026, 0.032, 0.09, 6), skinYellow, 0, -0.76, 0.02, 0.3); // 虚握拳

    // ★ 长弓（绑定到左手，横持胸前）
    var bowGrp = pivot();
    var bowGeo = new THREE.TorusGeometry(0.34, 0.02, 8, 24, Math.PI); // 半圆弓身
    addMesh(bowGrp, bowGeo, leatherMat, 0, 0, 0, 0, 0, 0);
    addMesh(bowGrp, new THREE.CylinderGeometry(0.006, 0.006, 0.68, 4), createMat(0xeeeeee, 0.6, 0.3), 0, 0, 0.02); // 弓弦
    bowGrp.position.set(0, -0.76, 0.05);
    bowGrp.rotation.z = 0.9;
    bowGrp.rotation.y = 0.3;
    armL.add(bowGrp);

    // ★ 大刀（绑定到右手，斜持身侧）
    var knifeGrp = pivot();
    var shaftMat = createMat(0x6a4a1a, 0.4, 0.6);
    addMesh(knifeGrp, new THREE.CylinderGeometry(0.022, 0.022, 1.7, 8), shaftMat, 0, -0.5, 0); // 刀柄
    addMesh(knifeGrp, new THREE.BoxGeometry(0.05, 0.13, 0.02), createMat(0x8a6a1a, 0.4, 0.6), 0, 0.42, 0, 0, 0, 0.3); // 刀柄护手
    // 刀身（宽刃）
    addMesh(knifeGrp, new THREE.BoxGeometry(0.06, 0.85, 0.02), bladeMat, 0, 0.62, 0);
    addMesh(knifeGrp, new THREE.BoxGeometry(0.05, 0.12, 0.02), bladeMat, 0, 1.05, 0, 0, 0, 0.3); // 刀尖
    addMesh(knifeGrp, new THREE.ConeGeometry(0.03, 0.10, 6), createMat(0xd40000, 0.3, 0.5), 0, 0.18, 0); // 刀缨红球
    knifeGrp.position.set(0, -0.76, 0.06);
    knifeGrp.rotation.z = -0.15;
    knifeGrp.rotation.x = 0.1;
    armR.add(knifeGrp);

    // 姿态：左臂横弓，右臂垂刀
    armL.rotation.x = -0.2;
    armL.rotation.z = 0.2;
    armR.rotation.x = -0.1;
    armR.rotation.z = -0.15;
    g.add(armL, armR);

    /* ========== 5. 披风 & 气场（金黄沉稳） ========== */
    var capeOuter = addMesh(g, new THREE.PlaneGeometry(0.88, 1.22), robeYellow, 0, hipY + torsoH * 0.65, -0.24, 0.20);
    var capeInner = addMesh(g, new THREE.PlaneGeometry(0.80, 1.16), robeDark, 0, hipY + torsoH * 0.65, -0.23, 0.20);
    g.userData.cape = capeOuter;
    g.userData.capeInner = capeInner;

    var auraGold  = new THREE.MeshBasicMaterial({ color: 0xffcc44, transparent: true, opacity: 0.4, side: THREE.DoubleSide });
    var auraAmber = new THREE.MeshBasicMaterial({ color: 0xffaa22, transparent: true, opacity: 0.25, side: THREE.DoubleSide });
    addMesh(g, new THREE.RingGeometry(0.52, 0.64, 32), auraGold, 0, 0.02, 0, -Math.PI / 2);
    addMesh(g, new THREE.RingGeometry(0.70, 0.76, 32), auraAmber, 0, 0.02, 0, -Math.PI / 2);

    /* ========== 数据绑定 ========== */
    g.userData.anim = { legL, legR, armL, armR, body: torso, head: headGrp };
    g.userData.scaleF = scaleF;
    g.userData.isHero = true;

    return g;
  }
});