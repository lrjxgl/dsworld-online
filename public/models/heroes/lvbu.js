/**
 * 英雄素材：吕布（飞将 · 无戟魔神版）
 * 设计语言：暗紫+赤金、倒三角魁梧+修长四肢、双臂垂握/微张、束发金冠、暗焰气场
 * 去除方天画戟后通过"孤高暴君"的魔神气度补偿威压，兼具神性威压与人性傲慢
 */
window.SG = window.SG || {};
SG.HERO_MODELS = SG.HERO_MODELS || { _list: [], _map: {}, register: function (d) { this._map[d.id] = d; this._list.push(d); } };

SG.HERO_MODELS.register({
  id: 'lvbu_v3_noweapon',
  name: '吕布·飞将',
  category: '英雄',
  description: '温侯吕奉先。紫金甲胄，猿臂蜂腰，目含睥睨。虽未持戟，魔威自生。',
  use: '群雄最强武将 · 无武器形态（魔神气度+孤高暴君）',

  stats: { iq: 40, force: 100, charm: 45, hp: 1400, mp: 120, magicDef: 12, physDef: 48 },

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
    var skinPale    = createMat(0xdcc8b0, 0.05, 0.45, 0x1a0808); // 苍白肤色（非健康色，显病态强）
    var hairBlack   = createMat(0x080808, 0.0, 0.9);             // 漆黑束发
    var robePurple  = createMat(0x3a2040, 0.0, 0.65);            // 暗紫战袍（帝王/魔神色）
    var robeDark    = createMat(0x2a1530, 0.0, 0.75);            // 深紫内衬
    var armorGold   = createMat(0xc8a030, 0.88, 0.18);           // 赤金甲（比关羽暗，比张飞亮）
    var goldBright  = createMat(0xe8c840, 0.95, 0.1);            // 高亮金饰件
    var eyeMat      = createMat(0x2a1020, 0.0, 0.25, 0x1a0010); // 暗红眼眸（自发光显魔性）
    var bootMat     = createMat(0x201520, 0.3, 0.7);             // 暗紫黑战靴

    var g = new THREE.Group();
    var scaleF = 2.2;
    var hipY = 1.0;
    var torsoH = 0.96;      // ★ 全角色最高躯干（修长+魁梧并存）
    var legLen = 1.02;      // ★ 全角色最长腿（猿臂蜂腰比例）

    /* ========== 1. 下肢：修长而充满爆发力 ========== */
    var legGeo = new THREE.CylinderGeometry(0.13, 0.15, legLen, 8); // 比赵云粗，比张飞细
    var bootGeo = new THREE.BoxGeometry(0.21, 0.15, 0.33);

    var legL = pivot(); legL.position.set(-0.19, hipY, 0);
    addMesh(legL, legGeo, robePurple, 0, -legLen / 2, 0);
    addMesh(legL, bootGeo, bootMat, 0, -legLen - 0.05, 0.01);
    // 赤金护胫（纵向凸棱+横向箍，华丽而锋利）
    addMesh(legL, new THREE.CylinderGeometry(0.155, 0.165, 0.30, 8), armorGold, 0, -legLen * 0.28, 0.02);
    addMesh(legL, new THREE.BoxGeometry(0.018, 0.28, 0.018), goldBright, 0, -legLen * 0.28, 0.17); // 纵棱
    addMesh(legL, new THREE.TorusGeometry(0.16, 0.012, 6, 10), goldBright, 0, -legLen * 0.28, 0, Math.PI / 2); // 横箍

    var legR = pivot(); legR.position.set(0.19, hipY, 0);
    addMesh(legR, legGeo, robePurple, 0, -legLen / 2, 0);
    addMesh(legR, bootGeo, bootMat, 0, -legLen - 0.05, 0.01);
    addMesh(legR, new THREE.CylinderGeometry(0.155, 0.165, 0.30, 8), armorGold, 0, -legLen * 0.28, 0.02);
    addMesh(legR, new THREE.BoxGeometry(0.018, 0.28, 0.018), goldBright, 0, -legLen * 0.28, 0.17);
    addMesh(legR, new THREE.TorusGeometry(0.16, 0.012, 6, 10), goldBright, 0, -legLen * 0.28, 0, Math.PI / 2);
    g.add(legL, legR);

    /* ========== 2. 躯干：极致倒三角+魔神胸甲 ========== */
    // ★ 肩宽全角色第二（仅次于张飞），腰收全角色最细，蜂腰感极致
    var torsoGeo = new THREE.CylinderGeometry(0.33, 0.21, torsoH, 8); // 肩0.33/腰0.21
    var torso = addMesh(g, torsoGeo, robePurple, 0, hipY + torsoH / 2, 0);

    // 深紫对襟外罩（窄边勾勒身形，显修长）
    addMesh(g, new THREE.CylinderGeometry(0.35, 0.23, torsoH * 0.72, 8, 1, true, -Math.PI * 0.28, Math.PI * 0.56), robeDark, 0, hipY + torsoH * 0.55, 0.01);

    // ★ 赤金胸甲（加厚+尖锐线条，魔神铠甲感）
    addMesh(g, new THREE.CylinderGeometry(0.23, 0.25, 0.22, 8), armorGold, 0, hipY + torsoH * 0.65, 0.13);
    // 胸甲V形分割线（尖锐向下，攻击性线条）
    addMesh(g, new THREE.BoxGeometry(0.015, 0.20, 0.015), goldBright, 0, hipY + torsoH * 0.65, 0.25, 0, 0, 0); // 中线
    addMesh(g, new THREE.BoxGeometry(0.12, 0.015, 0.015), goldBright, 0, hipY + torsoH * 0.72, 0.24, 0, 0, 0.4); // 左斜线
    addMesh(g, new THREE.BoxGeometry(0.12, 0.015, 0.015), goldBright, 0, hipY + torsoH * 0.72, 0.24, 0, 0, -0.4); // 右斜线
    // 兽面腰带扣（饕餮张口，几何简化，比张飞更精致）
    addMesh(g, new THREE.TorusGeometry(0.24, 0.03, 8, 16), goldBright, 0, hipY + 0.12, 0, Math.PI / 2);
    addMesh(g, new THREE.DodecahedronGeometry(0.07), goldBright, 0, hipY + 0.12, 0.24);
    // 两侧垂带（窄长+金边，增加纵向华丽感）
    addMesh(g, new THREE.BoxGeometry(0.055, 0.38, 0.02), robeDark, -0.15, hipY - 0.16, 0.21);
    addMesh(g, new THREE.BoxGeometry(0.055, 0.38, 0.02), robeDark, 0.15, hipY - 0.16, 0.21);
    addMesh(g, new THREE.BoxGeometry(0.015, 0.38, 0.022), goldBright, -0.15, hipY - 0.16, 0.22); // 金边
    addMesh(g, new THREE.BoxGeometry(0.015, 0.38, 0.022), goldBright, 0.15, hipY - 0.16, 0.22);

    /* ========== 3. 头部：俊美而危险+束发金冠 ========== */
    var headGrp = pivot();
    headGrp.position.set(0, hipY + torsoH + 0.22, 0);

    // 脸型：椭圆偏长（俊美但下颌尖锐，显刻薄/傲慢）
    addMesh(headGrp, new THREE.SphereGeometry(0.20, 12, 10), skinPale, 0, 0, 0, 0,0,0, 0.94, 1.04, 0.94);

    // ★ 剑眉斜飞+暗红眼眸（俊美中透出魔性）
    addMesh(headGrp, new THREE.BoxGeometry(0.07, 0.016, 0.018), hairBlack, -0.08, 0.068, 0.165, 0,0,0.18); // 斜飞剑眉
    addMesh(headGrp, new THREE.BoxGeometry(0.07, 0.016, 0.018), hairBlack, 0.08, 0.068, 0.165, 0,0,-0.18);
    addMesh(headGrp, new THREE.SphereGeometry(0.025, 6, 6), eyeMat, -0.08, 0.03, 0.175); // 暗红眸
    addMesh(headGrp, new THREE.SphereGeometry(0.025, 6, 6), eyeMat, 0.08, 0.03, 0.175);
    addMesh(headGrp, new THREE.BoxGeometry(0.032, 0.01, 0.014), createMat(0xb09080), 0, -0.052, 0.178); // 淡唇

    // ★ 无胡须（年轻/完美/非人感）
    // 束发髻（高耸挺拔，武者之傲）
    addMesh(headGrp, new THREE.CylinderGeometry(0.065, 0.085, 0.16, 8), hairBlack, 0, 0.19, -0.04);
    addMesh(headGrp, new THREE.SphereGeometry(0.07, 8, 6), hairBlack, 0, 0.28, -0.04);

    // ★ 赤金冠（华丽+尖锐，全角色最复杂头冠）
    addMesh(headGrp, new THREE.CylinderGeometry(0.18, 0.20, 0.12, 10), armorGold, 0, 0.17, -0.02);
    addMesh(headGrp, new THREE.TorusGeometry(0.19, 0.02, 8, 14), goldBright, 0, 0.17, 0, Math.PI / 2); // 金箍
    // 冠顶双尖（如角/如戟锋，魔神符号）
    addMesh(headGrp, new THREE.ConeGeometry(0.022, 0.12, 6), goldBright, -0.04, 0.28, -0.02, 0,0,0.15);
    addMesh(headGrp, new THREE.ConeGeometry(0.022, 0.12, 6), goldBright, 0.04, 0.28, -0.02, 0,0,-0.15);
    // 冠侧垂旒（简化为金链，华丽感）
    addMesh(headGrp, new THREE.CylinderGeometry(0.008, 0.008, 0.15, 4), goldBright, -0.18, 0.10, 0);
    addMesh(headGrp, new THREE.CylinderGeometry(0.008, 0.008, 0.15, 4), goldBright, 0.18, 0.10, 0);

    g.add(headGrp);

    /* ========== 4. 手臂：双臂垂握/微张（魔神降临姿态） ========== */
    var armGeo = new THREE.CylinderGeometry(0.095, 0.115, 0.72, 8); // 修长而有力
    var shoulderY = hipY + torsoH - 0.06;

    var armL = pivot(); armL.position.set(-0.36, shoulderY, 0);
    // 赤金肩甲（尖锐水滴状，攻击性线条）
    addMesh(armL, new THREE.SphereGeometry(0.125, 8, 8), armorGold, 0, 0, 0, 0,0,0, 1.05, 0.75, 0.95);
    addMesh(armL, new THREE.ConeGeometry(0.03, 0.08, 6), goldBright, 0, 0.08, 0.1, -0.3); // 肩甲尖刺
    addMesh(armL, armGeo, robePurple, 0, -0.40, 0);
    // ★ 手掌虚握（模拟"戟虽不在，手仍记戟"的肌肉记忆，比赵云更紧）
    addMesh(armL, new THREE.CylinderGeometry(0.028, 0.035, 0.09, 6), skinPale, 0, -0.80, 0.02, 0.35);

    var armR = pivot(); armR.position.set(0.36, shoulderY, 0);
    addMesh(armR, new THREE.SphereGeometry(0.125, 8, 8), armorGold, 0, 0, 0, 0,0,0, 1.05, 0.75, 0.95);
    addMesh(armR, new THREE.ConeGeometry(0.03, 0.08, 6), goldBright, 0, 0.08, 0.1, -0.3);
    addMesh(armR, armGeo, robePurple, 0, -0.40, 0);
    addMesh(armR, new THREE.CylinderGeometry(0.028, 0.035, 0.09, 6), skinPale, 0, -0.80, 0.02, 0.35);

    // ★ 双臂垂握/微张姿态：手臂自然下垂但微微外展，手掌虚握
    armL.rotation.z = 0.12;   // 微外展
    armL.rotation.x = -0.08;  // 微前倾
    armR.rotation.z = -0.12;
    armR.rotation.x = -0.08;
    g.add(armL, armR);

    /* ========== 5. 无武器（以气场代戟威） ========== */
    // 不绑定任何武器节点
    // 双臂垂握+虚握的组合，构成"魔神暂歇"的意境表达

    /* ========== 6. 披风 & 气场（暗焰魔威） ========== */
    // 暗紫披风+深紫内衬（加长加宽，魔神披风感）
    var capeOuter = addMesh(g, new THREE.PlaneGeometry(0.92, 1.28), robePurple, 0, hipY + torsoH * 0.65, -0.25, 0.23);
    var capeInner = addMesh(g, new THREE.PlaneGeometry(0.84, 1.23), robeDark, 0, hipY + torsoH * 0.65, -0.24, 0.23);
    g.userData.cape = capeOuter;
    g.userData.capeInner = capeInner;

    // ★ 脚下气场：暗紫+赤金双层（魔性/威压/华丽）
    var auraPurple = new THREE.MeshBasicMaterial({ color: 0x5a2060, transparent: true, opacity: 0.45, side: THREE.DoubleSide });
    var auraGold = new THREE.MeshBasicMaterial({ color: 0xc8a030, transparent: true, opacity: 0.3, side: THREE.DoubleSide });
    addMesh(g, new THREE.RingGeometry(0.56, 0.70, 32), auraPurple, 0, 0.02, 0, -Math.PI / 2);   // 暗紫内环
    addMesh(g, new THREE.RingGeometry(0.76, 0.83, 32), auraGold, 0, 0.02, 0, -Math.PI / 2);     // 赤金外环
    // 无第三层/无中心光（区别于关羽的神性，强调"魔"而非"神"）

    /* ========== 数据绑定 ========== */
    g.userData.anim = { legL, legR, armL, armR, body: torso, head: headGrp };
    g.userData.scaleF = scaleF;
    g.userData.isHero = true;

    return g;
  }
});