/**
 * 英雄素材：赵云（常胜将军 · 无枪宗师版）
 * 设计语言：银白+淡蓝、流线型精悍体型、单手负后/单手垂握、束发银冠、寒星气场
 * 去除龙胆亮银枪后通过"静水流深"的宗师气度补偿威压，兼具儒雅与锋锐
 */
window.SG = window.SG || {};
SG.HERO_MODELS = SG.HERO_MODELS || { _list: [], _map: {}, register: function (d) { this._map[d.id] = d; this._list.push(d); } };

SG.HERO_MODELS.register({
  id: 'zhaoyun_v3_noweapon',
  name: '赵云·常胜',
  category: '英雄',
  description: '常山赵子龙。银甲白袍，姿容俊伟，气度沉凝。虽未持枪，锋芒自藏。',
  use: '蜀汉五虎上将 · 无武器形态（宗师气度+锋锐内敛）',

  stats: { iq: 75, force: 95, charm: 80, hp: 1100, mp: 250, magicDef: 25, physDef: 40 },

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
    var skinFair    = createMat(0xe8d0b8, 0.05, 0.45);           // 白皙肤色（俊美但不柔弱）
    var hairBlack   = createMat(0x0a0a0a, 0.0, 0.85);            // 乌黑束发
    var robeWhite   = createMat(0xf0ece4, 0.0, 0.55);            // 月白战袍（微暖白，非死白）
    var robeBlue    = createMat(0x4a6a8a, 0.0, 0.6);             // 淡蓝内衬/纹饰（冷调点睛）
    var armorSilver = createMat(0xd0d0d8, 0.92, 0.12);           // 亮银甲（高反光，镜面感）
    var silverBright= createMat(0xeeeeff, 0.98, 0.08);           // 极亮银饰件
    var eyeMat      = createMat(0x1a1a2a, 0.0, 0.3);             // 深邃墨蓝眼眸
    var bootMat     = createMat(0x2a2a30, 0.3, 0.6);             // 深灰蓝战靴

    var g = new THREE.Group();
    var scaleF = 2.2;
    var hipY = 1.0;
    var torsoH = 0.92;      // 与张飞同高，但更修长
    var legLen = 1.0;

    /* ========== 1. 下肢：修长稳健 ========== */
    var legGeo = new THREE.CylinderGeometry(0.12, 0.14, legLen, 8); // 比张/关细，显精悍
    var bootGeo = new THREE.BoxGeometry(0.20, 0.14, 0.32);

    var legL = pivot(); legL.position.set(-0.18, hipY, 0);
    addMesh(legL, legGeo, robeWhite, 0, -legLen / 2, 0);
    addMesh(legL, bootGeo, bootMat, 0, -legLen - 0.05, 0.01);
    // 亮银护胫（流线型，纵向线条）
    addMesh(legL, new THREE.CylinderGeometry(0.145, 0.155, 0.30, 8), armorSilver, 0, -legLen * 0.28, 0.02);
    addMesh(legL, new THREE.BoxGeometry(0.015, 0.28, 0.015), silverBright, 0, -legLen * 0.28, 0.16); // 纵线

    var legR = pivot(); legR.position.set(0.18, hipY, 0);
    addMesh(legR, legGeo, robeWhite, 0, -legLen / 2, 0);
    addMesh(legR, bootGeo, bootMat, 0, -legLen - 0.05, 0.01);
    addMesh(legR, new THREE.CylinderGeometry(0.145, 0.155, 0.30, 8), armorSilver, 0, -legLen * 0.28, 0.02);
    addMesh(legR, new THREE.BoxGeometry(0.015, 0.28, 0.015), silverBright, 0, -legLen * 0.28, 0.16);
    g.add(legL, legR);

    /* ========== 2. 躯干：流线型精悍+银甲如镜 ========== */
    // ★ 修身倒三角（肩宽适中，腰收利落，显敏捷而非蛮力）
    var torsoGeo = new THREE.CylinderGeometry(0.29, 0.22, torsoH, 8);
    var torso = addMesh(g, torsoGeo, robeWhite, 0, hipY + torsoH / 2, 0);

    // 淡蓝对襟外罩（窄边，勾勒身形线条）
    addMesh(g, new THREE.CylinderGeometry(0.31, 0.24, torsoH * 0.7, 8, 1, true, -Math.PI * 0.28, Math.PI * 0.56), robeBlue, 0, hipY + torsoH * 0.55, 0.01);

    // ★ 亮银胸甲（贴合身形，镜面反光成为视觉焦点）
    addMesh(g, new THREE.CylinderGeometry(0.20, 0.22, 0.20, 8), armorSilver, 0, hipY + torsoH * 0.64, 0.11);
    // 胸甲中线（纵向分割线，强化修长感）
    addMesh(g, new THREE.BoxGeometry(0.012, 0.18, 0.012), silverBright, 0, hipY + torsoH * 0.64, 0.22);
    // 银质腰带扣（简洁圆环，无兽面/玉佩）
    addMesh(g, new THREE.TorusGeometry(0.23, 0.025, 8, 16), silverBright, 0, hipY + 0.12, 0, Math.PI / 2);
    addMesh(g, new THREE.CylinderGeometry(0.035, 0.035, 0.015, 10), silverBright, 0, hipY + 0.12, 0.23, Math.PI / 2);
    // 两侧垂带（窄长，增加纵向线条）
    addMesh(g, new THREE.BoxGeometry(0.05, 0.36, 0.02), robeBlue, -0.14, hipY - 0.15, 0.2);
    addMesh(g, new THREE.BoxGeometry(0.05, 0.36, 0.02), robeBlue, 0.14, hipY - 0.15, 0.2);

    /* ========== 3. 头部：俊美容颜+束发银冠 ========== */
    var headGrp = pivot();
    headGrp.position.set(0, hipY + torsoH + 0.20, 0);

    // 脸型：椭圆饱满（俊美但不阴柔，下颌线清晰）
    addMesh(headGrp, new THREE.SphereGeometry(0.195, 12, 10), skinFair, 0, 0, 0, 0,0,0, 0.95, 1.02, 0.95);

    // ★ 剑眉星目（英气内敛，不怒自威）
    addMesh(headGrp, new THREE.BoxGeometry(0.065, 0.016, 0.018), hairBlack, -0.075, 0.065, 0.16, 0,0,0.08); // 微扬剑眉
    addMesh(headGrp, new THREE.BoxGeometry(0.065, 0.016, 0.018), hairBlack, 0.075, 0.065, 0.16, 0,0,-0.08);
    addMesh(headGrp, new THREE.SphereGeometry(0.024, 6, 6), eyeMat, -0.075, 0.028, 0.17); // 深邃眼眸
    addMesh(headGrp, new THREE.SphereGeometry(0.024, 6, 6), eyeMat, 0.075, 0.028, 0.17);
    addMesh(headGrp, new THREE.BoxGeometry(0.03, 0.01, 0.014), createMat(0xc0a090), 0, -0.052, 0.175); // 淡唇

    // ★ 无胡须（年轻俊朗，区别于关/张/无名小将）
    // 束发髻（整齐高耸，武者之洁）
    addMesh(headGrp, new THREE.CylinderGeometry(0.06, 0.08, 0.14, 8), hairBlack, 0, 0.18, -0.04);
    addMesh(headGrp, new THREE.SphereGeometry(0.065, 8, 6), hairBlack, 0, 0.26, -0.04); // 髻顶

    // ★ 银冠（简洁流线，无珠/无翎/无繁饰）
    addMesh(headGrp, new THREE.CylinderGeometry(0.17, 0.19, 0.10, 10), armorSilver, 0, 0.16, -0.02);
    addMesh(headGrp, new THREE.TorusGeometry(0.18, 0.018, 6, 12), silverBright, 0, 0.16, 0, Math.PI / 2); // 银箍
    // 冠顶小锥（极简，指向天空的锋锐感）
    addMesh(headGrp, new THREE.ConeGeometry(0.02, 0.08, 6), silverBright, 0, 0.24, -0.02);

    g.add(headGrp);

    /* ========== 4. 手臂：单手负后/单手垂握（宗师从容） ========== */
    var armGeo = new THREE.CylinderGeometry(0.08, 0.10, 0.68, 8); // 精悍臂围
    var shoulderY = hipY + torsoH - 0.06;

    var armL = pivot(); armL.position.set(-0.32, shoulderY, 0);
    // 亮银肩甲（流线型水滴状，轻盈感）
    addMesh(armL, new THREE.SphereGeometry(0.11, 8, 8), armorSilver, 0, 0, 0, 0,0,0, 1, 0.75, 0.9);
    addMesh(armL, new THREE.TorusGeometry(0.08, 0.012, 6, 10), silverBright, 0, -0.01, 0, Math.PI / 2);
    addMesh(armL, armGeo, robeWhite, 0, -0.38, 0);
    addMesh(armL, new THREE.SphereGeometry(0.038, 6, 6), skinFair, 0, -0.76, 0); // 手掌（自然舒展）

    var armR = pivot(); armR.position.set(0.32, shoulderY, 0);
    addMesh(armR, new THREE.SphereGeometry(0.11, 8, 8), armorSilver, 0, 0, 0, 0,0,0, 1, 0.75, 0.9);
    addMesh(armR, new THREE.TorusGeometry(0.08, 0.012, 6, 10), silverBright, 0, -0.01, 0, Math.PI / 2);
    addMesh(armR, armGeo, robeWhite, 0, -0.38, 0);
    // ★ 右手虚握（模拟"枪虽不在，手仍记枪"的肌肉记忆）
    addMesh(armR, new THREE.CylinderGeometry(0.025, 0.03, 0.08, 6), skinFair, 0, -0.76, 0.02, 0.3); // 虚握拳

    // ★ 不对称姿态：左手负后，右手垂握于腰侧
    armL.rotation.x = -0.4;   // 左手向后
    armL.rotation.z = 0.2;
    armR.rotation.x = -0.15;  // 右手微前垂
    armR.rotation.z = -0.1;
    g.add(armL, armR);

    /* ========== 5. 无武器（以姿态代枪意） ========== */
    // 不绑定任何武器节点
    // 右手虚握+左手负后的组合，构成"人枪合一"的意境表达

    /* ========== 6. 披风 & 气场（寒星清辉） ========== */
    // 月白披风+淡蓝内衬（飘逸感，尺寸适中）
    var capeOuter = addMesh(g, new THREE.PlaneGeometry(0.85, 1.20), robeWhite, 0, hipY + torsoH * 0.65, -0.24, 0.20);
    var capeInner = addMesh(g, new THREE.PlaneGeometry(0.78, 1.15), robeBlue, 0, hipY + torsoH * 0.65, -0.23, 0.20);
    g.userData.cape = capeOuter;
    g.userData.capeInner = capeInner;

    // ★ 脚下气场：银白+淡蓝双层（清冷/锋锐/纯净）
    var auraSilver = new THREE.MeshBasicMaterial({ color: 0xd0d8ee, transparent: true, opacity: 0.4, side: THREE.DoubleSide });
    var auraBlue = new THREE.MeshBasicMaterial({ color: 0x6a8aaa, transparent: true, opacity: 0.25, side: THREE.DoubleSide });
    addMesh(g, new THREE.RingGeometry(0.52, 0.64, 32), auraSilver, 0, 0.02, 0, -Math.PI / 2);   // 银白内环
    addMesh(g, new THREE.RingGeometry(0.70, 0.76, 32), auraBlue, 0, 0.02, 0, -Math.PI / 2);     // 淡蓝外环
    // 无第三层/无中心光（区别于关羽的神性、张飞的煞气，强调"清"）

    /* ========== 数据绑定 ========== */
    g.userData.anim = { legL, legR, armL, armR, body: torso, head: headGrp };
    g.userData.scaleF = scaleF;
    g.userData.isHero = true;

    return g;
  }
});