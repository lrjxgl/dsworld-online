/**
 * 动物素材：蜘蛛（写实微距风格重绘版）
 * 形象：头胸部+腹部两节、八条节肢腿、多只眼睛、尖螯、触肢、腹部斑纹
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'spider',
  name: '蜘蛛',
  category: '动物',
  description: '大蜘蛛：头胸+腹部两节、八条节肢腿、多目、尖螯。',
  use: '森林/洞窟 · 爬虫 · 蛛网场景',
  flat: false,
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(1.8); // 体型缩放：巨蛛，体型可观

    // ========== 自包含底层工具 ==========
    function addMesh(parent, geo, mat, x, y, z, rx, ry, rz) {
      var m = new THREE.Mesh(geo, mat);
      m.position.set(x || 0, y || 0, z || 0);
      if (rx) m.rotation.x = rx;
      if (ry) m.rotation.y = ry;
      if (rz) m.rotation.z = rz;
      parent.add(m);
      return m;
    }
    function sph(parent, r, mat, x, y, z, sx, sy, sz) {
      var m = addMesh(parent, new THREE.SphereGeometry(r, 20, 16), mat, x, y, z);
      m.scale.set(sx || 1, sy || 1, sz || 1);
      return m;
    }
    function cyl(parent, rTop, rBot, h, seg, mat, x, y, z, rx, ry, rz) {
      return addMesh(parent, new THREE.CylinderGeometry(rTop, rBot, h, seg), mat, x, y, z, rx, ry, rz);
    }

    // ========== 材质 ==========
    var bodyDark  = new THREE.MeshLambertMaterial({ color: 0x1a1410 }); // 深黑褐主体
    var bodyMid   = new THREE.MeshLambertMaterial({ color: 0x2e2218 }); // 中褐过渡
    var abdomen   = new THREE.MeshLambertMaterial({ color: 0x3d2b1e }); // 腹部微棕光泽
    var pattern   = new THREE.MeshLambertMaterial({ color: 0x0e0a06 }); // 腹部深色斑纹
    var eyeMat    = new THREE.MeshBasicMaterial({ color: 0xcc1818 });   // 暗红目
    var eyeGlow   = new THREE.MeshBasicMaterial({ color: 0xff3030 });   // 亮红高光
    var fangMat   = new THREE.MeshLambertMaterial({ color: 0x5c3a18 }); // 螯牙
    var legJoint  = new THREE.MeshLambertMaterial({ color: 0x221a12 }); // 腿部关节色
    var palpMat   = new THREE.MeshLambertMaterial({ color: 0x2a1e14 }); // 触肢

    // ========== 腹部（后段，+Z朝前）==========
    // 主腹体 - 更饱满的椭圆
    sph(g, 0.44, abdomen, 0, 0.30, -0.38, 1.0, 1.08, 1.30);
    // 腹部前端过渡球
    sph(g, 0.22, bodyMid, 0, 0.30, -0.08, 1.0, 0.95, 0.9);

    // 腹部背面斑纹（三道V形/菱形标记）
    for (var k = 0; k < 3; k++) {
      var pz = -0.15 - k * 0.22;
      var ps = 1.0 - k * 0.15;
      // 中央斑
      sph(g, 0.055 * ps, pattern, 0, 0.38 + k * 0.01, pz, 1.2, 0.35, 1.0);
      // 侧斑点对称
      sph(g, 0.03 * ps, pattern, -0.08 * ps, 0.36, pz + 0.02, 1, 0.3, 0.8);
      sph(g, 0.03 * ps, pattern,  0.08 * ps, 0.36, pz + 0.02, 1, 0.3, 0.8);
    }

    // 腹部末端纺器小突起
    sph(g, 0.06, bodyDark, 0, 0.22, -0.72, 1, 0.7, 1);
    sph(g, 0.03, bodyDark, -0.03, 0.20, -0.76, 1, 0.6, 1);
    sph(g, 0.03, bodyDark,  0.03, 0.20, -0.76, 1, 0.6, 1);

    // ========== 头胸部（前段）==========
    sph(g, 0.21, bodyDark, 0, 0.30, 0.30, 1.05, 0.92, 1.05);
    // 头胸部背甲高光区
    sph(g, 0.12, bodyMid, 0, 0.38, 0.30, 1.0, 0.5, 0.9);

    // ========== 头部 + 眼睛 ==========
    // 头部基座
    sph(g, 0.115, bodyDark, 0, 0.33, 0.50, 1.0, 0.88, 1.0);

    // 前排4只大眼（弧形排列）
    addMesh(g, new THREE.SphereGeometry(0.038, 8, 6), eyeMat, -0.065, 0.37, 0.58);
    addMesh(g, new THREE.SphereGeometry(0.038, 8, 6), eyeMat,  0.065, 0.37, 0.58);
    addMesh(g, new THREE.SphereGeometry(0.032, 8, 6), eyeMat, -0.025, 0.355, 0.60);
    addMesh(g, new THREE.SphereGeometry(0.032, 8, 6), eyeMat,  0.025, 0.355, 0.60);
    // 前排眼睛高光点
    addMesh(g, new THREE.SphereGeometry(0.012, 6, 4), eyeGlow, -0.065, 0.385, 0.61);
    addMesh(g, new THREE.SphereGeometry(0.012, 6, 4), eyeGlow,  0.065, 0.385, 0.61);

    // 中排2只侧眼
    addMesh(g, new THREE.SphereGeometry(0.024, 6, 5), eyeMat, -0.105, 0.37, 0.52);
    addMesh(g, new THREE.SphereGeometry(0.024, 6, 5), eyeMat,  0.105, 0.37, 0.52);

    // 后排2只小眼
    addMesh(g, new THREE.SphereGeometry(0.018, 5, 4), eyeMat, -0.09, 0.39, 0.46);
    addMesh(g, new THREE.SphereGeometry(0.018, 5, 4), eyeMat,  0.09, 0.39, 0.46);

    // ========== 螯肢（尖牙）==========
    // 螯基
    sph(g, 0.04, fangMat, -0.045, 0.27, 0.58, 1, 0.9, 1.1);
    sph(g, 0.04, fangMat,  0.045, 0.27, 0.58, 1, 0.9, 1.1);
    // 螯牙（弯曲感用两段锥体模拟）
    var fangL1 = cyl(g, 0.032, 0.018, 0.10, 6, fangMat, -0.048, 0.20, 0.62, 0.5, 0, 0.1);
    var fangR1 = cyl(g, 0.032, 0.018, 0.10, 6, fangMat,  0.048, 0.20, 0.62, 0.5, 0, -0.1);
    var fangL2 = cyl(g, 0.018, 0.005, 0.08, 5, fangMat, -0.042, 0.14, 0.66, 0.9, 0, 0.05);
    var fangR2 = cyl(g, 0.018, 0.005, 0.08, 5, fangMat,  0.042, 0.14, 0.66, 0.9, 0, -0.05);

    // ========== 触肢（头前一对短小附肢）==========
    // 每侧三段：基节+转节+跗节
    function buildPalp(xSign) {
      var pg = new THREE.Group();
      pg.position.set(xSign * 0.06, 0.28, 0.54);
      pg.rotation.set(0.4, xSign * -0.3, xSign * 0.15);
      g.add(pg);
      cyl(pg, 0.028, 0.024, 0.10, 6, palpMat, 0, 0, 0.04, Math.PI / 2, 0, 0);
      sph(pg, 0.026, legJoint, 0, 0, 0.09, 1, 1, 1);
      cyl(pg, 0.022, 0.016, 0.08, 6, palpMat, 0, -0.01, 0.14, Math.PI / 2 + 0.3, 0, 0);
      sph(pg, 0.018, palpMat, 0, -0.02, 0.19, 1, 0.8, 1);
    }
    buildPalp(-1);
    buildPalp(1);

    // ========== 八条节肢腿 ==========
    // 每条腿四段：基节(coxa)+股节(femur)+膝节(patella)+胫节(tibia)+跗节(tarsus)
    // 通过多层弯折模拟真实蜘蛛腿部姿态
    function buildLeg(xSign, index, zBase, lenScale, yawAngle, elevAngle) {
      var legGroup = new THREE.Group();
      legGroup.position.set(xSign * 0.16, 0.32, zBase);
      legGroup.rotation.y = yawAngle;
      g.add(legGroup);

      var femLen  = 0.28 * lenScale;
      var tibLen  = 0.30 * lenScale;
      var tarLen  = 0.14 * lenScale;
      var thick   = 0.032 * lenScale;

      // 基节（短粗，连接身体）
      cyl(legGroup, thick * 1.1, thick * 0.9, 0.06, 6, legJoint,
        xSign * 0.03, 0.02, 0, 0, 0, xSign * -0.3);

      // 股节（向外上方伸展）
      var femur = cyl(legGroup, thick, thick * 0.75, femLen, 6, bodyDark,
        xSign * femLen * 0.38, 0.12, 0, 0, 0, xSign * -elevAngle);

      // 膝关节球
      sph(legGroup, thick * 0.85, legJoint,
        xSign * femLen * 0.72, 0.18, 0, 1, 1, 1);

      // 胫节（向下外折回）
      var tibia = cyl(legGroup, thick * 0.75, thick * 0.5, tibLen, 6, bodyMid,
        xSign * femLen * 0.72 + xSign * tibLen * 0.28, 0.02, 0,
        0.2, 0, xSign * 0.35);

      // 胫跗关节
      sph(legGroup, thick * 0.55, legJoint,
        xSign * (femLen * 0.72 + tibLen * 0.48), -0.10, 0, 1, 1, 1);

      // 跗节（细，着地）
      cyl(legGroup, thick * 0.5, thick * 0.15, tarLen, 5, bodyDark,
        xSign * (femLen * 0.72 + tibLen * 0.48 + tarLen * 0.2), -0.22, 0,
        0.6, 0, xSign * 0.15);

      // 脚尖
      sph(legGroup, thick * 0.2, bodyDark,
        xSign * (femLen * 0.72 + tibLen * 0.48 + tarLen * 0.35), -0.30, 0, 1, 0.7, 1);
    }

    // 第1对腿（最前，朝前外方，最长）
    buildLeg(-1, 0,  0.38, 1.15, -0.35, 0.65);
    buildLeg( 1, 0,  0.38, 1.15,  0.35, 0.65);

    // 第2对腿（朝侧前方）
    buildLeg(-1, 1,  0.22, 1.08, -0.12, 0.58);
    buildLeg( 1, 1,  0.22, 1.08,  0.12, 0.58);

    // 第3对腿（朝侧后方，最短）
    buildLeg(-1, 2, -0.08, 0.95,  0.18, 0.55);
    buildLeg( 1, 2, -0.08, 0.95, -0.18, 0.55);

    // 第4对腿（最后，朝后外方）
    buildLeg(-1, 3, -0.35, 1.02,  0.40, 0.60);
    buildLeg( 1, 3, -0.35, 1.02, -0.40, 0.60);

    return g;
  }
});