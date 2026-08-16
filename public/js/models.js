/**
 * 模型工厂 — 低多边形人形单位、营地与场景环境
 */
window.SG = window.SG || {};

SG.MODELS = (function () {

  function shade(hex, amt) {
    const c = new THREE.Color(hex);
    if (amt >= 0) c.offsetHSL(0, 0, amt);
    else c.offsetHSL(0, 0, amt * 0.55);
    return c;
  }

  function pivot() { return new THREE.Group(); }

  function addMesh(parent, geo, mat, x, y, z, rx, ry, rz) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx) m.rotation.x = rx;
    if (ry) m.rotation.y = ry;
    if (rz) m.rotation.z = rz;
    parent.add(m);
    return m;
  }

  /* ============ 人形单位 ============ */
  function buildHumanoid(opts) {
    opts = opts || {};
    const isHero = !!opts.isHero;
    const isEnemy = !!opts.isEnemy;
    const elite = !!opts.elite;
    const unitClass = opts.unitClass || null;   // qibing(骑兵)/gongbing(弓兵)/dunbing/qiangbing/paobing(炮兵)
    const isCavalry = unitClass === 'qibing';
    const isArcher = unitClass === 'gongbing';
    const isArtillery = unitClass === 'paobing';
    const color = opts.color || 0x556677;

    const g = new THREE.Group();

    const clothMat = new THREE.MeshLambertMaterial({ color: color });
    const darkMat = new THREE.MeshLambertMaterial({ color: shade(color, -0.35) });
    const skinMat = new THREE.MeshLambertMaterial({ color: 0xf0c8a0 });
    const metalMat = new THREE.MeshLambertMaterial({ color: isHero ? 0xc9a227 : 0x8a8f98 });
    const woodMat = new THREE.MeshLambertMaterial({ color: 0x6b4a2a });
    const leatherMat = new THREE.MeshLambertMaterial({ color: 0x5a3c22 });
    const capeMat = new THREE.MeshLambertMaterial({ color: isEnemy ? 0x7a1f1a : 0x1a5a3a, side: THREE.DoubleSide });

    // 骑兵：整体抬高坐于马背，腿向前弯曲作骑姿
    const riderLift = isCavalry ? 0.95 : 0;
    const hipY = 0.9 + riderLift, legLen = 0.9, torsoH = 0.78;

    // 腿
    const legGeo = new THREE.CylinderGeometry(0.085, 0.11, legLen, 6);
    const legL = pivot(); legL.position.set(-0.13, hipY, 0);
    addMesh(legL, legGeo, darkMat, 0, -legLen / 2, 0);
    const legR = pivot(); legR.position.set(0.13, hipY, 0);
    addMesh(legR, legGeo, darkMat, 0, -legLen / 2, 0);
    g.add(legL, legR);
    // 骑兵：双腿向前弯曲作骑马姿（夹马腹）
    if (isCavalry) {
      legL.rotation.x = -1.1; legR.rotation.x = -1.1;
    }

    // 躯干 + 腰带
    const torsoGeo = new THREE.CylinderGeometry(0.21, 0.29, torsoH, 7);
    const torso = addMesh(g, torsoGeo, clothMat, 0, hipY + torsoH / 2, 0);
    addMesh(g, new THREE.CylinderGeometry(0.24, 0.26, 0.12, 7), leatherMat, 0, hipY + 0.06, 0);
    if (isHero) {
      addMesh(g, new THREE.CylinderGeometry(0.24, 0.24, 0.1, 8), metalMat, 0, hipY + 0.32, 0); // 胸甲
    }

    // 头 + 头盔
    const head = addMesh(g, new THREE.SphereGeometry(0.19, 8, 6), skinMat, 0, hipY + torsoH + 0.2, 0);
    head.scale.set(1, 1.05, 1);
    if (isHero) {
      const helm = addMesh(g, new THREE.ConeGeometry(0.24, 0.3, 8), metalMat, 0, hipY + torsoH + 0.42, 0);
      addMesh(g, new THREE.SphereGeometry(0.1, 6, 5), new THREE.MeshLambertMaterial({ color: 0xd43d3d }), 0, hipY + torsoH + 0.58, 0); // 盔缨
      helm.userData.fake = true;
    } else if (elite) {
      addMesh(g, new THREE.CylinderGeometry(0.22, 0.24, 0.16, 8), metalMat, 0, hipY + torsoH + 0.36, 0); // 铁盔
    }

    // 手臂（肩部枢轴）
    const armGeo = new THREE.CylinderGeometry(0.06, 0.075, 0.6, 6);
    const shoulderY = hipY + torsoH - 0.06;
    const armL = pivot(); armL.position.set(-0.3, shoulderY, 0);
    addMesh(armL, armGeo, clothMat, 0, -0.3, 0);
    const armR = pivot(); armR.position.set(0.3, shoulderY, 0);
    addMesh(armR, armGeo, clothMat, 0, -0.3, 0);
    g.add(armL, armR);

    // 武器
    if (isHero) {
      // 方天画戟（枪杆 + 月牙刃）
      const pole = new THREE.CylinderGeometry(0.035, 0.045, 1.5, 6);
      const halberd = pivot();
      addMesh(halberd, pole, woodMat, 0, 0.55, 0.08);
      const blade = new THREE.BoxGeometry(0.05, 0.42, 0.16);
      const bladeM = addMesh(halberd, blade, metalMat, 0, 1.25, 0.08, 0, 0, Math.PI / 2);
      bladeM.rotation.z = 0;
      addMesh(halberd, new THREE.ConeGeometry(0.06, 0.16, 4), metalMat, 0, 1.55, 0.08, Math.PI); // 枪尖
      halberd.position.set(0, 0.05, 0.1);
      armR.add(halberd);
    } else if (isArcher) {
      // 弓兵：持弓（弧形弓臂 + 弓弦）
      const bow = pivot();
      // 弓臂（细长圆弧，用 TorusGeometry 截取一段）
      const arm = addMesh(bow, new THREE.TorusGeometry(0.42, 0.025, 6, 16, Math.PI * 1.15), woodMat, 0, 0, 0);
      arm.rotation.z = Math.PI / 2;   // 弓面朝前
      // 弓弦（细线）
      const stringMat = new THREE.MeshLambertMaterial({ color: 0xeeeeee });
      addMesh(bow, new THREE.CylinderGeometry(0.008, 0.008, 0.78, 4), stringMat, 0.42, 0, 0, 0, 0, Math.PI / 2);
      addMesh(bow, new THREE.CylinderGeometry(0.008, 0.008, 0.78, 4), stringMat, -0.42, 0, 0, 0, 0, Math.PI / 2);
      // 弓握把（中央短木）
      addMesh(bow, new THREE.CylinderGeometry(0.04, 0.04, 0.18, 6), woodMat, 0, 0, 0);
      bow.position.set(0, 0.05, 0.12);
      armR.add(bow);
      // 背后箭袋
      const quiverMat = new THREE.MeshLambertMaterial({ color: 0x4a2a1a });
      const arrowMat = new THREE.MeshLambertMaterial({ color: 0xcccccc });
      const quiver = addMesh(g, new THREE.CylinderGeometry(0.1, 0.12, 0.42, 6), quiverMat, -0.3, hipY + 0.2, -0.18);
      quiver.rotation.x = -0.3;
      addMesh(g, new THREE.CylinderGeometry(0.012, 0.012, 0.42, 4), arrowMat, -0.3, hipY + 0.45, -0.18);
    } else if (isArtillery) {
      // 炮兵：身前推一门小炮（炮座 + 炮筒 + 轮子）
      const cannon = pivot();
      // 炮座（木质底座）
      addMesh(cannon, new THREE.BoxGeometry(0.5, 0.3, 0.5), woodMat, 0, 0.35, 0.4);
      // 炮筒（粗金属圆柱，斜向上）
      const barrel = addMesh(cannon, new THREE.CylinderGeometry(0.1, 0.12, 0.9, 10), metalMat, 0, 0.6, 0.45);
      barrel.rotation.x = -0.35;   // 炮口微仰
      // 炮口（前端的环）
      addMesh(cannon, new THREE.TorusGeometry(0.11, 0.03, 6, 12), metalMat, 0, 0.78, 0.78);
      // 两个轮子
      const wheelMat = new THREE.MeshLambertMaterial({ color: 0x3a2418 });
      const wheelGeo = new THREE.TorusGeometry(0.22, 0.05, 6, 14);
      const wheelL = addMesh(cannon, wheelGeo, wheelMat, -0.28, 0.22, 0.4);
      wheelL.rotation.y = Math.PI / 2;
      const wheelR = addMesh(cannon, wheelGeo, wheelMat, 0.28, 0.22, 0.4);
      wheelR.rotation.y = Math.PI / 2;
      cannon.position.set(0, 0, 0);
      g.add(cannon);
      g.userData.cannon = cannon;
      // 右手持火把（点火绳）
      const torch = addMesh(armR, new THREE.CylinderGeometry(0.025, 0.025, 0.3, 5), woodMat, 0, -0.15, 0.05);
      addMesh(armR, new THREE.SphereGeometry(0.05, 6, 5), new THREE.MeshLambertMaterial({ color: 0xff6622, emissive: 0x661100 }), 0, -0.32, 0.05);
    } else if (opts.weapon === 'sickle') {
      // 农民镰刀：木柄向下垂，手握柄处，刀刃在柄下端
      const sickle = pivot();
      sickle.position.set(0, -0.45, 0.05);
      addMesh(sickle, new THREE.CylinderGeometry(0.03, 0.04, 0.9, 6), woodMat, 0, -0.24, 0);
      const blade = addMesh(sickle, new THREE.TorusGeometry(0.2, 0.032, 6, 16, Math.PI * 1.45), metalMat, 0.12, -0.66, 0);
      blade.rotation.z = -0.3;
      armR.add(sickle);
    } else {
      const spear = new THREE.CylinderGeometry(0.025, 0.03, 1.3, 5);
      const sPivot = pivot();
      addMesh(sPivot, spear, woodMat, 0, 0.55, 0.08);
      addMesh(sPivot, new THREE.ConeGeometry(0.045, 0.14, 4), metalMat, 0, 1.3, 0.08, Math.PI);
      armR.add(sPivot);
      if (elite) {
        // 盾牌（左臂）
        const shield = new THREE.CylinderGeometry(0.22, 0.24, 0.06, 8);
        addMesh(armL, shield, metalMat, 0, -0.35, 0.06);
      }
    }

    // 骑兵：在脚下生成马匹模型（骑手已抬高坐于马背）
    if (isCavalry) {
      const horse = buildHorse(isEnemy);
      g.add(horse);
      g.userData.horse = horse;
    }

    // 披风（武将）
    if (isHero) {
      const cape = addMesh(g, new THREE.PlaneGeometry(0.66, 0.85), capeMat, -0.02, 1.25, -0.2);
      cape.rotation.x = 0.25;
      g.userData.cape = cape;
    }

    // 脚下阵营圆环
    const ring = addMesh(g, new THREE.RingGeometry(0.44, 0.54, 22), new THREE.MeshBasicMaterial({
      color: isEnemy ? 0xff5040 : 0x4fc3ff, transparent: true, opacity: 0.85, side: THREE.DoubleSide
    }), 0, 0.06, 0, -Math.PI / 2);

    // 动画引用
    g.userData.anim = { legL: legL, legR: legR, armL: armL, armR: armR, body: torso };
    g.userData.scaleF = isHero ? 1.8 : 1;
    if (isHero) g.userData.isHero = true;

    return g;
  }

  /* ============ 英雄素材构建器 ============ */

  /**
   * 构建可自定义的英雄模型（供 js/models/heroes/ 下的英雄素材文件调用）
   * @param {object} opts
   *   color: 主衣物颜色（默认 0x2a5a8a）
   *   capeColor: 披风颜色（默认与 color 同系深色）
   *   armorColor: 胸甲颜色（默认金色 0xc9a227）
   *   skinColor: 肤色（默认 0xf0c8a0）
   *   weapon: 'halberd'(方天画戟) | 'sword'(长剑) | 'twin_sword'(双剑) | 'blade'(大刀) | 'spear'(长枪) | 'bow'(弓)
   *   helmType: 'standard'(标准盔) | 'crown'(冠冕) | 'feather'(雉羽盔)
   *   helmColor: 头盔颜色（默认 armorColor）
   *   bannerChar: 旗帜字符（可选）
   *   scale: 整体缩放（默认 1.8）
   */
  function buildHero(opts) {
    opts = opts || {};
    var color = opts.color || 0x2a5a8a;
    var capeColor = opts.capeColor || shade(color, -0.3);
    var armorColor = opts.armorColor || 0xc9a227;
    var skinColor = opts.skinColor || 0xf0c8a0;
    var weapon = opts.weapon || 'halberd';
    var helmType = opts.helmType || 'standard';
    var helmColor = opts.helmColor || armorColor;
    var heroScale = opts.scale || 1.8;

    var g = new THREE.Group();

    var clothMat = new THREE.MeshLambertMaterial({ color: color });
    var darkMat = new THREE.MeshLambertMaterial({ color: shade(color, -0.35) });
    var skinMat = new THREE.MeshLambertMaterial({ color: skinColor });
    var metalMat = new THREE.MeshLambertMaterial({ color: armorColor });
    var helmMat = new THREE.MeshLambertMaterial({ color: helmColor });
    var woodMat = new THREE.MeshLambertMaterial({ color: 0x6b4a2a });
    var leatherMat = new THREE.MeshLambertMaterial({ color: 0x5a3c22 });
    var capeMat = new THREE.MeshLambertMaterial({ color: capeColor, side: THREE.DoubleSide });

    var hipY = 0.9, legLen = 0.9, torsoH = 0.78;

    // 腿
    var legGeo = new THREE.CylinderGeometry(0.085, 0.11, legLen, 6);
    var legL = pivot(); legL.position.set(-0.13, hipY, 0);
    addMesh(legL, legGeo, darkMat, 0, -legLen / 2, 0);
    var legR = pivot(); legR.position.set(0.13, hipY, 0);
    addMesh(legR, legGeo, darkMat, 0, -legLen / 2, 0);
    g.add(legL, legR);

    // 躯干 + 腰带 + 胸甲
    var torsoGeo = new THREE.CylinderGeometry(0.21, 0.29, torsoH, 7);
    var torso = addMesh(g, torsoGeo, clothMat, 0, hipY + torsoH / 2, 0);
    addMesh(g, new THREE.CylinderGeometry(0.24, 0.26, 0.12, 7), leatherMat, 0, hipY + 0.06, 0);
    addMesh(g, new THREE.CylinderGeometry(0.24, 0.24, 0.1, 8), metalMat, 0, hipY + 0.32, 0);

    // 头 + 头盔（按 helmType 变化）
    var head = addMesh(g, new THREE.SphereGeometry(0.19, 8, 6), skinMat, 0, hipY + torsoH + 0.2, 0);
    head.scale.set(1, 1.05, 1);

    if (helmType === 'crown') {
      // 冠冕：金环 + 前后垂旒
      addMesh(g, new THREE.TorusGeometry(0.22, 0.03, 6, 16), helmMat, 0, hipY + torsoH + 0.38, 0);
      for (var ci = -2; ci <= 2; ci++) {
        addMesh(g, new THREE.CylinderGeometry(0.015, 0.015, 0.15, 4), helmMat, ci * 0.07, hipY + torsoH + 0.3, 0.22);
        addMesh(g, new THREE.SphereGeometry(0.025, 5, 4), new THREE.MeshLambertMaterial({ color: 0xeed44a }), ci * 0.07, hipY + torsoH + 0.24, 0.22);
      }
    } else if (helmType === 'feather') {
      // 雉羽盔：盔体 + 两根雉羽
      addMesh(g, new THREE.ConeGeometry(0.24, 0.3, 8), helmMat, 0, hipY + torsoH + 0.42, 0);
      var featherMat = new THREE.MeshLambertMaterial({ color: 0xd43d3d });
      var fL = addMesh(g, new THREE.ConeGeometry(0.04, 0.5, 4), featherMat, -0.08, hipY + torsoH + 0.62, 0);
      fL.rotation.z = 0.25;
      var fR = addMesh(g, new THREE.ConeGeometry(0.04, 0.5, 4), featherMat, 0.08, hipY + torsoH + 0.62, 0);
      fR.rotation.z = -0.25;
    } else {
      // 标准盔：锥形头盔 + 盔缨
      var helm = addMesh(g, new THREE.ConeGeometry(0.24, 0.3, 8), helmMat, 0, hipY + torsoH + 0.42, 0);
      addMesh(g, new THREE.SphereGeometry(0.1, 6, 5), new THREE.MeshLambertMaterial({ color: 0xd43d3d }), 0, hipY + torsoH + 0.58, 0);
      helm.userData.fake = true;
    }

    // 手臂
    var armGeo = new THREE.CylinderGeometry(0.06, 0.075, 0.6, 6);
    var shoulderY = hipY + torsoH - 0.06;
    var armL = pivot(); armL.position.set(-0.3, shoulderY, 0);
    addMesh(armL, armGeo, clothMat, 0, -0.3, 0);
    var armR = pivot(); armR.position.set(0.3, shoulderY, 0);
    addMesh(armR, armGeo, clothMat, 0, -0.3, 0);
    g.add(armL, armR);

    // 武器（按 weapon 类型变化）
    if (weapon === 'sword') {
      // 长剑：剑柄 + 护手 + 剑身
      var sword = pivot();
      addMesh(sword, new THREE.CylinderGeometry(0.025, 0.025, 0.2, 5), leatherMat, 0, -0.05, 0.05);  // 剑柄
      addMesh(sword, new THREE.BoxGeometry(0.18, 0.04, 0.05), metalMat, 0, 0.05, 0.05);   // 护手
      addMesh(sword, new THREE.BoxGeometry(0.05, 0.7, 0.03), new THREE.MeshLambertMaterial({ color: 0xdadde0 }), 0, 0.42, 0.05); // 剑身
      sword.position.set(0, 0.05, 0.1);
      armR.add(sword);
    } else if (weapon === 'twin_sword') {
      // 双剑：左右手各持一剑
      var twinL = pivot();
      addMesh(twinL, new THREE.CylinderGeometry(0.02, 0.02, 0.16, 5), leatherMat, 0, -0.05, 0.05);
      addMesh(twinL, new THREE.BoxGeometry(0.14, 0.03, 0.04), metalMat, 0, 0.03, 0.05);
      addMesh(twinL, new THREE.BoxGeometry(0.04, 0.55, 0.025), new THREE.MeshLambertMaterial({ color: 0xdadde0 }), 0, 0.33, 0.05);
      twinL.position.set(0, 0.05, 0.1); armL.add(twinL);
      var twinR = pivot();
      addMesh(twinR, new THREE.CylinderGeometry(0.02, 0.02, 0.16, 5), leatherMat, 0, -0.05, 0.05);
      addMesh(twinR, new THREE.BoxGeometry(0.14, 0.03, 0.04), metalMat, 0, 0.03, 0.05);
      addMesh(twinR, new THREE.BoxGeometry(0.04, 0.55, 0.025), new THREE.MeshLambertMaterial({ color: 0xdadde0 }), 0, 0.33, 0.05);
      twinR.position.set(0, 0.05, 0.1); armR.add(twinR);
    } else if (weapon === 'blade') {
      // 大刀：长柄 + 宽刃
      var blade = pivot();
      addMesh(blade, new THREE.CylinderGeometry(0.03, 0.04, 1.3, 6), woodMat, 0, 0.5, 0.08);
      addMesh(blade, new THREE.BoxGeometry(0.08, 0.4, 0.02), metalMat, 0, 1.25, 0.08);
      addMesh(blade, new THREE.ConeGeometry(0.06, 0.14, 4), metalMat, 0, 1.5, 0.08, Math.PI);
      blade.position.set(0, 0.05, 0.1);
      armR.add(blade);
    } else if (weapon === 'spear') {
      // 长枪：枪杆 + 枪头
      var spear = pivot();
      addMesh(spear, new THREE.CylinderGeometry(0.025, 0.03, 1.3, 5), woodMat, 0, 0.55, 0.08);
      addMesh(spear, new THREE.ConeGeometry(0.045, 0.14, 4), metalMat, 0, 1.3, 0.08, Math.PI);
      spear.position.set(0, 0.05, 0.1);
      armR.add(spear);
    } else if (weapon === 'bow') {
      // 弓：弧形弓臂 + 弓弦 + 箭袋
      var bow = pivot();
      var bowArm = addMesh(bow, new THREE.TorusGeometry(0.42, 0.025, 6, 16, Math.PI * 1.15), woodMat, 0, 0, 0);
      bowArm.rotation.z = Math.PI / 2;
      var stringMat = new THREE.MeshLambertMaterial({ color: 0xeeeeee });
      addMesh(bow, new THREE.CylinderGeometry(0.008, 0.008, 0.78, 4), stringMat, 0.42, 0, 0, 0, 0, Math.PI / 2);
      addMesh(bow, new THREE.CylinderGeometry(0.008, 0.008, 0.78, 4), stringMat, -0.42, 0, 0, 0, 0, Math.PI / 2);
      addMesh(bow, new THREE.CylinderGeometry(0.04, 0.04, 0.18, 6), woodMat, 0, 0, 0);
      bow.position.set(0, 0.05, 0.12);
      armR.add(bow);
      var quiverMat = new THREE.MeshLambertMaterial({ color: 0x4a2a1a });
      addMesh(g, new THREE.CylinderGeometry(0.1, 0.12, 0.42, 6), quiverMat, -0.3, hipY + 0.2, -0.18).rotation.x = -0.3;
    } else {
      // 默认：方天画戟（枪杆 + 月牙刃 + 枪尖）
      var pole = new THREE.CylinderGeometry(0.035, 0.045, 1.5, 6);
      var halberd = pivot();
      addMesh(halberd, pole, woodMat, 0, 0.55, 0.08);
      addMesh(halberd, new THREE.BoxGeometry(0.05, 0.42, 0.16), metalMat, 0, 1.25, 0.08, 0, 0, Math.PI / 2);
      addMesh(halberd, new THREE.ConeGeometry(0.06, 0.16, 4), metalMat, 0, 1.55, 0.08, Math.PI);
      halberd.position.set(0, 0.05, 0.1);
      armR.add(halberd);
    }

    // 披风
    var cape = addMesh(g, new THREE.PlaneGeometry(0.66, 0.85), capeMat, -0.02, 1.25, -0.2);
    cape.rotation.x = 0.25;
    g.userData.cape = cape;

    // 旗帜（可选）
    if (opts.bannerChar) {
      var flag = buildBanner(color, opts.bannerChar);
      flag.position.set(0.3, 2.2, -0.3);
      g.add(flag);
    }

    // 脚下阵营圆环（默认金色，实际使用时由调用方覆盖颜色）
    var ring = addMesh(g, new THREE.RingGeometry(0.44, 0.54, 22), new THREE.MeshBasicMaterial({
      color: 0xffdd44, transparent: true, opacity: 0.85, side: THREE.DoubleSide
    }), 0, 0.06, 0, -Math.PI / 2);

    // 动画引用
    g.userData.anim = { legL: legL, legR: legR, armL: armL, armR: armR, body: torso };
    g.userData.scaleF = heroScale;
    g.userData.isHero = true;

    return g;
  }

  /* ============ 营地与环境 ============ */

  /** 马匹模型（骑兵坐骑）：躯干 + 四腿 + 头颈 + 鬃毛 + 尾巴 */
  function buildHorse(isEnemy) {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshLambertMaterial({ color: isEnemy ? 0x4a2a1a : 0x5a3a26 });
    const darkMat = new THREE.MeshLambertMaterial({ color: isEnemy ? 0x2a1a0a : 0x3a2418 });
    const maneMat = new THREE.MeshLambertMaterial({ color: 0x1a1a1a });
    // 躯干
    addMesh(g, new THREE.BoxGeometry(0.62, 0.62, 1.7), bodyMat, 0, 0.95, 0);
    // 胸部（前部加粗）
    addMesh(g, new THREE.BoxGeometry(0.6, 0.7, 0.5), bodyMat, 0, 0.92, 0.85);
    // 颈部（向上前伸）
    const neck = addMesh(g, new THREE.CylinderGeometry(0.18, 0.22, 0.7, 7), bodyMat, 0, 1.25, 1.15);
    neck.rotation.x = -0.7;
    // 头
    addMesh(g, new THREE.BoxGeometry(0.26, 0.3, 0.5), bodyMat, 0, 1.5, 1.5);
    // 双耳
    addMesh(g, new THREE.ConeGeometry(0.05, 0.12, 4), darkMat, -0.1, 1.7, 1.45);
    addMesh(g, new THREE.ConeGeometry(0.05, 0.12, 4), darkMat, 0.1, 1.7, 1.45);
    // 鬃毛（颈背一排短锥）
    for (let i = 0; i < 4; i++) {
      addMesh(g, new THREE.ConeGeometry(0.06, 0.18, 4), maneMat, 0, 1.5 - i * 0.06, 1.05 - i * 0.18);
    }
    // 尾巴
    const tail = addMesh(g, new THREE.CylinderGeometry(0.06, 0.04, 0.6, 5), maneMat, 0, 0.9, -0.95);
    tail.rotation.x = 1.1;
    // 四腿
    const legGeo = new THREE.CylinderGeometry(0.08, 0.07, 0.85, 6);
    [[0.22, 0.6], [-0.22, 0.6], [0.22, -0.6], [-0.22, -0.6]].forEach(p => {
      addMesh(g, legGeo, darkMat, p[0], 0.45, p[1]);
    });
    // 马鞍（骑手座位上方）
    addMesh(g, new THREE.BoxGeometry(0.5, 0.12, 0.55), new THREE.MeshLambertMaterial({ color: 0x3a2a1a }), 0, 1.3, 0);
    return g;
  }
  function buildTent(color) {
    const g = new THREE.Group();
    const cloth = new THREE.MeshLambertMaterial({ color: color, side: THREE.DoubleSide });
    const wood = new THREE.MeshLambertMaterial({ color: 0x6b4a2a });
    const roof = addMesh(g, new THREE.ConeGeometry(1.3, 1.5, 6), cloth, 0, 1.3, 0);
    const body = addMesh(g, new THREE.CylinderGeometry(1.0, 1.15, 1.1, 6), new THREE.MeshLambertMaterial({ color: shade(color, -0.25) }), 0, 0.55, 0);
    const door = addMesh(g, new THREE.PlaneGeometry(0.7, 0.9), new THREE.MeshBasicMaterial({ color: 0x201408 }), 0, 0.45, 1.02);
    door.rotation.x = 0;
    const flagPole = addMesh(g, new THREE.CylinderGeometry(0.03, 0.03, 1.4, 5), wood, 0, 2.1, 0);
    addMesh(g, new THREE.ConeGeometry(0.09, 0.25, 4), new THREE.MeshLambertMaterial({ color: 0xd43d3d }), 0, 2.95, 0);
    return g;
  }

  function buildBanner(color, label) {
    const g = new THREE.Group();
    const wood = new THREE.MeshLambertMaterial({ color: 0x5a3c22 });
    addMesh(g, new THREE.CylinderGeometry(0.05, 0.06, 3.4, 6), wood, 0, 1.7, 0);
    addMesh(g, new THREE.ConeGeometry(0.1, 0.3, 4), wood, 0, 3.5, 0);
    // 旗布（带动画）
    const cloth = addMesh(g, new THREE.PlaneGeometry(1.0, 0.62), new THREE.MeshLambertMaterial({
      color: color, side: THREE.DoubleSide
    }), 0.5, 2.7, 0);
    cloth.userData.animated = true;
    cloth.userData.phase = Math.random() * 6;
    g.userData.cloth = cloth;
    return g;
  }

  /** 粮车（战前运粮用） */
  function buildCart() {
    const g = new THREE.Group();
    const woodMat = new THREE.MeshLambertMaterial({ color: 0x6b4a2a });
    const darkMat = new THREE.MeshLambertMaterial({ color: 0x4a2f22 });
    const sackMat = new THREE.MeshLambertMaterial({ color: 0xc9b080 });
    // 车身
    addMesh(g, new THREE.BoxGeometry(1.3, 0.5, 0.8), woodMat, 0, 0.55, 0);
    // 粮袋
    for (let i = 0; i < 3; i++) {
      addMesh(g, new THREE.SphereGeometry(0.28, 8, 6), sackMat, (i - 1) * 0.4, 0.95, 0);
    }
    // 车把（朝前）
    addMesh(g, new THREE.CylinderGeometry(0.05, 0.05, 1.4, 5), darkMat, 0, 0.5, 0.9, 0, 0, Math.PI / 2);
    // 两轮
    const wheelMat = new THREE.MeshLambertMaterial({ color: 0x3a2a18 });
    const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.08, 10);
    const wl = addMesh(g, wheelGeo, wheelMat, -0.75, 0.42, 0);
    wl.rotation.z = Math.PI / 2;
    const wr = addMesh(g, wheelGeo, wheelMat, 0.75, 0.42, 0);
    wr.rotation.z = Math.PI / 2;
    g.userData.wheels = [wl, wr];
    return g;
  }

  /** 斥候（战前刺探用，复用士卒造型但换色） */
  function buildRecon(color) {
    const g = buildHumanoid({ color: color || 0x3a6b8c });
    g.userData.isRecon = true;
    return g;
  }

  function buildTree() {
    const g = new THREE.Group();
    const trunkMat = new THREE.MeshLambertMaterial({ color: 0x5a3c22 });
    const leafMat = new THREE.MeshLambertMaterial({ color: 0x3d6b33 });
    const s = 0.8 + Math.random() * 0.7;
    addMesh(g, new THREE.CylinderGeometry(0.12 * s, 0.17 * s, 1.4 * s, 6), trunkMat, 0, 0.7 * s, 0);
    addMesh(g, new THREE.ConeGeometry(0.85 * s, 1.3 * s, 7), leafMat, 0, 1.9 * s, 0);
    addMesh(g, new THREE.ConeGeometry(0.65 * s, 1.0 * s, 7), new THREE.MeshLambertMaterial({ color: shade(0x3d6b33, 0.08) }), 0, 2.8 * s, 0);
    return g;
  }

  /**
   * 开花树（桃花树/李花树/樱花树等）：圆顶树冠 + 大量花朵粒子点缀
   * @param {number} flowerColor 主花色
   * @param {number} flowerColor2 次花色（浅色高明度）
   */
  function buildFloweringTree(flowerColor, flowerColor2) {
    const g = new THREE.Group();
    const trunkMat = new THREE.MeshLambertMaterial({ color: 0x5a3c22 });
    const leafMat = new THREE.MeshLambertMaterial({ color: 0x6a7a4a });
    const s = 0.9 + Math.random() * 0.6;
    // 树干
    addMesh(g, new THREE.CylinderGeometry(0.13 * s, 0.18 * s, 1.5 * s, 6), trunkMat, 0, 0.75 * s, 0);
    // 圆顶树冠（两层）
    const crownY = 2.0 * s;
    addMesh(g, new THREE.SphereGeometry(0.9 * s, 8, 6), leafMat, 0, crownY, 0);
    addMesh(g, new THREE.SphereGeometry(0.62 * s, 8, 6), shade(0x6a7a4a, 0.06), 0, crownY + 0.55 * s, 0);
    // 花朵粒子（覆盖树冠表面）
    const fmat = new THREE.MeshLambertMaterial({ color: flowerColor });
    const fmat2 = new THREE.MeshLambertMaterial({ color: flowerColor2 });
    const n = 24;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * 0.85 * s;
      pos[i*3] = Math.cos(a) * r;
      pos[i*3+1] = crownY - 0.2 * s + Math.random() * 0.9 * s;
      pos[i*3+2] = Math.sin(a) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const g1 = new THREE.Points(geo, new THREE.PointsMaterial({ color: flowerColor, size: 0.12, transparent: true, opacity: 0.9 }));
    const g2 = new THREE.Points(geo.clone(), new THREE.PointsMaterial({ color: flowerColor2, size: 0.08, transparent: true, opacity: 0.8 }));
    g1.position.y = 0.35 * s; g2.position.y = 0.35 * s;
    g.add(g1); g.add(g2);
    // 少量掉落花瓣
    const petalMat = new THREE.MeshLambertMaterial({ color: flowerColor2 });
    for (let i = 0; i < 6; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.4 * s + Math.random() * 0.5 * s;
      addMesh(g, new THREE.SphereGeometry(0.05, 5, 4), petalMat,
        Math.cos(a) * r, 0.1 + Math.random() * 0.3, Math.sin(a) * r);
    }
    return g;
  }

  /** 红枫树：火红枫叶树冠 + 深色树干 */
  function buildRedMaple() {
    const g = new THREE.Group();
    const trunkMat = new THREE.MeshLambertMaterial({ color: 0x4a3420 });
    const leafMat = new THREE.MeshLambertMaterial({ color: 0xc0392b });
    const leafMat2 = new THREE.MeshLambertMaterial({ color: 0xd3541f });
    const s = 0.9 + Math.random() * 0.6;
    addMesh(g, new THREE.CylinderGeometry(0.14 * s, 0.2 * s, 1.6 * s, 6), trunkMat, 0, 0.8 * s, 0);
    // 多层枫叶球
    const crownY = 2.1 * s;
    addMesh(g, new THREE.SphereGeometry(0.85 * s, 8, 6), leafMat, 0, crownY, 0);
    addMesh(g, new THREE.SphereGeometry(0.6 * s, 8, 6), leafMat2, 0, crownY + 0.5 * s, 0);
    addMesh(g, new THREE.SphereGeometry(0.45 * s, 7, 5), leafMat, 0.3 * s, crownY + 0.8 * s, 0.2 * s);
    addMesh(g, new THREE.SphereGeometry(0.4 * s, 7, 5), leafMat2, -0.25 * s, crownY + 0.7 * s, -0.2 * s);
    return g;
  }

  /** 银杏树：扇形金黄叶片 + 笔直树干 */
  function buildGinkgo() {
    const g = new THREE.Group();
    const trunkMat = new THREE.MeshLambertMaterial({ color: 0x6b4a2a });
    const leafMat = new THREE.MeshLambertMaterial({ color: 0xd4a017 });
    const leafMat2 = new THREE.MeshLambertMaterial({ color: 0xe6c23a });
    const s = 0.9 + Math.random() * 0.6;
    addMesh(g, new THREE.CylinderGeometry(0.12 * s, 0.18 * s, 1.8 * s, 6), trunkMat, 0, 0.9 * s, 0);
    const crownY = 2.2 * s;
    addMesh(g, new THREE.SphereGeometry(0.8 * s, 8, 6), leafMat, 0, crownY, 0);
    addMesh(g, new THREE.SphereGeometry(0.55 * s, 8, 6), leafMat2, 0.2 * s, crownY + 0.5 * s, 0.1 * s);
    addMesh(g, new THREE.SphereGeometry(0.5 * s, 8, 6), leafMat2, -0.2 * s, crownY + 0.5 * s, -0.1 * s);
    return g;
  }

  /** 柳树：垂柳枝条 + 稀疏绿叶 */
  function buildWillow() {
    const g = new THREE.Group();
    const trunkMat = new THREE.MeshLambertMaterial({ color: 0x4a3820 });
    const leafMat = new THREE.MeshLambertMaterial({ color: 0x5a8a3a });
    const s = 0.9 + Math.random() * 0.6;
    addMesh(g, new THREE.CylinderGeometry(0.16 * s, 0.24 * s, 1.4 * s, 6), trunkMat, 0, 0.7 * s, 0);
    // 树冠
    addMesh(g, new THREE.SphereGeometry(0.8 * s, 8, 6), leafMat, 0, 1.9 * s, 0);
    // 垂落枝条
    const branchMat = new THREE.MeshLambertMaterial({ color: 0x4a7a30 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = 0.55 * s;
      const bx = Math.cos(a) * r, bz = Math.sin(a) * r;
      const len = 0.8 + Math.random() * 0.5;
      addMesh(g, new THREE.CylinderGeometry(0.03, 0.05, len, 4), branchMat,
        bx, 1.9 * s - len / 2, bz, Math.PI / 2 + (Math.random() - 0.5) * 0.3, a, 0);
    }
    return g;
  }

  function buildRock() {
    const r = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.5 + Math.random() * 0.6),
      new THREE.MeshLambertMaterial({ color: 0x7a7f85 })
    );
    r.scale.y = 0.55;
    r.rotation.y = Math.random() * Math.PI;
    return r;
  }

  // 地面配色与凹凸参数（模块级，供 buildGround 与 groundHeightAt 共享）
  // bump: 起伏幅度（世界单位，越大越崎岖）；bumpSize: 起伏尺度（越小丘陵越密集）
  // 注意：所有常规地形均设为平面（bump:0），仅 test_peak 通过 peak 配置生成凸起的山峰
  const GROUND_PALETTES = {
    grass:     { base: '#4c7a3a', r: [40, 90], g: [100, 170], b: [40, 90], stain: 'rgba(90,70,40,0.25)', bump: 0, bumpSize: 42 },
    scorch:    { base: '#4a3b2e', r: [55, 75], g: [42, 62],  b: [32, 52], stain: 'rgba(18,12,8,0.4)', bump: 0, bumpSize: 38 },
    steppe:    { base: '#7a9440', r: [90, 130], g: [120, 160], b: [40, 80], stain: 'rgba(110,90,50,0.25)', bump: 0, bumpSize: 40 },
    desert:    { base: '#b09668', r: [150, 180], g: [120, 150], b: [70, 100], stain: 'rgba(120,90,50,0.3)', bump: 0, bumpSize: 36 },
    waterside: { base: '#5a6a48', r: [60, 90], g: [90, 120], b: [60, 90], stain: 'rgba(40,80,100,0.3)', bump: 0, bumpSize: 70 },   // 水关近平坦（甲板/船场景）
    stone:     { base: '#8a8f95', r: [110, 140], g: [110, 140], b: [115, 145], stain: 'rgba(50,50,60,0.3)', bump: 0, bumpSize: 48 },
    city:      { base: '#7a7470', r: [90, 120], g: [85, 115], b: [85, 115], stain: 'rgba(40,35,30,0.35)', bump: 0, bumpSize: 80 },     // 城市石板路（近平坦）
    mountain:  { base: '#6a5f54', r: [70, 110], g: [60, 95], b: [50, 85], stain: 'rgba(40,30,20,0.35)', bump: 0, bumpSize: 28 },       // 山地丘陵（强烈起伏）
    snow:      { base: '#c8d0d8', r: [180, 220], g: [185, 225], b: [195, 235], stain: 'rgba(150,160,180,0.2)', bump: 0, bumpSize: 38 }, // 雪地（明显起伏）
    forest:    { base: '#3a6a30', r: [25, 60], g: [80, 140], b: [25, 60], stain: 'rgba(60,50,30,0.3)', bump: 0, bumpSize: 36 },         // 密林
    ruins:     { base: '#6a6258', r: [70, 105], g: [65, 100], b: [55, 90], stain: 'rgba(30,25,20,0.4)', bump: 0, bumpSize: 40 },        // 废墟
    test_peak: { base: '#8a7a6a', r: [80, 120], g: [70, 100], b: [60, 90], stain: 'rgba(50,40,30,0.3)', bump: 0, bumpSize: 60, peak: { cx: 150, cz: 0, radius: 80, height: 50 } }  // 测试·登峰（50米高峰）
  };

  /**
   * 单座山峰在该点的高度（圆锥形山体：山顶最高 height，边缘渐降至0；叠加表面起伏）
   * @param {number} x,z 世界坐标
   * @param {object} pk 山峰配置 { cx, cz, radius, height }
   */
  function peakHeightAt(x, z, pk) {
    const dx = x - pk.cx, dz = z - pk.cz;
    const r = Math.sqrt(dx * dx + dz * dz);
    if (r > pk.radius) return 0;
    const ratio = 1 - r / pk.radius;
    const base = pk.height * Math.pow(ratio, 1.3);
    const detail = Math.sin(x * 0.2) * Math.cos(z * 0.2) * 1.5;
    return base + detail;
  }

  /**
   * 地面在 (x, z) 处的高度（世界坐标 Y）
   * 与 buildGround 顶点位移使用完全相同的确定性噪声公式，无随机项，
   * 这样单位/建筑可通过此函数精确贴合地面，避免悬浮或陷入。
   * 三层正弦噪声叠加：大尺度丘陵 + 中尺度起伏 + 小尺度细节。
   *
   * @param {number} x,z 世界坐标
   * @param {string} type 地面类型
   * @param {object|object[]} [peak] 山峰配置（可选）：
   *   单座 { cx, cz, radius, height } 或多座 [ {cx,cz,radius,height}, ... ]
   *   传入后覆盖地面调色板中的默认山峰；未传时用调色板自带的山峰
   */
  function groundHeightAt(x, z, type, peak) {
    const p = GROUND_PALETTES[type] || GROUND_PALETTES.grass;
    const peakCfg = peak || p.peak;
    if (peakCfg) {
      // 山峰：支持单座或多座（多座取该点最高值）；山峰外为平地（平面）
      const peaks = Array.isArray(peakCfg) ? peakCfg : [peakCfg];
      let h = 0;
      for (const pk of peaks) {
        const ph = peakHeightAt(x, z, pk);
        if (ph > h) h = ph;
      }
      return h;
    }
    const amp = (p.bump === undefined || p.bump === null) ? 0.5 : p.bump;
    if (amp < 0.01) return 0;
    const f = (p.bumpSize || 60) / 60;
    return Math.sin(x * 0.008 * f) * Math.cos(z * 0.01 * f) * amp
         + Math.sin(x * 0.025 * f + 1.3) * Math.cos(z * 0.022 * f) * amp * 0.45
         + Math.sin(x * 0.06 * f + 2.1) * Math.cos(z * 0.055 * f) * amp * 0.12;
  }

  function buildGround(opts) {
    opts = opts || {};
    const type = opts.type || 'grass';
    const size = opts.size || 2400;       // 地图边长（默认 2400，测试关卡可缩小）
    const segs = opts.segs || 120;        // 分段数（默认 120）
    const peakCfg = opts.peak || null;    // 山峰配置（可选，覆盖调色板默认山峰）
    const palettes = GROUND_PALETTES;
    const p = palettes[type] || palettes.grass;
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = p.base;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) {
      const x = Math.random() * 256, y = Math.random() * 256;
      const r = p.r[0] + Math.random() * (p.r[1] - p.r[0]);
      const g = p.g[0] + Math.random() * (p.g[1] - p.g[0]);
      const b = p.b[0] + Math.random() * (p.b[1] - p.b[0]);
      ctx.fillStyle = `rgba(${r},${g},${b},0.5)`;
      ctx.fillRect(x, y, 3 + Math.random() * 4, 2 + Math.random() * 3);
    }
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = p.stain;
      ctx.beginPath();
      ctx.arc(Math.random() * 256, Math.random() * 256, 8 + Math.random() * 16, 0, Math.PI * 2);
      ctx.fill();
    }
    // 城市地面：绘制石板缝隙纹理
    if (type === 'city') {
      ctx.strokeStyle = 'rgba(40,35,30,0.5)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 256; i += 32) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(size / 10, size / 10);   // 纹理重复随地图尺寸缩放

    // 凹凸不平的地面：使用高分段 PlaneGeometry + 顶点位移
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    // 对顶点做噪声位移（旋转前 z 轴即世界 Y 高度），复用 groundHeightAt 保证单位贴合地面
    const pos = geo.attributes.position;
    const bumpAmp = (p.bump === undefined || p.bump === null) ? 0.5 : p.bump;
    const hasPeak = !!(peakCfg || p.peak);
    if (bumpAmp > 0.01 || hasPeak) {
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);   // 旋转前 PlaneGeometry 的 y（cos 偶函数，与 -z 等价）
        pos.setZ(i, groundHeightAt(x, y, type, peakCfg));
      }
      geo.computeVertexNormals();
    }

    const ground = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0;
    ground.receiveShadow = true;
    ground.name = 'ground';
    return ground;
  }

  /* ====== 基地建筑模型（类魔兽争霸 3D 场景） ====== */

  /** 马厩：木栅栏 + 草棚 + 水槽 */
  function buildStableBldg(lv) {
    const g = new THREE.Group();
    const wood = new THREE.MeshLambertMaterial({ color: 0x7a5a3a });
    const dark = new THREE.MeshLambertMaterial({ color: 0x4a3a22 });
    const hay = new THREE.MeshLambertMaterial({ color: 0xc9b44a });
    // 草棚顶
    addMesh(g, new THREE.ConeGeometry(2.4, 1.4, 4), hay, 0, 2.5, 0);
    // 立柱
    [[-1.8,0.8],[1.8,0.8],[-1.8,-0.8],[1.8,-0.8]].forEach(p => {
      addMesh(g, new THREE.CylinderGeometry(0.1,0.1,2.4,5), wood, p[0],1.2,p[1]);
    });
    // 木栅栏
    for (let i = -2; i <= 2; i++) {
      addMesh(g, new THREE.BoxGeometry(0.08, 0.8, 0.08), dark, i*0.8, 0.4, 1.6);
    }
    addMesh(g, new THREE.BoxGeometry(4, 0.08, 0.08), dark, 0, 0.6, 1.6);
    addMesh(g, new THREE.BoxGeometry(4, 0.08, 0.08), dark, 0, 0.3, 1.6);
    // 水槽
    addMesh(g, new THREE.BoxGeometry(1.2, 0.5, 0.6), dark, 0, 0.25, -1.4);
    addMesh(g, new THREE.BoxGeometry(1.0, 0.3, 0.4), new THREE.MeshLambertMaterial({color:0x3a6a9a,transparent:true,opacity:0.7}), 0, 0.35, -1.4);
    return g;
  }

  /** 靶场：箭靶 + 棚架 + 箭矢架 */
  function buildRangeBldg(lv) {
    const g = new THREE.Group();
    const wood = new THREE.MeshLambertMaterial({ color: 0x6b4a2a });
    const straw = new THREE.MeshLambertMaterial({ color: 0xc9a44a });
    const red = new THREE.MeshLambertMaterial({ color: 0xd43d3d });
    // 箭靶（3个同心圆）
    addMesh(g, new THREE.CylinderGeometry(0.7, 0.7, 0.15, 16), straw, 0, 1.2, -1.2).rotation.x = Math.PI/2;
    addMesh(g, new THREE.CylinderGeometry(0.45, 0.45, 0.18, 16), red, 0, 1.2, -1.15).rotation.x = Math.PI/2;
    addMesh(g, new THREE.CylinderGeometry(0.2, 0.2, 0.2, 16), new THREE.MeshLambertMaterial({color:0xf3d97a}), 0, 1.2, -1.1).rotation.x = Math.PI/2;
    // 靶架
    addMesh(g, new THREE.CylinderGeometry(0.06,0.06,2.4,5), wood, 0, 1.2, -1.3);
    addMesh(g, new THREE.BoxGeometry(1.4,0.1,0.1), wood, 0, 2.3, -1.25);
    // 棚架
    addMesh(g, new THREE.ConeGeometry(2.0, 1.2, 4), new THREE.MeshLambertMaterial({color:0x4a6a3a}), 0, 2.2, 0.8);
    [[-1.5,1.5],[1.5,1.5],[-1.5,0.1],[1.5,0.1]].forEach(p => {
      addMesh(g, new THREE.CylinderGeometry(0.08,0.08,2.2,5), wood, p[0],1.1,p[1]);
    });
    // 箭矢架
    addMesh(g, new THREE.BoxGeometry(0.6,0.8,0.3), wood, 1.4, 0.4, 1.2);
    for (let i = 0; i < 5; i++) {
      addMesh(g, new THREE.CylinderGeometry(0.015,0.015,0.6,3), new THREE.MeshLambertMaterial({color:0x3a2a1a}), 1.4+(i-2)*0.08, 0.9, 1.2);
      addMesh(g, new THREE.ConeGeometry(0.02,0.08,3), new THREE.MeshLambertMaterial({color:0x888888}), 1.4+(i-2)*0.08, 1.22, 1.2);
    }
    return g;
  }

  /** 铁匠铺：熔炉 + 铁砧 + 烟囱 */
  function buildSmithyBldg(lv) {
    const g = new THREE.Group();
    const stone = new THREE.MeshLambertMaterial({ color: 0x7a7060 });
    const wood = new THREE.MeshLambertMaterial({ color: 0x6b4a2a });
    const iron = new THREE.MeshLambertMaterial({ color: 0x4a4a52 });
    const s = 1 + (lv || 0) * 0.1;
    // 石基
    addMesh(g, new THREE.BoxGeometry(3.0 * s, 0.4 * s, 2.8 * s), stone, 0, 0.2 * s, 0);
    // 木棚
    addMesh(g, new THREE.BoxGeometry(2.8 * s, 1.6 * s, 2.6 * s), wood, 0, 1.2 * s, 0);
    addMesh(g, new THREE.ConeGeometry(2.2 * s, 1.0 * s, 4), new THREE.MeshLambertMaterial({ color: 0x4a3a22 }), 0, 2.5 * s, 0);
    // 烟囱
    addMesh(g, new THREE.CylinderGeometry(0.28, 0.32, 1.8, 6), stone, -0.9 * s, 2.4 * s, -0.6 * s);
    // 熔炉火光
    const fire = addMesh(g, new THREE.SphereGeometry(0.22, 6, 5), new THREE.MeshBasicMaterial({ color: 0xff7a22 }), 0.6 * s, 0.9 * s, 0.6 * s);
    fire.userData.animated = true;
    fire.userData.phase = Math.random() * 6;
    g.userData.fire = fire;
    // 铁砧
    addMesh(g, new THREE.BoxGeometry(0.6, 0.4, 0.5), iron, 0.9 * s, 0.6 * s, -0.4 * s);
    addMesh(g, new THREE.BoxGeometry(0.5, 0.3, 0.4), iron, 0.9 * s, 0.95 * s, -0.4 * s);
    return g;
  }

  /** 粮田：农田 + 稻穗 + 稻草人 */
  function buildFarmFieldBldg(lv) {
    const g = new THREE.Group();
    const s = 1 + (lv || 0) * 0.08;
    // 田埂底座（深棕土壤）
    addMesh(g, new THREE.BoxGeometry(3.2 * s, 0.15, 3.2 * s), new THREE.MeshLambertMaterial({ color: 0x5a3a1a }), 0, 0.08, 0);
    // 农田分垄（金色稻穗行）
    const cropColor = 0xd4a73a;
    const cropMat = new THREE.MeshLambertMaterial({ color: cropColor });
    const rows = 3 + (lv || 0);
    for (let i = 0; i < rows; i++) {
      const z = -1.2 * s + (i / Math.max(1, rows - 1)) * 2.4 * s;
      // 稻穗垄
      addMesh(g, new THREE.BoxGeometry(2.8 * s, 0.35, 0.35), cropMat, 0, 0.28, z);
      // 稻穗颗粒（小圆球点缀）
      for (let j = 0; j < 4; j++) {
        const x = -1.2 * s + j * 0.8 * s;
        addMesh(g, new THREE.SphereGeometry(0.12, 5, 4), new THREE.MeshLambertMaterial({ color: shade(cropColor, 0.15) }), x, 0.48, z);
      }
    }
    // 稻草人
    const strawMat = new THREE.MeshLambertMaterial({ color: 0xc8a04a });
    addMesh(g, new THREE.CylinderGeometry(0.06, 0.06, 1.8, 5), strawMat, 0, 0.98, 0);   // 杆
    addMesh(g, new THREE.CylinderGeometry(0.06, 0.06, 1.0, 5), strawMat, 0, 1.3, 0);   // 横杆
    const cross = addMesh(g, new THREE.CylinderGeometry(0.06, 0.06, 0.9, 5), strawMat, 0, 1.3, 0);
    cross.rotation.z = Math.PI / 2;
    addMesh(g, new THREE.SphereGeometry(0.18, 6, 5), new THREE.MeshLambertMaterial({ color: 0x8a6a3a }), 0, 1.9, 0);   // 头
    // 稻草人帽子（圆锥）
    addMesh(g, new THREE.ConeGeometry(0.3, 0.25, 6), new THREE.MeshLambertMaterial({ color: 0xb8942a }), 0, 2.05, 0);
    return g;
  }

  /** 野怪模型（中立生物 · bandit/wolf/tiger/bear/spider/boar/bandit_chief）
   *  动物类野怪（狼/虎/熊/蛛/猪）复用 js/models/animals/ 写实动物素材，
   *  人形山贼（bandit/bandit_chief）复用 js/models/soldiers/bandit.js 士兵素材，
   *  其余未知类型统一使用默认野怪模型 */
  function buildMonster(type) {
    // 动物类野怪：优先使用已制作好的动物素材
    var animalDef = (typeof SG !== 'undefined' && SG.ANIMAL_MODELS) ? SG.ANIMAL_MODELS.get(type) : null;
    if (animalDef && typeof animalDef.fn === 'function') {
      var ag = animalDef.fn({});
      // 目标体长（与旧野怪模型尺寸相当）
      var animalTarget = {
        wolf: 1.0, tiger: 1.3, bear: 1.7, spider: 0.7, boar: 1.2,
        leopard: 1.2, lion: 1.4, elephant: 2.8, white_tiger: 1.6,
        black_tortoise: 2.2, vermilion_bird: 1.6, azure_dragon: 2.6
      };
      var tg = animalTarget[type] || 1.2;
      // 按包围盒最长水平尺寸归一化
      var abox = new THREE.Box3().setFromObject(ag);
      var asize = new THREE.Vector3();
      abox.getSize(asize);
      var along = Math.max(asize.x, asize.z);
      if (along > 0.001) ag.scale.multiplyScalar(tg / along);
      // 脚底对齐地面
      var aminY = abox.min.y * (tg / along);
      ag.position.y = -aminY;
      return ag;
    }

    // 山贼类野怪：优先使用士兵素材（js/models/soldiers/bandit.js）
    var soldierDef = (typeof SG !== 'undefined' && SG.SOLDIER_MODELS) ? SG.SOLDIER_MODELS.get(type) : null;
    if (soldierDef && typeof soldierDef.fn === 'function') return soldierDef.fn({});

    // 默认野怪：统一简易绿皮怪物（未匹配到动物/山贼素材时的兜底）
    const g = new THREE.Group();
    const col = 0x4a7a3a;
    const mat = new THREE.MeshLambertMaterial({ color: col });
    const dark = new THREE.MeshLambertMaterial({ color: shade(col, -0.3) });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffcc22 });
    addMesh(g, new THREE.SphereGeometry(0.28, 8, 6), mat, 0, 1.55, 0);          // 头
    addMesh(g, new THREE.ConeGeometry(0.12, 0.3, 4), dark, 0, 1.85, 0);          // 独角
    addMesh(g, new THREE.BoxGeometry(0.45, 0.65, 0.28), mat, 0, 1.05, 0);        // 身
    addMesh(g, new THREE.BoxGeometry(0.13, 0.5, 0.13), mat, 0.3, 1.05, 0);       // 右臂
    addMesh(g, new THREE.BoxGeometry(0.13, 0.5, 0.13), mat, -0.3, 1.05, 0);      // 左臂
    addMesh(g, new THREE.BoxGeometry(0.17, 0.55, 0.17), dark, 0.12, 0.27, 0);    // 右腿
    addMesh(g, new THREE.BoxGeometry(0.17, 0.55, 0.17), dark, -0.12, 0.27, 0);   // 左腿
    addMesh(g, new THREE.SphereGeometry(0.05, 6, 5), eyeMat, 0.1, 1.62, 0.26);   // 眼
    addMesh(g, new THREE.SphereGeometry(0.05, 6, 5), eyeMat, -0.1, 1.62, 0.26);
    return g;
  }

  /** 中立基地主城：木石结构，绿色旗帜（区分玩家蓝色与敌方红色） */
  function buildNeutralTownHall(lv) {
    const g = new THREE.Group();
    const stone = new THREE.MeshLambertMaterial({ color: 0x8a7a6a });
    const dark = new THREE.MeshLambertMaterial({ color: 0x5a4a3a });
    const wood = new THREE.MeshLambertMaterial({ color: 0x7a5a3a });
    const s = 1 + (lv || 0) * 0.1;
    // 主体（略小于玩家主城）
    addMesh(g, new THREE.BoxGeometry(3.4 * s, 2.8 * s, 3.0 * s), stone, 0, 1.4 * s, 0);
    addMesh(g, new THREE.BoxGeometry(3.8 * s, 0.4 * s, 3.4 * s), dark, 0, 3.0 * s, 0);
    // 双塔
    [-1.4 * s, 1.4 * s].forEach(x => {
      addMesh(g, new THREE.BoxGeometry(1.2 * s, 3.8 * s, 1.2 * s), stone, x, 1.9 * s, -1.2 * s);
      addMesh(g, new THREE.ConeGeometry(0.85 * s, 1.0 * s, 4), dark, x, 4.3 * s, -1.2 * s);
    });
    // 木门
    addMesh(g, new THREE.BoxGeometry(1.2 * s, 1.8 * s, 0.2 * s), wood, 0, 0.9 * s, 1.5 * s);
    // 绿色旗帜（中立色）
    const flag = buildBanner(0x3a8a3a, '中');
    flag.position.set(0, 3.0 * s, 0);
    flag.scale.setScalar(s);
    g.add(flag);
    g.userData.cloth = flag.userData.cloth;
    return g;
  }

  /** 中立基地守卫士兵（绿色阵营） */
  function buildNeutralSoldier(type, color) {
    const cfg = { soldier: { color: 0x3a7a3a, scale: 1.0 }, elite: { color: 0x2a5a2a, scale: 1.15 } };
    const c = cfg[type] || cfg.soldier;
    const g = buildHumanoid({ color: color || c.color, isEnemy: false });
    g.scale.setScalar(c.scale);
    g.userData.isNeutral = true;
    return g;
  }

  /** 基地进攻敌人：简化红衣敌兵（type: soldier/elite/brute/archer） */
  function buildBaseEnemy(type) {
    const cfg = {
      soldier: { color: 0xc43a2a, scale: 1.0 },
      elite:   { color: 0xa22a1a, scale: 1.15 },
      brute:   { color: 0x6a1a1a, scale: 1.5 },
      archer:  { color: 0xb03040, scale: 1.0 }   // 远程弓兵：红色调
    };
    const c = cfg[type] || cfg.soldier;
    // 弓兵传入 unitClass:'gongbing' 以生成持弓造型（含箭袋）
    const uc = (type === 'archer') ? 'gongbing' : null;
    const g = buildHumanoid({ color: c.color, isEnemy: true, unitClass: uc });
    g.scale.setScalar(c.scale);
    g.userData.isBaseEnemy = true;
    return g;
  }

  /** 空地块标记：半透明圆台 + 旗帜 */
  function buildPlotMarker(label) {
    const g = new THREE.Group();
    const mat = new THREE.MeshLambertMaterial({ color: 0xd4af5a, transparent: true, opacity: 0.35 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.8, 0.15, 12), mat);
    base.position.y = 0.08;
    g.add(base);
    // 旗杆
    const pole = addMesh(g, new THREE.CylinderGeometry(0.04, 0.04, 2.0, 5), new THREE.MeshLambertMaterial({color:0x5a3c22}), 0, 1.0, 0);
    const flag = addMesh(g, new THREE.PlaneGeometry(0.7, 0.45), new THREE.MeshLambertMaterial({color:0xd4af5a, side: THREE.DoubleSide}), 0.37, 1.6, 0);
    flag.userData.animated = true;
    flag.userData.phase = 0;
    g.userData.cloth = flag;
    g.userData.isPlot = true;
    return g;
  }

  /** 农民：采集经济单位（完整几何由 js/models/soldiers/farmer.js 独立绘制，此处仅作调度）
   *  素材未加载时兜底为简化人形 + 镰刀 */
  function buildFarmer(color) {
    var def = (typeof SG !== 'undefined' && SG.SOLDIER_MODELS) ? SG.SOLDIER_MODELS.get('farmer') : null;
    if (def && typeof def.fn === 'function') return def.fn({ color: color || 0x8a6a3a });
    var g = buildHumanoid({ color: color || 0x8a6a3a, weapon: 'sickle' });
    g.scale.setScalar(0.85);
    g.userData.isFarmer = true;
    return g;
  }

  /** 传送阵建筑（圆形法阵 + 发光符文 + 旋转光圈） */
  function buildPortalBldg(lv) {
    const g = new THREE.Group();
    const stoneMat = new THREE.MeshLambertMaterial({ color: 0x4a4a6a });
    const glowMat = new THREE.MeshBasicMaterial({ color: 0x6a8aff, transparent: true, opacity: 0.6 });
    const runeMat = new THREE.MeshBasicMaterial({ color: 0xaaccff, transparent: true, opacity: 0.85 });
    // 石质底座（八边形）
    const base = addMesh(g, new THREE.CylinderGeometry(2.2, 2.5, 0.4, 8), stoneMat, 0, 0.2, 0);
    // 法阵内圈（发光圆盘）
    addMesh(g, new THREE.CircleGeometry(1.8, 32), glowMat, 0, 0.42, 0, -Math.PI / 2, 0, 0);
    // 旋转光圈（外环）
    const ring = addMesh(g, new THREE.RingGeometry(1.5, 1.9, 32), runeMat, 0, 0.43, 0, -Math.PI / 2, 0, 0);
    ring.userData.isPortalRing = true;   // 标记为旋转光圈（动画用）
    // 四角符文柱
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const px = Math.cos(a) * 2.0, pz = Math.sin(a) * 2.0;
      addMesh(g, new THREE.BoxGeometry(0.25, 1.2, 0.25), stoneMat, px, 0.6, pz);
      // 柱顶发光晶体
      addMesh(g, new THREE.OctahedronGeometry(0.18), glowMat, px, 1.35, pz);
    }
    // 中心光柱（半透明）
    addMesh(g, new THREE.CylinderGeometry(0.15, 0.3, 2.5, 8), new THREE.MeshBasicMaterial({ color: 0x88aaff, transparent: true, opacity: 0.3 }), 0, 1.5, 0);
    return g;
  }

  /** 城门：石质门框 + 木质大门（可通行，高 HP 防御） */
  function buildGateBldg(lv) {
    const g = new THREE.Group();
    const stoneMat = new THREE.MeshLambertMaterial({ color: 0x9a9080 });
    const darkMat = new THREE.MeshLambertMaterial({ color: 0x6a6250 });
    const woodMat = new THREE.MeshLambertMaterial({ color: 0x6b4a2a });
    const metalMat = new THREE.MeshLambertMaterial({ color: 0x8a8f98 });
    const s = 1 + (lv || 0) * 0.06;
    const gateW = 4.0, gateH = 3.0 * s, pierW = 0.8;
    // 左右门柱（石墩）
    addMesh(g, new THREE.BoxGeometry(pierW, gateH, pierW + 0.4), stoneMat, -(gateW / 2 + pierW / 2), gateH / 2, 0);
    addMesh(g, new THREE.BoxGeometry(pierW, gateH, pierW + 0.4), stoneMat, (gateW / 2 + pierW / 2), gateH / 2, 0);
    // 门柱顶部装饰
    addMesh(g, new THREE.BoxGeometry(pierW + 0.2, 0.3, pierW + 0.6), darkMat, -(gateW / 2 + pierW / 2), gateH + 0.15, 0);
    addMesh(g, new THREE.BoxGeometry(pierW + 0.2, 0.3, pierW + 0.6), darkMat, (gateW / 2 + pierW / 2), gateH + 0.15, 0);
    // 横梁（门楣）
    addMesh(g, new THREE.BoxGeometry(gateW + pierW * 2, 0.5, 0.6), stoneMat, 0, gateH + 0.1, 0);
    // 木质大门（两扇，中间留缝隙）
    const doorW = gateW / 2 - 0.1;
    addMesh(g, new THREE.BoxGeometry(doorW, gateH - 0.3, 0.15), woodMat, -doorW / 2 - 0.05, gateH / 2 - 0.1, 0);
    addMesh(g, new THREE.BoxGeometry(doorW, gateH - 0.3, 0.15), woodMat, doorW / 2 + 0.05, gateH / 2 - 0.1, 0);
    // 门钉（金属装饰）
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        addMesh(g, new THREE.CylinderGeometry(0.06, 0.06, 0.05, 6), metalMat,
          -doorW / 2 - 0.05 - doorW * 0.25 + c * doorW * 0.25, gateH * 0.3 + r * gateH * 0.2, 0.1, Math.PI / 2);
        addMesh(g, new THREE.CylinderGeometry(0.06, 0.06, 0.05, 6), metalMat,
          doorW / 2 + 0.05 + doorW * 0.25 - c * doorW * 0.25, gateH * 0.3 + r * gateH * 0.2, 0.1, Math.PI / 2);
      }
    }
    // 城垛（门楣上方）
    for (let i = -1; i <= 1; i++) {
      addMesh(g, new THREE.BoxGeometry(0.6, 0.4, 0.5), stoneMat, i * 1.2, gateH + 0.5, 0);
    }
    return g;
  }

  /* ============ 地形装饰元素 ============ */

  /** 丛林树：粗壮树干 + 宽阔掌状树冠（热带丛林风格） */
  function buildJungleTree() {
    const g = new THREE.Group();
    const trunkMat = new THREE.MeshLambertMaterial({ color: 0x4a3820 });
    const leafMat = new THREE.MeshLambertMaterial({ color: 0x2d5e2a });
    const leafMat2 = new THREE.MeshLambertMaterial({ color: 0x3a7035 });
    const s = 1.2 + Math.random() * 0.8;
    // 粗壮弯曲树干
    addMesh(g, new THREE.CylinderGeometry(0.18 * s, 0.28 * s, 1.8 * s, 6), trunkMat, 0, 0.9 * s, 0);
    // 宽阔的掌状树冠（多个扁球体向外伸展）
    const crownY = 2.0 * s;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const r = 0.8 * s;
      const m = addMesh(g, new THREE.SphereGeometry(0.7 * s, 7, 5), i % 2 ? leafMat : leafMat2,
        Math.cos(a) * r, crownY + Math.sin(a) * 0.3 * s, Math.sin(a) * r);
      m.scale.set(1, 0.6, 1);
    }
    // 顶部冠盖
    addMesh(g, new THREE.SphereGeometry(0.9 * s, 7, 5), leafMat, 0, crownY + 0.5 * s, 0);
    // 气根（丛林特征）
    if (Math.random() < 0.5) {
      const ra = Math.random() * Math.PI * 2;
      addMesh(g, new THREE.CylinderGeometry(0.04, 0.06, 1.2 * s, 4), trunkMat,
        Math.cos(ra) * 0.3 * s, 0.6 * s, Math.sin(ra) * 0.3 * s);
    }
    return g;
  }

  /** 丛林灌木：低矮密集灌木丛（填充丛林地面） */
  function buildJungleBush() {
    const g = new THREE.Group();
    const bushMat = new THREE.MeshLambertMaterial({ color: 0x2d5520 });
    const berryMat = new THREE.MeshLambertMaterial({ color: 0x8a2030 });
    const s = 0.6 + Math.random() * 0.5;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      addMesh(g, new THREE.SphereGeometry(0.4 * s, 6, 4), bushMat,
        Math.cos(a) * 0.3 * s, 0.3 * s, Math.sin(a) * 0.3 * s);
    }
    // 零星红色浆果
    if (Math.random() < 0.4) {
      addMesh(g, new THREE.SphereGeometry(0.06, 4, 3), berryMat,
        (Math.random() - 0.5) * 0.4, 0.4, (Math.random() - 0.5) * 0.4);
    }
    return g;
  }

  return {
    // 共享底层工具：供各独立素材文件通过 SG.MODELS 引用
    shade: shade,
    pivot: pivot,
    addMesh: addMesh,
    buildHumanoid: buildHumanoid,
    buildHero: buildHero,
    buildTent: buildTent,
    buildBanner: buildBanner,
    buildCart: buildCart,
    buildRecon: buildRecon,
    buildTree: buildTree,
    buildFloweringTree: buildFloweringTree,
    buildRedMaple: buildRedMaple,
    buildGinkgo: buildGinkgo,
    buildWillow: buildWillow,
    buildRock: buildRock,
    buildGround: buildGround,
    groundHeightAt: groundHeightAt,
    buildStableBldg: buildStableBldg,
    buildRangeBldg: buildRangeBldg,
    buildSmithyBldg: buildSmithyBldg,
    buildFarmFieldBldg: buildFarmFieldBldg,
    buildMonster: buildMonster,
    buildBaseEnemy: buildBaseEnemy,
    buildPlotMarker: buildPlotMarker,
    buildFarmer: buildFarmer,
    buildPortalBldg: buildPortalBldg,
    buildGateBldg: buildGateBldg,
    buildNeutralTownHall: buildNeutralTownHall,
    buildNeutralSoldier: buildNeutralSoldier,
    buildJungleTree: buildJungleTree,
    buildJungleBush: buildJungleBush
  };
})();
