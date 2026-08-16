/**
 * 英雄素材：张飞（猛将 · 无矛暴烈版）
 * 设计语言：玄铁黑+暗金、桶形扩张体型、张臂握拳、炸须环眼、暗红气场
 * 去除丈八蛇矛后通过极端体型/暴烈姿态/压迫气场补偿威压
 */
window.SG = window.SG || {};
SG.HERO_MODELS = SG.HERO_MODELS || { _list: [], _map: {}, register: function (d) { this._map[d.id] = d; this._list.push(d); } };

SG.HERO_MODELS.register({
  id: 'zhangfei_v3_noweapon',
  name: '张飞·猛将',
  category: '英雄',
  description: '燕人张翼德。豹头环眼，燕颔虎须，声若巨雷。虽未持矛，煞气冲天。',
  use: '蜀汉五虎上将 · 无武器形态（强化体型与暴烈气场）',

  stats: { iq: 45, force: 96, charm: 60, hp: 1300, mp: 150, magicDef: 15, physDef: 45 },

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
    var skinBronze  = createMat(0x8b6f47, 0.05, 0.6, 0x1a0a00);  // 古铜肤色（自发光显血气）
    var hairBlack   = createMat(0x050505, 0.0, 0.95);            // 漆黑炸须
    var robeBlack   = createMat(0x1a1a1a, 0.0, 0.8);             // 玄铁黑战袍
    var robeDark    = createMat(0x2a2018, 0.0, 0.85);            // 深褐内衬
    var armorDark   = createMat(0x3a3530, 0.6, 0.4);             // 暗铁甲（低反光，粗粝感）
    var goldDark    = createMat(0x8a7040, 0.7, 0.35);            // 暗金饰件（旧而不亮）
    var eyeWhite    = createMat(0xeeeeee, 0.0, 0.4);             // 眼白（环眼特征）
    var eyePupil    = createMat(0x0a0500, 0.0, 0.3);             // 瞳孔
    var bootMat     = createMat(0x1a1510, 0.2, 0.8);             // 黑褐战靴

    var g = new THREE.Group();
    var scaleF = 2.2;
    var hipY = 1.0;
    var torsoH = 0.92;      // ★ 比关羽略短但更宽
    var legLen = 1.0;

    /* ========== 1. 下肢：墩柱般粗壮 ========== */
    var legGeo = new THREE.CylinderGeometry(0.16, 0.18, legLen, 8); // ★ 全角色最粗
    var bootGeo = new THREE.BoxGeometry(0.24, 0.16, 0.36);         // ★ 全角色最大

    var legL = pivot(); legL.position.set(-0.22, hipY, 0);          // ★ 站距最宽
    legL.rotation.z = 0.06; // ★ 外八字站姿（不稳定感/攻击预备）
    addMesh(legL, legGeo, robeBlack, 0, -legLen / 2, 0);
    addMesh(legL, bootGeo, bootMat, 0, -legLen - 0.06, 0.01);
    // 暗铁护胫（厚重无纹）
    addMesh(legL, new THREE.CylinderGeometry(0.185, 0.195, 0.32, 8), armorDark, 0, -legLen * 0.28, 0.02);

    var legR = pivot(); legR.position.set(0.22, hipY, 0);
    legR.rotation.z = -0.06; // ★ 外八字
    addMesh(legR, legGeo, robeBlack, 0, -legLen / 2, 0);
    addMesh(legR, bootGeo, bootMat, 0, -legLen - 0.06, 0.01);
    addMesh(legR, new THREE.CylinderGeometry(0.185, 0.195, 0.32, 8), armorDark, 0, -legLen * 0.28, 0.02);
    g.add(legL, legR);

    /* ========== 2. 躯干：桶形扩张+野兽胸甲 ========== */
    // ★ 桶形体态：肩腰差极小，整体呈圆柱膨胀感
    var torsoGeo = new THREE.CylinderGeometry(0.34, 0.30, torsoH, 8); // 肩0.34/腰0.30(关羽0.32/0.23)
    var torso = addMesh(g, torsoGeo, robeBlack, 0, hipY + torsoH / 2, 0);

    // 深褐对襟外罩（紧绷感，模拟肌肉撑裂衣物）
    addMesh(g, new THREE.CylinderGeometry(0.36, 0.32, torsoH * 0.72, 8, 1, true, -Math.PI * 0.28, Math.PI * 0.56), robeDark, 0, hipY + torsoH * 0.55, 0.01);

    // ★ 暗铁胸甲（加厚+横向扩张，模拟胸腔膨胀）
    addMesh(g, new THREE.CylinderGeometry(0.26, 0.28, 0.24, 8), armorDark, 0, hipY + torsoH * 0.63, 0.14);
    // 兽面腰带扣（饕餮张口造型，几何简化）
    addMesh(g, new THREE.TorusGeometry(0.28, 0.035, 8, 16), goldDark, 0, hipY + 0.12, 0, Math.PI / 2);
    addMesh(g, new THREE.DodecahedronGeometry(0.08), goldDark, 0, hipY + 0.12, 0.28); // 兽首
    // 两侧垂带（加宽，增加下半身横向体积）
    addMesh(g, new THREE.BoxGeometry(0.08, 0.38, 0.025), robeDark, -0.18, hipY - 0.16, 0.22);
    addMesh(g, new THREE.BoxGeometry(0.08, 0.38, 0.025), robeDark, 0.18, hipY - 0.16, 0.22);

    /* ========== 3. 头部：豹头环眼+炸须（体积最大化） ========== */
    var headGrp = pivot();
    headGrp.position.set(0, hipY + torsoH + 0.22, 0);

    // 脸型：圆方饱满（豹头，横向撑开）
    addMesh(headGrp, new THREE.SphereGeometry(0.22, 12, 10), skinBronze, 0, 0, 0, 0,0,0, 1.05, 1.0, 1.05); // ★ 横向拉宽

    // ★ 环眼圆睁（全角色最大眼部，暴烈核心）
    addMesh(headGrp, new THREE.BoxGeometry(0.08, 0.02, 0.022), hairBlack, -0.09, 0.07, 0.18, 0,0,0.2); // 倒八字怒眉
    addMesh(headGrp, new THREE.BoxGeometry(0.08, 0.02, 0.022), hairBlack, 0.09, 0.07, 0.18, 0,0,-0.2);
    addMesh(headGrp, new THREE.SphereGeometry(0.032, 8, 6), eyeWhite, -0.09, 0.03, 0.19); // 大眼白
    addMesh(headGrp, new THREE.SphereGeometry(0.032, 8, 6), eyeWhite, 0.09, 0.03, 0.19);
    addMesh(headGrp, new THREE.SphereGeometry(0.018, 6, 6), eyePupil, -0.09, 0.03, 0.215); // 小瞳孔（更显凶狠）
    addMesh(headGrp, new THREE.SphereGeometry(0.018, 6, 6), eyePupil, 0.09, 0.03, 0.215);

    addMesh(headGrp, new THREE.BoxGeometry(0.04, 0.015, 0.018), createMat(0x6a4a3a), 0, -0.055, 0.19); // 厚唇

    // ★ 炸须（全角色最大胡须体积，放射状爆炸感）
    // 下巴主须（蓬松球体+锥体组合）
    addMesh(headGrp, new THREE.SphereGeometry(0.08, 8, 6), hairBlack, 0, -0.12, 0.1); // 须根球
    addMesh(headGrp, new THREE.ConeGeometry(0.07, 0.35, 6), hairBlack, 0, -0.28, 0.08, 0.1); // 主须
    // 左右炸须（向外侧放射）
    addMesh(headGrp, new THREE.ConeGeometry(0.05, 0.28, 5), hairBlack, -0.1, -0.18, 0.06, 0.15, 0, 0.4);
    addMesh(headGrp, new THREE.ConeGeometry(0.05, 0.28, 5), hairBlack, 0.1, -0.18, 0.06, 0.15, 0, -0.4);
    // 上唇须（横张）
    addMesh(headGrp, new THREE.BoxGeometry(0.14, 0.03, 0.03), hairBlack, 0, -0.08, 0.17);
    // 两鬓连腮炸须（增加面部横向宽度）
    addMesh(headGrp, new THREE.ConeGeometry(0.04, 0.18, 5), hairBlack, -0.16, -0.04, 0.08, 0.1, 0, 0.5);
    addMesh(headGrp, new THREE.ConeGeometry(0.04, 0.18, 5), hairBlack, 0.16, -0.04, 0.08, 0.1, 0, -0.5);

    // ★ 黑铁盔（厚重无缨，纯防御感）
    addMesh(headGrp, new THREE.CylinderGeometry(0.22, 0.24, 0.15, 10), armorDark, 0, 0.18, -0.02);
    addMesh(headGrp, new THREE.TorusGeometry(0.23, 0.028, 8, 14), goldDark, 0, 0.18, 0, Math.PI / 2); // 暗金箍
    // 盔顶无缨（区别于关羽的金缨，显粗犷）
    addMesh(headGrp, new THREE.SphereGeometry(0.035, 6, 6), armorDark, 0, 0.27, -0.02); // 圆钮

    g.add(headGrp);

    /* ========== 4. 手臂：张臂握拳（暴烈张力姿态） ========== */
    var armGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.72, 8); // ★ 全角色最粗手臂
    var shoulderY = hipY + torsoH - 0.06;

    var armL = pivot(); armL.position.set(-0.38, shoulderY, 0); // ★ 肩宽极致外移
    // 暗铁肩甲（扁平宽大，横向扩张）
    addMesh(armL, new THREE.SphereGeometry(0.14, 8, 8), armorDark, 0, 0, 0, 0,0,0, 1.1, 0.7, 1.0);
    addMesh(armL, new THREE.TorusGeometry(0.1, 0.018, 6, 10), goldDark, 0, -0.01, 0, Math.PI / 2);
    addMesh(armL, armGeo, robeBlack, 0, -0.40, 0);
    // ★ 握拳（巨大拳头，替代矛头的视觉重量）
    addMesh(armL, new THREE.BoxGeometry(0.09, 0.08, 0.09), skinBronze, 0, -0.80, 0);
    addMesh(armL, new THREE.BoxGeometry(0.095, 0.025, 0.095), skinBronze, 0, -0.77, 0); // 指节

    var armR = pivot(); armR.position.set(0.38, shoulderY, 0);
    addMesh(armR, new THREE.SphereGeometry(0.14, 8, 8), armorDark, 0, 0, 0, 0,0,0, 1.1, 0.7, 1.0);
    addMesh(armR, new THREE.TorusGeometry(0.1, 0.018, 6, 10), goldDark, 0, -0.01, 0, Math.PI / 2);
    addMesh(armR, armGeo, robeBlack, 0, -0.40, 0);
    addMesh(armR, new THREE.BoxGeometry(0.09, 0.08, 0.09), skinBronze, 0, -0.80, 0);
    addMesh(armR, new THREE.BoxGeometry(0.095, 0.025, 0.095), skinBronze, 0, -0.77, 0);

    // ★ 张臂姿态：双臂向两侧张开+微前倾（咆哮/威慑/拥抱战场）
    armL.rotation.z = 0.65;   // ★ 大幅外展
    armL.rotation.x = -0.25;  // 微前倾
    armR.rotation.z = -0.65;
    armR.rotation.x = -0.25;
    g.add(armL, armR);

    /* ========== 5. 无武器（以肉体为兵器） ========== */
    // 不绑定任何武器节点
    // 张臂握拳的姿态构成"人体即凶器"的视觉隐喻

    /* ========== 6. 披风 & 气场（暴烈压迫感） ========== */
    // 玄铁黑披风+深褐内衬（加大尺寸，边缘破碎感模拟）
    var capeOuter = addMesh(g, new THREE.PlaneGeometry(0.95, 1.30), robeBlack, 0, hipY + torsoH * 0.65, -0.26, 0.25);
    var capeInner = addMesh(g, new THREE.PlaneGeometry(0.87, 1.25), robeDark, 0, hipY + torsoH * 0.65, -0.25, 0.25);
    g.userData.cape = capeOuter;
    g.userData.capeInner = capeInner;

    // ★ 脚下气场：暗红+棕黑双层（压迫性/煞气）
    var auraRed = new THREE.MeshBasicMaterial({ color: 0x8b2020, transparent: true, opacity: 0.45, side: THREE.DoubleSide });
    var auraDark = new THREE.MeshBasicMaterial({ color: 0x3a2018, transparent: true, opacity: 0.3, side: THREE.DoubleSide });
    addMesh(g, new THREE.RingGeometry(0.58, 0.72, 32), auraRed, 0, 0.02, 0, -Math.PI / 2);   // ★ 暗红内环
    addMesh(g, new THREE.RingGeometry(0.78, 0.85, 32), auraDark, 0, 0.02, 0, -Math.PI / 2);  // ★ 棕黑外环
    // 无第三层/无中心光（区别于关羽的神性，强调纯粹的暴力压迫）

    /* ========== 数据绑定 ========== */
    g.userData.anim = { legL, legR, armL, armR, body: torso, head: headGrp };
    g.userData.scaleF = scaleF;
    g.userData.isHero = true;

    return g;
  }
});