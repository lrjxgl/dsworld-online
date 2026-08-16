/**
 * 英雄素材：关羽（武圣 · 无刀神威版）
 * 设计语言：鹦哥绿+亮金、倒三角魁梧、抱臂握拳、三缕美髯、神圣光环
 * 去除青龙刀后通过体型/姿态/气场补偿威压，避免视觉缩小
 */
window.SG = window.SG || {};
SG.HERO_MODELS = SG.HERO_MODELS || { _list: [], _map: {}, register: function (d) { this._map[d.id] = d; this._list.push(d); } };

SG.HERO_MODELS.register({
  id: 'guanyu_v3_noweapon',
  name: '关羽·武圣',
  category: '英雄',
  description: '汉寿亭侯，武圣关公。面如重枣，目若丹凤，三缕美髯飘洒胸前。虽未持刀，神威自生。',
  use: '蜀汉五虎上将之首 · 无武器形态（强化体型与气场）',

  stats: { iq: 80, force: 98, charm: 90, hp: 1200, mp: 280, magicDef: 28, physDef: 42 },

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
    var skinRed     = createMat(0xb85450, 0.05, 0.5, 0x220808);  // ★ 重枣赤面（自发光增强血色）
    var hairBlack   = createMat(0x0a0a0a, 0.0, 0.9);             // 乌黑须发
    var robeGreen   = createMat(0x2a6b3a, 0.0, 0.6);             // 鹦哥绿战袍
    var robeDark    = createMat(0x1a4a28, 0.0, 0.7);             // 深绿内衬
    var armorGold   = createMat(0xd4af37, 0.9, 0.15);            // 亮金甲（武圣专属）
    var goldBright  = createMat(0xffd700, 0.95, 0.1);            // 高亮金饰件
    var eyeMat      = createMat(0x1a0800, 0.0, 0.3);             // 丹凤眼深邃色
    var bootMat     = createMat(0x1a2a1a, 0.2, 0.7);             // 墨绿战靴

    var g = new THREE.Group();
    var scaleF = 2.2;
    var hipY = 1.0;
    var torsoH = 0.95;      // ★ 比原版+0.05，拉长躯干显魁梧
    var legLen = 1.0;

    /* ========== 1. 下肢：柱石般稳固 ========== */
    var legGeo = new THREE.CylinderGeometry(0.14, 0.16, legLen, 8); // ★ 加粗
    var bootGeo = new THREE.BoxGeometry(0.22, 0.15, 0.34);         // ★ 加大

    var legL = pivot(); legL.position.set(-0.20, hipY, 0);          // ★ 站距加宽
    addMesh(legL, legGeo, robeGreen, 0, -legLen / 2, 0);
    addMesh(legL, bootGeo, bootMat, 0, -legLen - 0.05, 0.01);
    // 金质护胫（龙纹简化为纵向凸棱）
    addMesh(legL, new THREE.CylinderGeometry(0.165, 0.175, 0.30, 8), armorGold, 0, -legLen * 0.28, 0.02);
    addMesh(legL, new THREE.BoxGeometry(0.02, 0.28, 0.02), goldBright, 0, -legLen * 0.28, 0.18); // 纵棱

    var legR = pivot(); legR.position.set(0.20, hipY, 0);
    addMesh(legR, legGeo, robeGreen, 0, -legLen / 2, 0);
    addMesh(legR, bootGeo, bootMat, 0, -legLen - 0.05, 0.01);
    addMesh(legR, new THREE.CylinderGeometry(0.165, 0.175, 0.30, 8), armorGold, 0, -legLen * 0.28, 0.02);
    addMesh(legR, new THREE.BoxGeometry(0.02, 0.28, 0.02), goldBright, 0, -legLen * 0.28, 0.18);
    g.add(legL, legR);

    /* ========== 2. 躯干：极致倒三角+神性胸甲 ========== */
    // ★ 肩宽大幅增加，腰收更明显，强化"山岳"体量
    var torsoGeo = new THREE.CylinderGeometry(0.32, 0.23, torsoH, 8); // 肩宽0.32(原0.28)
    var torso = addMesh(g, torsoGeo, robeGreen, 0, hipY + torsoH / 2, 0);

    // 深绿对襟外罩（覆盖更大面积）
    addMesh(g, new THREE.CylinderGeometry(0.34, 0.25, torsoH * 0.75, 8, 1, true, -Math.PI * 0.3, Math.PI * 0.6), robeDark, 0, hipY + torsoH * 0.55, 0.01);

    // ★ 亮金胸甲（加厚+加宽，成为视觉重心替代青龙刀）
    addMesh(g, new THREE.CylinderGeometry(0.22, 0.24, 0.22, 8), armorGold, 0, hipY + torsoH * 0.65, 0.12);
    // 护心镜（圆形高光，模拟神性反光）
    addMesh(g, new THREE.CylinderGeometry(0.08, 0.08, 0.02, 12), goldBright, 0, hipY + torsoH * 0.65, 0.24, Math.PI / 2);
    // 兽面腰带扣（饕餮纹简化为几何组合）
    addMesh(g, new THREE.TorusGeometry(0.25, 0.03, 8, 16), goldBright, 0, hipY + 0.12, 0, Math.PI / 2);
    addMesh(g, new THREE.DodecahedronGeometry(0.06), goldBright, 0, hipY + 0.12, 0.25);
    // 两侧垂带（增加下半身体积感）
    addMesh(g, new THREE.BoxGeometry(0.06, 0.35, 0.02), robeDark, -0.15, hipY - 0.15, 0.2);
    addMesh(g, new THREE.BoxGeometry(0.06, 0.35, 0.02), robeDark, 0.15, hipY - 0.15, 0.2);

    /* ========== 3. 头部：赤面丹凤+三缕美髯（体积强化） ========== */
    var headGrp = pivot();
    headGrp.position.set(0, hipY + torsoH + 0.22, 0); // ★ 头部位置微抬

    // 脸型：方正饱满（国字脸，神性庄严）
    addMesh(headGrp, new THREE.SphereGeometry(0.21, 12, 10), skinRed, 0, 0, 0, 0,0,0, 1.0, 1.05, 1.0);

    // ★ 丹凤眼（细长上挑，眯眼显威）
    addMesh(headGrp, new THREE.BoxGeometry(0.07, 0.014, 0.02), hairBlack, -0.08, 0.065, 0.17, 0,0,0.15); // 斜眉
    addMesh(headGrp, new THREE.BoxGeometry(0.07, 0.014, 0.02), hairBlack, 0.08, 0.065, 0.17, 0,0,-0.15);
    addMesh(headGrp, new THREE.BoxGeometry(0.055, 0.012, 0.018), eyeMat, -0.08, 0.03, 0.185, 0,0,0.08); // 眯眼
    addMesh(headGrp, new THREE.BoxGeometry(0.055, 0.012, 0.018), eyeMat, 0.08, 0.03, 0.185, 0,0,-0.08);

    addMesh(headGrp, new THREE.BoxGeometry(0.035, 0.012, 0.015), createMat(0x8a4040), 0, -0.055, 0.18); // 唇

    // ★ 三缕美髯（体积大幅增加，成为无刀时的视觉锚点）
    // 中缕（最长最厚）
    addMesh(headGrp, new THREE.ConeGeometry(0.06, 0.45, 6), hairBlack, 0, -0.28, 0.1, 0.08);
    // 左缕
    addMesh(headGrp, new THREE.ConeGeometry(0.045, 0.38, 6), hairBlack, -0.06, -0.24, 0.08, 0.06, 0, 0.12);
    // 右缕
    addMesh(headGrp, new THREE.ConeGeometry(0.045, 0.38, 6), hairBlack, 0.06, -0.24, 0.08, 0.06, 0, -0.12);
    // 上唇须（连接三缕）
    addMesh(headGrp, new THREE.BoxGeometry(0.1, 0.025, 0.025), hairBlack, 0, -0.08, 0.16);
    // 两鬓连腮须（增加面部宽度）
    addMesh(headGrp, new THREE.ConeGeometry(0.035, 0.15, 5), hairBlack, -0.14, -0.06, 0.08, 0.08, 0, 0.25);
    addMesh(headGrp, new THREE.ConeGeometry(0.035, 0.15, 5), hairBlack, 0.14, -0.06, 0.08, 0.08, 0, -0.25);

    // ★ 绿盔金箍（加厚加高，提升头部视觉权重）
    addMesh(headGrp, new THREE.CylinderGeometry(0.20, 0.22, 0.14, 10), robeGreen, 0, 0.18, -0.02);
    addMesh(headGrp, new THREE.TorusGeometry(0.21, 0.025, 8, 14), goldBright, 0, 0.18, 0, Math.PI / 2); // 金箍
    // 盔顶竖缨（简化为金色锥体）
    addMesh(headGrp, new THREE.ConeGeometry(0.03, 0.12, 6), goldBright, 0, 0.30, -0.02);

    g.add(headGrp);

    /* ========== 4. 手臂：抱臂握拳（无刀时的力量姿态） ========== */
    var armGeo = new THREE.CylinderGeometry(0.09, 0.11, 0.70, 8); // ★ 加粗加长
    var shoulderY = hipY + torsoH - 0.06;

    var armL = pivot(); armL.position.set(-0.34, shoulderY, 0); // ★ 肩宽外移
    // 亮金肩甲（球形加大+龙纹凸棱）
    addMesh(armL, new THREE.SphereGeometry(0.13, 8, 8), armorGold, 0, 0, 0, 0,0,0, 1, 0.8, 0.95);
    addMesh(armL, new THREE.BoxGeometry(0.02, 0.12, 0.02), goldBright, 0, 0, 0.12); // 纵棱
    addMesh(armL, armGeo, robeGreen, 0, -0.38, 0);
    // ★ 握拳（替代持刀的手部视觉重量）
    addMesh(armL, new THREE.BoxGeometry(0.07, 0.06, 0.07), skinRed, 0, -0.76, 0); // 拳头
    addMesh(armL, new THREE.BoxGeometry(0.075, 0.02, 0.075), skinRed, 0, -0.73, 0); // 指节凸起

    var armR = pivot(); armR.position.set(0.34, shoulderY, 0);
    addMesh(armR, new THREE.SphereGeometry(0.13, 8, 8), armorGold, 0, 0, 0, 0,0,0, 1, 0.8, 0.95);
    addMesh(armR, new THREE.BoxGeometry(0.02, 0.12, 0.02), goldBright, 0, 0, 0.12);
    addMesh(armR, armGeo, robeGreen, 0, -0.38, 0);
    addMesh(armR, new THREE.BoxGeometry(0.07, 0.06, 0.07), skinRed, 0, -0.76, 0);
    addMesh(armR, new THREE.BoxGeometry(0.075, 0.02, 0.075), skinRed, 0, -0.73, 0);

    // ★ 抱臂姿态：双臂交叉于胸前（力量感+防御感+神性庄严）
    armL.rotation.x = -0.6;
    armL.rotation.z = 0.4;
    armL.rotation.y = 0.2;
    armR.rotation.x = -0.6;
    armR.rotation.z = -0.4;
    armR.rotation.y = -0.2;
    g.add(armL, armR);

    /* ========== 5. 无武器（双手空置，以体态代刀威） ========== */
    // 不绑定任何武器节点
    // 抱臂握拳的姿态本身即构成"人即兵器"的视觉隐喻

    /* ========== 6. 披风 & 气场（神性强化） ========== */
    // 鹦哥绿披风+深绿内衬（加大尺寸）
    var capeOuter = addMesh(g, new THREE.PlaneGeometry(0.90, 1.25), robeGreen, 0, hipY + torsoH * 0.65, -0.25, 0.22);
    var capeInner = addMesh(g, new THREE.PlaneGeometry(0.82, 1.20), robeDark, 0, hipY + torsoH * 0.65, -0.24, 0.22);
    g.userData.cape = capeOuter;
    g.userData.capeInner = capeInner;

    // ★ 脚下气场：三层金白光环（扩大范围，补偿无刀的视觉损失）
    var auraGold = new THREE.MeshBasicMaterial({ color: 0xffd700, transparent: true, opacity: 0.5, side: THREE.DoubleSide });
    var auraWhite = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, side: THREE.DoubleSide });
    var auraSoft = new THREE.MeshBasicMaterial({ color: 0xffffee, transparent: true, opacity: 0.15, side: THREE.DoubleSide });
    addMesh(g, new THREE.RingGeometry(0.55, 0.68, 32), auraGold, 0, 0.02, 0, -Math.PI / 2);   // ★ 内环扩大
    addMesh(g, new THREE.RingGeometry(0.74, 0.80, 32), auraWhite, 0, 0.02, 0, -Math.PI / 2);  // ★ 中环扩大
    addMesh(g, new THREE.RingGeometry(0.86, 0.92, 32), auraSoft, 0, 0.02, 0, -Math.PI / 2);   // ★ 外环新增
    // 中心柔光点（神性焦点）
    addMesh(g, new THREE.CircleGeometry(0.25, 24), new THREE.MeshBasicMaterial({ color: 0xfffff0, transparent: true, opacity: 0.2, side: THREE.DoubleSide }), 0, 0.025, 0, -Math.PI / 2);

    /* ========== 数据绑定 ========== */
    g.userData.anim = { legL, legR, armL, armR, body: torso, head: headGrp };
    g.userData.scaleF = scaleF;
    g.userData.isHero = true;

    return g;
  }
});