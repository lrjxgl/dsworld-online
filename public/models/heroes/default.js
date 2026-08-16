/**
 * 英雄素材：无名小将（默认角色 · 素甲将军）
 * 设计语言：灰金中性色、将帅冠服、无武器、负手而立、沉稳霸气
 * 作为游戏默认英雄，具备将军气场但无阵营/专属标识，与名将共用骨骼动画接口
 */
window.SG = window.SG || {};
SG.HERO_MODELS = SG.HERO_MODELS || { _list: [], _map: {}, register: function (d) { this._map[d.id] = d; this._list.push(d); } };

SG.HERO_MODELS.register({
  id: 'default_general',
  name: '无名小将',
  category: '默认',
  description: '乱世中的无名将领。素甲金纹，负手而立，气度沉稳。未择主君，待时而动。',
  use: '游戏默认英雄 · 未选择角色时的占位模型（将军级）',

  stats: { iq: 60, force: 65, charm: 50, hp: 900, mp: 200, magicDef: 20, physDef: 25 },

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

    /* ---------- 材质定义 (PBR·中性将帅色) ---------- */
    var skinMat     = createMat(0xdcc0a0, 0.05, 0.55);          // 健康肤色（不偏白/红/黑）
    var hairMat     = createMat(0x1a1612, 0.0, 0.9);            // 深棕黑发
    var robeGray    = createMat(0x5a5550, 0.0, 0.7);            // 深灰战袍（比小兵更深沉）
    var robeLight   = createMat(0x7a7570, 0.0, 0.65);           // 浅灰内衬/纹饰
    var armorSteel  = createMat(0x8a8580, 0.7, 0.3);            // 精钢甲（比小兵亮，比名将暗）
    var goldNeutral = createMat(0xb0a080, 0.8, 0.25);           // 中性暗金（非亮金/暗金，无阵营倾向）
    var bootMat     = createMat(0x3a3228, 0.2, 0.7);            // 深褐战靴
    var eyeMat      = createMat(0x1a1208, 0.0, 0.35);           // 沉稳深色眼眸
    var capeGray    = createMat(0x4a4540, 0.0, 0.75);           // 深灰披风外层
    var capeLight   = createMat(0x6a6560, 0.0, 0.7);            // 浅灰披风内衬

    var g = new THREE.Group();
    var scaleF = 2.2;       // ★ 与五大名将完全一致
    var hipY = 1.0;         // ★ 髋部高度一致
    var torsoH = 0.9;       // ★ 取曹操/关羽中间值，显挺拔
    var legLen = 1.0;       // ★ 腿长一致

    /* ========== 1. 下肢：稳健将帅腿型 ========== */
    var legGeo = new THREE.CylinderGeometry(0.12, 0.14, legLen, 8); // 比小兵略粗
    var bootGeo = new THREE.BoxGeometry(0.20, 0.14, 0.32);

    var legL = pivot(); legL.position.set(-0.18, hipY, 0);
    addMesh(legL, legGeo, robeGray, 0, -legLen / 2, 0);
    addMesh(legL, bootGeo, bootMat, 0, -legLen - 0.05, 0.01);
    // 钢质护胫（简洁无纹）
    addMesh(legL, new THREE.CylinderGeometry(0.145, 0.155, 0.28, 8), armorSteel, 0, -legLen * 0.28, 0.02);

    var legR = pivot(); legR.position.set(0.18, hipY, 0);
    addMesh(legR, legGeo, robeGray, 0, -legLen / 2, 0);
    addMesh(legR, bootGeo, bootMat, 0, -legLen - 0.05, 0.01);
    addMesh(legR, new THREE.CylinderGeometry(0.145, 0.155, 0.28, 8), armorSteel, 0, -legLen * 0.28, 0.02);
    g.add(legL, legR);

    /* ========== 2. 躯干：挺拔将帅身形 ========== */
    // 轻微倒三角（比小兵宽肩，比关羽收敛）
    var torsoGeo = new THREE.CylinderGeometry(0.27, 0.22, torsoH, 8);
    var torso = addMesh(g, torsoGeo, robeGray, 0, hipY + torsoH / 2, 0);

    // 浅灰对襟外罩（将帅礼服感，无阵营色）
    addMesh(g, new THREE.CylinderGeometry(0.29, 0.24, torsoH * 0.7, 8, 1, true, -Math.PI * 0.3, Math.PI * 0.6), robeLight, 0, hipY + torsoH * 0.55, 0.01);

    // 精钢胸甲（简洁有力，无兽面/龙纹）
    addMesh(g, new THREE.CylinderGeometry(0.19, 0.21, 0.18, 8), armorSteel, 0, hipY + torsoH * 0.63, 0.1);
    // 中性金腰带扣（圆形，无兽首/玉佩）
    addMesh(g, new THREE.TorusGeometry(0.23, 0.028, 8, 16), goldNeutral, 0, hipY + 0.12, 0, Math.PI / 2);
    addMesh(g, new THREE.CylinderGeometry(0.04, 0.04, 0.02, 10), goldNeutral, 0, hipY + 0.12, 0.23, Math.PI / 2);

    /* ========== 3. 头部：沉稳将帅面容+武冠 ========== */
    var headGrp = pivot();
    headGrp.position.set(0, hipY + torsoH + 0.20, 0);

    // 脸型：方正饱满（将帅之相，不瘦削不圆润）
    addMesh(headGrp, new THREE.SphereGeometry(0.20, 12, 10), skinMat, 0, 0, 0, 0,0,0, 0.98, 1.02, 0.98);

    // 沉稳眉眼（平直微垂，无表情倾向但有威压）
    addMesh(headGrp, new THREE.BoxGeometry(0.07, 0.018, 0.02), hairMat, -0.075, 0.065, 0.16, 0,0,0.03); // 微垂平眉
    addMesh(headGrp, new THREE.BoxGeometry(0.07, 0.018, 0.02), hairMat, 0.075, 0.065, 0.16, 0,0,-0.03);
    addMesh(headGrp, new THREE.SphereGeometry(0.024, 6, 6), eyeMat, -0.075, 0.025, 0.17);
    addMesh(headGrp, new THREE.SphereGeometry(0.024, 6, 6), eyeMat, 0.075, 0.025, 0.17);
    addMesh(headGrp, new THREE.BoxGeometry(0.032, 0.012, 0.015), createMat(0xb89080), 0, -0.055, 0.175); // 唇

    // ★ 短须（整齐修剪，将帅成熟感，非文人/非猛将）
    addMesh(headGrp, new THREE.ConeGeometry(0.05, 0.1, 6), hairMat, 0, -0.14, 0.08, 0.08);
    addMesh(headGrp, new THREE.BoxGeometry(0.06, 0.018, 0.02), hairMat, 0, -0.08, 0.15); // 上唇须

    // ★ 将帅武冠（中性样式，非旒冕/进贤冠/铁盔）
    // 冠基
    addMesh(headGrp, new THREE.CylinderGeometry(0.18, 0.20, 0.12, 10), armorSteel, 0, 0.17, -0.02);
    // 冠顶横梁（横向，稳定感）
    addMesh(headGrp, new THREE.BoxGeometry(0.22, 0.03, 0.04), goldNeutral, 0, 0.24, -0.02);
    // 冠侧护耳（简化几何）
    addMesh(headGrp, new THREE.BoxGeometry(0.04, 0.08, 0.03), armorSteel, -0.18, 0.16, 0);
    addMesh(headGrp, new THREE.BoxGeometry(0.04, 0.08, 0.03), armorSteel, 0.18, 0.16, 0);
    // 冠顶圆钮（无珠/无翎，极简）
    addMesh(headGrp, new THREE.SphereGeometry(0.025, 6, 6), goldNeutral, 0, 0.27, -0.02);

    g.add(headGrp);

    /* ========== 4. 手臂：负手而立（将帅从容姿态） ========== */
    var armGeo = new THREE.CylinderGeometry(0.075, 0.09, 0.68, 8); // 比小兵略粗长
    var shoulderY = hipY + torsoH - 0.06;

    var armL = pivot(); armL.position.set(-0.30, shoulderY, 0);
    // 钢质肩甲+金边（将帅等级标识）
    addMesh(armL, new THREE.SphereGeometry(0.105, 8, 8), armorSteel, 0, 0, 0, 0,0,0, 1, 0.75, 0.9);
    addMesh(armL, new THREE.TorusGeometry(0.085, 0.015, 6, 10), goldNeutral, 0, -0.01, 0, Math.PI / 2);
    addMesh(armL, armGeo, robeGray, 0, -0.38, 0);
    addMesh(armL, new THREE.SphereGeometry(0.04, 6, 6), skinMat, 0, -0.76, 0);

    var armR = pivot(); armR.position.set(0.30, shoulderY, 0);
    addMesh(armR, new THREE.SphereGeometry(0.105, 8, 8), armorSteel, 0, 0, 0, 0,0,0, 1, 0.75, 0.9);
    addMesh(armR, new THREE.TorusGeometry(0.085, 0.015, 6, 10), goldNeutral, 0, -0.01, 0, Math.PI / 2);
    addMesh(armR, armGeo, robeGray, 0, -0.38, 0);
    addMesh(armR, new THREE.SphereGeometry(0.04, 6, 6), skinMat, 0, -0.76, 0);

    // ★ 负手姿态：双臂向后交叉于腰后
    armL.rotation.x = -0.35;
    armL.rotation.z = 0.18;
    armR.rotation.x = -0.35;
    armR.rotation.z = -0.18;
    g.add(armL, armR);

    /* ========== 5. 无武器（双手空置，强调"未择主/待命"状态） ========== */
    // 不绑定任何武器节点，手部完全空置
    // 负手姿态本身即传达"运筹帷幄"的将帅气场，无需武器加持

    /* ========== 6. 披风 & 气场（将帅级配置） ========== */
    // 深灰披风+浅灰内衬（双层，与名将同级但无色相）
    var capeOuter = addMesh(g, new THREE.PlaneGeometry(0.82, 1.18), capeGray, 0, hipY + torsoH * 0.65, -0.23, 0.22);
    var capeInner = addMesh(g, new THREE.PlaneGeometry(0.74, 1.12), capeLight, 0, hipY + torsoH * 0.65, -0.22, 0.22);
    g.userData.cape = capeOuter;
    g.userData.capeInner = capeInner;

    // ★ 脚下气场：中性金+灰，双层环（存在感低于名将但高于小兵）
    var auraGold = new THREE.MeshBasicMaterial({ color: 0xb0a080, transparent: true, opacity: 0.35, side: THREE.DoubleSide });
    var auraGray = new THREE.MeshBasicMaterial({ color: 0x7a7570, transparent: true, opacity: 0.2, side: THREE.DoubleSide });
    addMesh(g, new THREE.RingGeometry(0.48, 0.58, 32), auraGold, 0, 0.02, 0, -Math.PI / 2);
    addMesh(g, new THREE.RingGeometry(0.64, 0.68, 32), auraGray, 0, 0.02, 0, -Math.PI / 2);
    // 无第三层特效（区别于名将的三层光环）

    /* ========== 数据绑定（★ 与名将完全兼容） ========== */
    g.userData.anim = { legL, legR, armL, armR, body: torso, head: headGrp };
    g.userData.scaleF = scaleF;
    g.userData.isHero = true;

    return g;
  }
});