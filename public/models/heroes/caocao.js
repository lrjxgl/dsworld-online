/**
 * 英雄素材：曹操（魏武帝 · 乱世枭雄）
 * 设计语言：暗红玄黑、锐利棱角、倚天剑、权臣冠服、鹰视狼顾
 * 与蜀汉三人组形成"魏vs蜀"、"霸vs仁"、"暗vs明"的视觉对立
 */
window.SG = window.SG || {};
SG.HERO_MODELS = SG.HERO_MODELS || { _list: [], _map: {}, register: function (d) { this._map[d.id] = d; this._list.push(d); } };

SG.HERO_MODELS.register({
  id: 'caocao_v2',
  name: '曹操·枭雄',
  category: '英雄',
  description: '魏武帝。挟天子以令诸侯，横槊赋诗，气吞万里。手持倚天剑，鹰视狼顾，霸气内敛。',
  use: '曹魏开国奠基者 · 统帅/爆发型英雄',

  stats: { iq: 90, force: 70, charm: 85, hp: 1000, mp: 350, magicDef: 30, physDef: 35 },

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
    var skinMat     = createMat(0xe8c9a0, 0.05, 0.55);          // 白皙偏冷肤色（文人气质）
    var hairMat     = createMat(0x111111, 0.0, 0.9);             // 乌黑须发
    var robeDarkRed = createMat(0x6b1010, 0.0, 0.65);            // 暗红外袍（魏国主色）
    var robeBlack   = createMat(0x1a1a1a, 0.0, 0.75);            // 玄黑内袍
    var armorDark   = createMat(0x2a2a2a, 0.75, 0.3);            // 暗铁甲（低调奢华）
    var goldAccent  = createMat(0xb8860b, 0.85, 0.2);            // 暗金饰件（非亮金，显深沉）
    var swordSteel  = createMat(0xd8dce0, 0.95, 0.1);           // 倚天剑寒光
    var jadeDark    = createMat(0x4a6b5a, 0.3, 0.4, 0x0a1a0a);  // 墨玉（区别于刘备的白玉）
    var eyeMat      = createMat(0x1a0a00, 0.0, 0.3);             // 深邃锐利眼眸
    var furMat      = createMat(0x3a2a1a, 0.0, 0.95);            // 貂裘毛领
    var tasselDark  = createMat(0x8b0000, 0.0, 0.7, 0x220000);   // 暗红剑穗

    var g = new THREE.Group();
    var scaleF = 2.2;
    var hipY = 1.0;
    var torsoH = 0.9;
    var legLen = 1.0;

    /* ========== 1. 下肢：稳健有力 ========== */
    // 介于刘备纤细与张飞粗壮之间，体现文武兼备
    var legGeo = new THREE.CylinderGeometry(0.11, 0.13, legLen, 8);
    var bootGeo = new THREE.BoxGeometry(0.20, 0.14, 0.32);
    var bootMat = createMat(0x1a0a0a, 0.3, 0.6); // 黑色厚底靴

    var legL = pivot(); legL.position.set(-0.17, hipY, 0);
    addMesh(legL, legGeo, robeBlack, 0, -legLen / 2, 0);
    addMesh(legL, bootGeo, bootMat, 0, -legLen - 0.05, 0.01);
    // 暗红袍摆遮膝
    addMesh(legL, new THREE.CylinderGeometry(0.14, 0.17, 0.32, 8), robeDarkRed, 0, -legLen * 0.22, 0);

    var legR = pivot(); legR.position.set(0.17, hipY, 0);
    addMesh(legR, legGeo, robeBlack, 0, -legLen / 2, 0);
    addMesh(legR, bootGeo, bootMat, 0, -legLen - 0.05, 0.01);
    addMesh(legR, new THREE.CylinderGeometry(0.14, 0.17, 0.32, 8), robeDarkRed, 0, -legLen * 0.22, 0);
    g.add(legL, legR);

    /* ========== 2. 躯干：精悍挺拔+权臣朝服 ========== */
    // 比刘备略宽，比关羽略窄，倒三角但不夸张
    var torsoGeo = new THREE.CylinderGeometry(0.26, 0.21, torsoH, 8);
    var torso = addMesh(g, torsoGeo, robeBlack, 0, hipY + torsoH / 2, 0);

    // ★ 暗红外罩（对襟式，象征权臣身份）
    addMesh(g, new THREE.CylinderGeometry(0.28, 0.23, torsoH * 0.75, 8, 1, true, -Math.PI * 0.3, Math.PI * 0.6), robeDarkRed, 0, hipY + torsoH * 0.55, 0.01);

    // 暗铁胸甲（内敛的武力象征）
    addMesh(g, new THREE.CylinderGeometry(0.18, 0.20, 0.18, 8), armorDark, 0, hipY + torsoH * 0.62, 0.1);
    // 兽面腰带扣（獬豸/貔貅，象征权力与野心）
    addMesh(g, new THREE.TorusGeometry(0.23, 0.028, 8, 16), goldAccent, 0, hipY + 0.12, 0, Math.PI / 2);
    addMesh(g, new THREE.DodecahedronGeometry(0.055), goldAccent, 0, hipY + 0.12, 0.23);
    // 墨玉佩（深沉，区别于刘备的通透白玉）
    addMesh(g, new THREE.BoxGeometry(0.04, 0.14, 0.015), jadeDark, -0.13, hipY - 0.04, 0.19);
    addMesh(g, new THREE.BoxGeometry(0.04, 0.14, 0.015), jadeDark, 0.13, hipY - 0.04, 0.19);

    // ★ 貂裘毛领（冬季/北方霸主标志）
    addMesh(g, new THREE.TorusGeometry(0.22, 0.045, 8, 16), furMat, 0, hipY + torsoH - 0.02, 0.02, Math.PI / 2);

    /* ========== 3. 头部：鹰视狼顾+权臣冠 ========== */
    var headGrp = pivot();
    headGrp.position.set(0, hipY + torsoH + 0.20, 0);

    // 脸型：瘦削锐利（区别于刘备的圆润、关羽的方正、张飞的圆胖）
    addMesh(headGrp, new THREE.SphereGeometry(0.19, 12, 10), skinMat, 0, 0, 0, 0,0,0, 0.92, 1.05, 0.95);
    // 下颌收窄（锥子脸倾向，显精明）
    addMesh(headGrp, new THREE.ConeGeometry(0.12, 0.12, 8), skinMat, 0, -0.12, 0.04, 0, 0, 0, 1, 1, 0.9);

    // ★ 鹰眼（细长上挑，锐利逼人）
    addMesh(headGrp, new THREE.BoxGeometry(0.065, 0.016, 0.02), hairMat, -0.075, 0.065, 0.155, 0,0,0.2); // 斜眉
    addMesh(headGrp, new THREE.BoxGeometry(0.065, 0.016, 0.02), hairMat, 0.075, 0.065, 0.155, 0,0,-0.2);
    addMesh(headGrp, new THREE.SphereGeometry(0.022, 6, 6), eyeMat, -0.075, 0.025, 0.165);
    addMesh(headGrp, new THREE.SphereGeometry(0.022, 6, 6), eyeMat, 0.075, 0.025, 0.165);
    // 眼下阴影（多疑/深思的象征）
    addMesh(headGrp, new THREE.BoxGeometry(0.04, 0.008, 0.015), createMat(0xc0a080), -0.075, 0.005, 0.16);
    addMesh(headGrp, new THREE.BoxGeometry(0.04, 0.008, 0.015), createMat(0xc0a080), 0.075, 0.005, 0.16);

    addMesh(headGrp, new THREE.BoxGeometry(0.03, 0.01, 0.015), createMat(0xaa7766), 0, -0.055, 0.17); // 薄唇

    // 短须（修剪极整齐，一丝不苟，显控制欲）
    addMesh(headGrp, new THREE.ConeGeometry(0.05, 0.14, 6), hairMat, 0, -0.18, 0.08, 0.12);
    addMesh(headGrp, new THREE.BoxGeometry(0.08, 0.02, 0.02), hairMat, 0, -0.1, 0.14); // 上唇须

    // ★ 权臣进贤冠（非帝王旒冕，但规格极高）
    // 冠基
    addMesh(headGrp, new THREE.CylinderGeometry(0.17, 0.19, 0.14, 10), armorDark, 0, 0.17, -0.02);
    // 冠梁（纵向凸起，汉代进贤冠特征）
    addMesh(headGrp, new THREE.BoxGeometry(0.04, 0.18, 0.16), goldAccent, 0, 0.24, -0.02);
    // 冠两侧金饰
    addMesh(headGrp, new THREE.CylinderGeometry(0.025, 0.025, 0.04, 6), goldAccent, -0.17, 0.18, 0, 0,0,Math.PI/2);
    addMesh(headGrp, new THREE.CylinderGeometry(0.025, 0.025, 0.04, 6), goldAccent, 0.17, 0.18, 0, 0,0,Math.PI/2);
    // 冠顶簪导
    addMesh(headGrp, new THREE.CylinderGeometry(0.008, 0.008, 0.22, 4), jadeDark, 0, 0.22, 0, 0,0,Math.PI/2);

    g.add(headGrp);

    /* ========== 4. 手臂：持剑姿态 ========== */
    var armGeo = new THREE.CylinderGeometry(0.07, 0.085, 0.65, 8);
    var shoulderY = hipY + torsoH - 0.06;

    var armL = pivot(); armL.position.set(-0.30, shoulderY, 0);
    // 暗铁肩甲+金边
    addMesh(armL, new THREE.SphereGeometry(0.10, 8, 8), armorDark, 0, 0, 0, 0,0,0, 1, 0.75, 0.9);
    addMesh(armL, new THREE.TorusGeometry(0.08, 0.015, 6, 10), goldAccent, 0, -0.01, 0, Math.PI / 2);
    addMesh(armL, armGeo, robeDarkRed, 0, -0.36, 0);
    addMesh(armL, new THREE.SphereGeometry(0.038, 6, 6), skinMat, 0, -0.72, 0); // 手

    var armR = pivot(); armR.position.set(0.30, shoulderY, 0);
    addMesh(armR, new THREE.SphereGeometry(0.10, 8, 8), armorDark, 0, 0, 0, 0,0,0, 1, 0.75, 0.9);
    addMesh(armR, new THREE.TorusGeometry(0.08, 0.015, 6, 10), goldAccent, 0, -0.01, 0, Math.PI / 2);
    addMesh(armR, armGeo, robeDarkRed, 0, -0.36, 0);
    addMesh(armR, new THREE.SphereGeometry(0.038, 6, 6), skinMat, 0, -0.72, 0);
    g.add(armL, armR);

    /* ========== 5. 倚天剑 (核心武器·单持·右手) ========== */
    var yitian = pivot();

    // 剑身：比刘备双剑更长更宽，单刃直剑
    addMesh(yitian, new THREE.BoxGeometry(0.035, 0.7, 0.012), swordSteel, 0, 0.35, 0);
    // 剑脊（加厚中线，增强立体感）
    addMesh(yitian, new THREE.BoxGeometry(0.012, 0.68, 0.016), swordSteel, 0, 0.35, 0);
    // 血槽（暗红，呼应主色）
    addMesh(yitian, new THREE.BoxGeometry(0.006, 0.5, 0.014), tasselDark, 0, 0.3, 0);

    // 护手：兽面吞口造型（简化为几何组合）
    addMesh(yitian, new THREE.BoxGeometry(0.08, 0.025, 0.03), goldAccent, 0, 0.0, 0);
    addMesh(yitian, new THREE.SphereGeometry(0.025, 6, 6), goldAccent, -0.04, 0.0, 0.01);
    addMesh(yitian, new THREE.SphereGeometry(0.025, 6, 6), goldAccent, 0.04, 0.0, 0.01);

    // 剑柄：缠丝纹理（通过多层叠加模拟）
    addMesh(yitian, new THREE.CylinderGeometry(0.016, 0.014, 0.16, 6), armorDark, 0, -0.09, 0);
    addMesh(yitian, new THREE.TorusGeometry(0.016, 0.004, 4, 8), goldAccent, 0, -0.05, 0, Math.PI / 2);
    addMesh(yitian, new THREE.TorusGeometry(0.016, 0.004, 4, 8), goldAccent, 0, -0.09, 0, Math.PI / 2);
    addMesh(yitian, new THREE.TorusGeometry(0.016, 0.004, 4, 8), goldAccent, 0, -0.13, 0, Math.PI / 2);

    // 剑首：墨玉环首
    addMesh(yitian, new THREE.TorusGeometry(0.025, 0.008, 6, 10), jadeDark, 0, -0.18, 0);

    // 暗红剑穗（比刘备金穗更长更沉）
    addMesh(yitian, new THREE.ConeGeometry(0.018, 0.18, 5), tasselDark, 0, -0.28, 0, Math.PI);
    addMesh(yitian, new THREE.ConeGeometry(0.012, 0.14, 5), tasselDark, 0.01, -0.26, 0.005, Math.PI + 0.15);

    // 持剑姿态：右手垂握，剑尖斜指地面（"横槊赋诗"的静态瞬间）
    yitian.position.set(0, -0.72, 0.1);
    yitian.rotation.x = 0.2;
    yitian.rotation.z = -0.08;
    armR.add(yitian);

    // ★ 左手背于身后（负手姿态，枭雄从容）
    // 通过旋转左臂实现
    armL.rotation.x = -0.3;
    armL.rotation.z = 0.15;

    /* ========== 6. 披风 & 气场 ========== */
    // 暗红长披风，内衬玄黑
    var capeOuter = addMesh(g, new THREE.PlaneGeometry(0.82, 1.18), robeDarkRed, 0, hipY + torsoH * 0.65, -0.23, 0.22);
    var capeInner = addMesh(g, new THREE.PlaneGeometry(0.74, 1.12), robeBlack, 0, hipY + torsoH * 0.65, -0.22, 0.22);
    g.userData.cape = capeOuter;
    g.userData.capeInner = capeInner;

    // ★ 脚下气场：暗红+暗金，压迫性光环
    var auraRed = new THREE.MeshBasicMaterial({ color: 0x8b0000, transparent: true, opacity: 0.5, side: THREE.DoubleSide });
    var auraDarkGold = new THREE.MeshBasicMaterial({ color: 0x8b6914, transparent: true, opacity: 0.3, side: THREE.DoubleSide });
    addMesh(g, new THREE.RingGeometry(0.50, 0.62, 32), auraRed, 0, 0.02, 0, -Math.PI / 2);
    addMesh(g, new THREE.RingGeometry(0.68, 0.73, 32), auraDarkGold, 0, 0.02, 0, -Math.PI / 2);
    // 额外：外圈暗影（吞噬感，区别于刘备的中心柔光）
    addMesh(g, new THREE.RingGeometry(0.78, 0.82, 32), new THREE.MeshBasicMaterial({ color: 0x1a0000, transparent: true, opacity: 0.2, side: THREE.DoubleSide }), 0, 0.02, 0, -Math.PI / 2);

    /* ========== 数据绑定 ========== */
    g.userData.anim = { legL, legR, armL, armR, body: torso, head: headGrp };
    g.userData.scaleF = scaleF;
    g.userData.isHero = true;

    return g;
  }
});