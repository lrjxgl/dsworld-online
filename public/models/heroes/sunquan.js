/**
 * 英雄素材：孙权（吴大帝 · 坐断东南）
 * 设计语言：碧蓝银白、年轻俊朗、紫髯碧眼、古锭刀、水纹光环
 * 与曹操(暗红/霸)、刘备(白金/仁)构成"魏蜀吴"三色鼎立视觉体系
 */
window.SG = window.SG || {};
SG.HERO_MODELS = SG.HERO_MODELS || { _list: [], _map: {}, register: function (d) { this._map[d.id] = d; this._list.push(d); } };

SG.HERO_MODELS.register({
  id: 'sunquan_v2',
  name: '孙权·吴帝',
  category: '英雄',
  description: '吴大帝。紫髯碧眼，目有精光，形貌奇伟。腰悬古锭刀，坐断东南战未休。',
  use: '东吴开国皇帝 · 统帅/均衡型英雄',

  stats: { iq: 82, force: 70, charm: 85, hp: 950, mp: 320, magicDef: 32, physDef: 28 },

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
    var skinMat     = createMat(0xf0d5b8, 0.05, 0.5);            // 白皙透红（年轻肤色）
    var purpleBeard = createMat(0x4a2860, 0.0, 0.85, 0x110022);  // ★ 紫髯：标志性特征
    var robeBlue    = createMat(0x1a4a7a, 0.0, 0.6);             // 碧蓝王袍（吴国主色）
    var robeLight   = createMat(0x3a7ab8, 0.0, 0.55);            // 浅蓝纹饰/内衬
    var armorSilver = createMat(0xc8d0d8, 0.9, 0.15);            // 亮银甲（江东水师之光）
    var goldAccent  = createMat(0xe8c840, 0.85, 0.2);            // 明金饰件（比曹操亮，比刘备活泼）
    var jadeBlue    = createMat(0x5aaac8, 0.3, 0.35, 0x0a1a2a);  // 蓝田玉（水属性）
    var eyeGreen    = createMat(0x2a8844, 0.1, 0.3, 0x0a2200);   // ★ 碧眼：翠绿瞳孔
    var eyeWhite    = createMat(0xffffff, 0.0, 0.4);
    var swordSteel  = createMat(0xdde4ea, 0.95, 0.1);           // 古锭刀寒光
    var tasselBlue  = createMat(0x2266aa, 0.0, 0.6, 0x0a1122);   // 蓝色剑穗
    var furWhite    = createMat(0xe8e0d8, 0.0, 0.95);            // 白狐裘领（区别于曹操的深色貂裘）
    var hairBlack   = createMat(0x111111, 0.0, 0.9);

    var g = new THREE.Group();
    var scaleF = 2.2;
    var hipY = 1.0;
    var torsoH = 0.88;
    var legLen = 1.0;

    /* ========== 1. 下肢：矫健敏捷 ========== */
    // 比刘备略壮，比曹操略轻，体现年轻君主的活力
    var legGeo = new THREE.CylinderGeometry(0.11, 0.13, legLen, 8);
    var bootGeo = new THREE.BoxGeometry(0.19, 0.13, 0.31);
    var bootMat = createMat(0x1a2a3a, 0.3, 0.6); // 深蓝战靴

    var legL = pivot(); legL.position.set(-0.17, hipY, 0);
    addMesh(legL, legGeo, robeBlue, 0, -legLen / 2, 0);
    addMesh(legL, bootGeo, bootMat, 0, -legLen - 0.04, 0.01);
    // 银质护胫（水波纹理暗示）
    addMesh(legL, new THREE.CylinderGeometry(0.135, 0.145, 0.25, 8), armorSilver, 0, -legLen * 0.3, 0.02);

    var legR = pivot(); legR.position.set(0.17, hipY, 0);
    addMesh(legR, legGeo, robeBlue, 0, -legLen / 2, 0);
    addMesh(legR, bootGeo, bootMat, 0, -legLen - 0.04, 0.01);
    addMesh(legR, new THREE.CylinderGeometry(0.135, 0.145, 0.25, 8), armorSilver, 0, -legLen * 0.3, 0.02);
    g.add(legL, legR);

    /* ========== 2. 躯干：英挺匀称+王者袍服 ========== */
    // 介于刘备修长与曹操精悍之间，年轻但已有帝王之相
    var torsoGeo = new THREE.CylinderGeometry(0.25, 0.21, torsoH, 8);
    var torso = addMesh(g, torsoGeo, robeBlue, 0, hipY + torsoH / 2, 0);

    // 浅蓝对襟外罩（比曹操的暗红更明亮开阔）
    addMesh(g, new THREE.CylinderGeometry(0.27, 0.23, torsoH * 0.72, 8, 1, true, -Math.PI * 0.32, Math.PI * 0.64), robeLight, 0, hipY + torsoH * 0.55, 0.01);

    // 亮银胸甲（水师统帅的明亮感）
    addMesh(g, new THREE.CylinderGeometry(0.17, 0.19, 0.17, 8), armorSilver, 0, hipY + torsoH * 0.63, 0.1);
    // 圆形腰带扣（水珠/明珠造型）
    addMesh(g, new THREE.TorusGeometry(0.22, 0.026, 8, 16), goldAccent, 0, hipY + 0.12, 0, Math.PI / 2);
    addMesh(g, new THREE.SphereGeometry(0.04, 8, 8), jadeBlue, 0, hipY + 0.12, 0.22);
    // 蓝田玉佩（水滴形，呼应水属性）
    addMesh(g, new THREE.SphereGeometry(0.03, 6, 6), jadeBlue, -0.12, hipY - 0.03, 0.19, 0,0,0, 0.8, 1.3, 0.8);
    addMesh(g, new THREE.SphereGeometry(0.03, 6, 6), jadeBlue, 0.12, hipY - 0.03, 0.19, 0,0,0, 0.8, 1.3, 0.8);

    // ★ 白狐裘领（年轻/江南/高贵，区别于曹操的深貂裘）
    addMesh(g, new THREE.TorusGeometry(0.21, 0.04, 8, 16), furWhite, 0, hipY + torsoH - 0.02, 0.02, Math.PI / 2);

    /* ========== 3. 头部：紫髯碧眼+少年帝王冠 ========== */
    var headGrp = pivot();
    headGrp.position.set(0, hipY + torsoH + 0.20, 0);

    // 脸型：饱满圆润但有棱角（年轻+英气）
    addMesh(headGrp, new THREE.SphereGeometry(0.195, 12, 10), skinMat, 0, 0, 0, 0,0,0, 0.96, 1.04, 0.97);

    // ★ 碧眼（核心辨识点！绿色瞳孔）
    addMesh(headGrp, new THREE.SphereGeometry(0.032, 8, 6), eyeWhite, -0.075, 0.03, 0.16);
    addMesh(headGrp, new THREE.SphereGeometry(0.032, 8, 6), eyeWhite, 0.075, 0.03, 0.16);
    addMesh(headGrp, new THREE.SphereGeometry(0.018, 6, 6), eyeGreen, -0.075, 0.03, 0.185); // 碧绿瞳孔
    addMesh(headGrp, new THREE.SphereGeometry(0.018, 6, 6), eyeGreen, 0.075, 0.03, 0.185);
    // 高光点（让眼睛有神采）
    addMesh(headGrp, new THREE.SphereGeometry(0.006, 4, 4), eyeWhite, -0.07, 0.04, 0.195);
    addMesh(headGrp, new THREE.SphereGeometry(0.006, 4, 4), eyeWhite, 0.08, 0.04, 0.195);

    // 英挺剑眉（上扬但不凶，显英明）
    addMesh(headGrp, new THREE.BoxGeometry(0.07, 0.018, 0.02), hairBlack, -0.075, 0.075, 0.155, 0,0,0.12);
    addMesh(headGrp, new THREE.BoxGeometry(0.07, 0.018, 0.02), hairBlack, 0.075, 0.075, 0.155, 0,0,-0.12);

    addMesh(headGrp, new THREE.BoxGeometry(0.032, 0.012, 0.015), createMat(0xcc8877), 0, -0.055, 0.175); // 唇

    // ★ 紫髯（核心辨识点！紫色胡须，短而密）
    // 上唇须
    addMesh(headGrp, new THREE.BoxGeometry(0.07, 0.022, 0.022), purpleBeard, 0, -0.08, 0.15);
    // 下巴短须（年轻，不如关羽长，但颜色独特）
    addMesh(headGrp, new THREE.ConeGeometry(0.05, 0.12, 6), purpleBeard, 0, -0.16, 0.08, 0.1);
    // 两鬓连腮紫须
    addMesh(headGrp, new THREE.ConeGeometry(0.03, 0.1, 5), purpleBeard, -0.12, -0.08, 0.08, 0.1, 0, 0.3);
    addMesh(headGrp, new THREE.ConeGeometry(0.03, 0.1, 5), purpleBeard, 0.12, -0.08, 0.08, 0.1, 0, -0.3);

    // ★ 少年帝王冠（通天冠变体，比刘备旒冕轻快，比曹操进贤冠华丽）
    addMesh(headGrp, new THREE.CylinderGeometry(0.175, 0.195, 0.13, 10), armorSilver, 0, 0.17, -0.02);
    // 冠顶竖梁（向上延伸，象征朝气/上升）
    addMesh(headGrp, new THREE.BoxGeometry(0.035, 0.22, 0.04), goldAccent, 0, 0.28, -0.02);
    // 冠顶明珠（碧水珠）
    addMesh(headGrp, new THREE.SphereGeometry(0.025, 8, 8), jadeBlue, 0, 0.40, -0.02);
    // 两侧金翼饰（象征江东/飞鸟/水鸟）
    addMesh(headGrp, new THREE.BoxGeometry(0.06, 0.025, 0.02), goldAccent, -0.18, 0.2, 0, 0,0,0.3);
    addMesh(headGrp, new THREE.BoxGeometry(0.06, 0.025, 0.02), goldAccent, 0.18, 0.2, 0, 0,0,-0.3);

    g.add(headGrp);

    /* ========== 4. 手臂：佩刀姿态 ========== */
    var armGeo = new THREE.CylinderGeometry(0.07, 0.085, 0.65, 8);
    var shoulderY = hipY + torsoH - 0.06;

    var armL = pivot(); armL.position.set(-0.29, shoulderY, 0);
    addMesh(armL, new THREE.SphereGeometry(0.10, 8, 8), armorSilver, 0, 0, 0, 0,0,0, 1, 0.75, 0.9);
    addMesh(armL, new THREE.TorusGeometry(0.08, 0.015, 6, 10), goldAccent, 0, -0.01, 0, Math.PI / 2);
    addMesh(armL, armGeo, robeBlue, 0, -0.36, 0);
    addMesh(armL, new THREE.SphereGeometry(0.038, 6, 6), skinMat, 0, -0.72, 0);

    var armR = pivot(); armR.position.set(0.29, shoulderY, 0);
    addMesh(armR, new THREE.SphereGeometry(0.10, 8, 8), armorSilver, 0, 0, 0, 0,0,0, 1, 0.75, 0.9);
    addMesh(armR, new THREE.TorusGeometry(0.08, 0.015, 6, 10), goldAccent, 0, -0.01, 0, Math.PI / 2);
    addMesh(armR, armGeo, robeBlue, 0, -0.36, 0);
    addMesh(armR, new THREE.SphereGeometry(0.038, 6, 6), skinMat, 0, -0.72, 0);
    g.add(armL, armR);

    /* ========== 5. 古锭刀 (核心武器·腰间佩刀) ========== */
    var gudao = pivot();

    // 刀身：短宽厚重，弧形刃（区别于倚天剑的直长、青龙刀的长柄）
    addMesh(gudao, new THREE.BoxGeometry(0.04, 0.45, 0.015), swordSteel, 0, 0.22, 0);
    // 弧刃效果（侧边叠加薄片）
    addMesh(gudao, new THREE.CylinderGeometry(0.02, 0.04, 0.45, 4, 1, false, 0, Math.PI), swordSteel, 0.02, 0.22, 0, 0,0,Math.PI/2);
    // 刀脊加厚
    addMesh(gudao, new THREE.BoxGeometry(0.015, 0.43, 0.02), swordSteel, -0.015, 0.22, 0);

    // 护手：元宝形（简化为横向椭球）
    addMesh(gudao, new THREE.SphereGeometry(0.035, 8, 6), goldAccent, 0, 0.0, 0, 0,0,0, 1.8, 0.6, 0.8);

    // 刀柄：缠蓝丝
    addMesh(gudao, new THREE.CylinderGeometry(0.015, 0.013, 0.12, 6), robeBlue, 0, -0.07, 0);
    addMesh(gudao, new THREE.TorusGeometry(0.015, 0.004, 4, 8), goldAccent, 0, -0.04, 0, Math.PI / 2);
    addMesh(gudao, new THREE.TorusGeometry(0.015, 0.004, 4, 8), goldAccent, 0, -0.08, 0, Math.PI / 2);

    // 刀首：圆环首（古锭刀经典造型）
    addMesh(gudao, new THREE.TorusGeometry(0.022, 0.007, 6, 10), armorSilver, 0, -0.14, 0);

    // 蓝色刀穗
    addMesh(gudao, new THREE.ConeGeometry(0.015, 0.12, 5), tasselBlue, 0, -0.22, 0, Math.PI);

    // ★ 佩于左腰（非手持，体现"坐镇"而非"冲锋"）
    gudao.rotation.z = 0.15;
    gudao.rotation.x = 0.1;
    gudao.position.set(-0.22, hipY + 0.05, 0.18);
    g.add(gudao); // 直接挂在躯干上，不绑定手臂

    // ★ 双手姿态：左手按剑柄，右手自然下垂或微抬
    armL.rotation.x = 0.25;
    armL.rotation.z = 0.2;
    armL.position.set(-0.29, shoulderY, 0.05); // 手臂前移模拟按刀

    /* ========== 6. 披风 & 气场 ========== */
    // 碧蓝披风，内衬银白
    var capeOuter = addMesh(g, new THREE.PlaneGeometry(0.8, 1.15), robeBlue, 0, hipY + torsoH * 0.65, -0.22, 0.2);
    var capeInner = addMesh(g, new THREE.PlaneGeometry(0.72, 1.1), armorSilver, 0, hipY + torsoH * 0.65, -0.21, 0.2);
    g.userData.cape = capeOuter;
    g.userData.capeInner = capeInner;

    // ★ 脚下气场：碧蓝+银白，水纹波动感
    var auraBlue = new THREE.MeshBasicMaterial({ color: 0x2288cc, transparent: true, opacity: 0.45, side: THREE.DoubleSide });
    var auraSilver = new THREE.MeshBasicMaterial({ color: 0xddeeff, transparent: true, opacity: 0.25, side: THREE.DoubleSide });
    addMesh(g, new THREE.RingGeometry(0.48, 0.60, 32), auraBlue, 0, 0.02, 0, -Math.PI / 2);
    addMesh(g, new THREE.RingGeometry(0.66, 0.70, 32), auraSilver, 0, 0.02, 0, -Math.PI / 2);
    // 额外：水波纹外环（虚化边界，模拟水面扩散）
    addMesh(g, new THREE.RingGeometry(0.75, 0.80, 32), new THREE.MeshBasicMaterial({ color: 0x44aadd, transparent: true, opacity: 0.15, side: THREE.DoubleSide }), 0, 0.02, 0, -Math.PI / 2);

    /* ========== 数据绑定 ========== */
    g.userData.anim = { legL, legR, armL, armR, body: torso, head: headGrp };
    g.userData.scaleF = scaleF;
    g.userData.isHero = true;

    return g;
  }
});