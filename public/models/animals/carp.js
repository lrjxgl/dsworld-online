/**
 * 动物素材：鲤鱼（红色锦鲤重绘版）
 * 形象：红色锦鲤——纺锤鱼身、分叉尾鳍、背鳍/胸鳍/腹鳍/臀鳍、鳞光饱满、唇须
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'carp',
  name: '鲤鱼',
  category: '动物',
  description: '红色锦鲤：纺锤鱼身、分叉尾鳍、背鳍/胸鳍、鳞光饱满。',
  use: '水景/池塘 · 鱼类 · 吉祥',
  flat: false,
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(0.9); // 体型缩放：锦鲤小于人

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

    // ========== 材质（红色锦鲤配色）==========
    var bodyRed     = new THREE.MeshLambertMaterial({ color: 0xcc2222 }); // 正红主体
    var bodyDeepRed = new THREE.MeshLambertMaterial({ color: 0x8b1515 }); // 深红背部
    var bellyWhite  = new THREE.MeshLambertMaterial({ color: 0xf5e6d0 }); // 乳白腹部
    var finRed      = new THREE.MeshLambertMaterial({ color: 0xd93a3a, transparent: true, opacity: 0.85 }); // 半透红鳍
    var finEdge     = new THREE.MeshLambertMaterial({ color: 0xaa1818 }); // 鳍边深色
    var eyeBlack    = new THREE.MeshBasicMaterial({ color: 0x0a0a0a });   // 瞳仁
    var eyeRing     = new THREE.MeshBasicMaterial({ color: 0xf0d060 });   // 金色眼环
    var barbMat     = new THREE.MeshLambertMaterial({ color: 0xe8c8a0 }); // 须色
    var scaleSheen  = new THREE.MeshLambertMaterial({ color: 0xdd4444 }); // 鳞片光泽层

    // ========== 身体（纺锤形，头朝 +Z）==========
    // 主体
    sph(g, 0.36, bodyRed, 0, 0, 0, 1.0, 0.82, 1.55);
    // 鳞片光泽层（略大于主体，营造鳞光感）
    sph(g, 0.34, scaleSheen, 0, 0.02, 0.05, 0.95, 0.7, 1.4);
    // 深红背脊
    sph(g, 0.32, bodyDeepRed, 0, 0.12, -0.05, 0.88, 0.48, 1.35);
    // 乳白腹部
    sph(g, 0.31, bellyWhite, 0, -0.12, 0.06, 0.88, 0.45, 1.3);
    // 尾柄（渐细过渡）
    sph(g, 0.16, bodyRed, 0, 0, -0.92, 0.75, 0.65, 1.1);
    sph(g, 0.10, bodyDeepRed, 0, 0.04, -0.92, 0.7, 0.4, 0.9);

    // ========== 头部 ==========
    // 头颅
    sph(g, 0.26, bodyRed, 0, 0.02, 0.74, 1.02, 0.92, 1.12);
    // 吻部（微钝圆）
    sph(g, 0.15, bodyRed, 0, 0.0, 1.08, 1.0, 0.85, 1.25);
    // 嘴（可伸缩口裂）
    addMesh(g, new THREE.BoxGeometry(0.12, 0.055, 0.07), bellyWhite, 0, -0.05, 1.22);
    // 下唇
    sph(g, 0.05, bellyWhite, 0, -0.07, 1.18, 1.2, 0.6, 1.0);

    // 眼睛（金环+黑瞳）
    function addEye(xSign) {
      addMesh(g, new THREE.SphereGeometry(0.048, 8, 6), eyeRing, xSign * 0.15, 0.10, 0.88);
      addMesh(g, new THREE.SphereGeometry(0.032, 8, 6), eyeBlack, xSign * 0.155, 0.10, 0.91);
      // 高光点
      addMesh(g, new THREE.SphereGeometry(0.010, 5, 4),
        new THREE.MeshBasicMaterial({ color: 0xffffff }),
        xSign * 0.14, 0.12, 0.93);
    }
    addEye(-1);
    addEye(1);

    // 鳃盖（弧形隆起）
    sph(g, 0.12, bodyDeepRed, -0.19, 0.02, 0.58, 0.35, 1.05, 0.65);
    sph(g, 0.12, bodyDeepRed,  0.19, 0.02, 0.58, 0.35, 1.05, 0.65);
    // 鳃裂线
    cyl(g, 0.005, 0.005, 0.18, 4, bodyDeepRed, -0.20, 0.0, 0.52, 0, 0, 0.15);
    cyl(g, 0.005, 0.005, 0.18, 4, bodyDeepRed,  0.20, 0.0, 0.52, 0, 0, -0.15);

    // 唇须（鲤鱼特征：两对，上长下短）
    // 上须（较长，向前外弯）
    cyl(g, 0.009, 0.004, 0.32, 4, barbMat, -0.11, -0.04, 1.18, 0.25, 0, 0.35);
    cyl(g, 0.009, 0.004, 0.32, 4, barbMat,  0.11, -0.04, 1.18, 0.25, 0, -0.35);
    // 下须（较短）
    cyl(g, 0.007, 0.003, 0.18, 4, barbMat, -0.08, -0.08, 1.14, 0.5, 0, 0.25);
    cyl(g, 0.007, 0.003, 0.18, 4, barbMat,  0.08, -0.08, 1.14, 0.5, 0, -0.25);

    // ========== 尾鳍（深分叉，双层）==========
    var tailG = new THREE.Group();
    tailG.position.set(0, 0, -1.12);
    g.add(tailG);
    // 尾柄连接片
    sph(tailG, 0.08, finRed, 0, 0, 0.05, 0.6, 0.8, 1.0);
    // 上尾叶（主+边缘）
    addMesh(tailG, new THREE.BoxGeometry(0.04, 0.44, 0.34), finRed, 0, 0.26, 0.18, -0.22, 0, 0);
    addMesh(tailG, new THREE.BoxGeometry(0.02, 0.40, 0.28), finEdge, 0, 0.28, 0.20, -0.25, 0, 0);
    // 下尾叶
    addMesh(tailG, new THREE.BoxGeometry(0.04, 0.44, 0.34), finRed, 0, -0.26, 0.18, 0.22, 0, 0);
    addMesh(tailG, new THREE.BoxGeometry(0.02, 0.40, 0.28), finEdge, 0, -0.28, 0.20, 0.25, 0, 0);
    // 尾鳍中央薄膜
    addMesh(tailG, new THREE.BoxGeometry(0.02, 0.12, 0.20), finRed, 0, 0, 0.12, 0, 0, 0);

    // ========== 背鳍（沿背脊连续鳍条）==========
    // 基底膜
    addMesh(g, new THREE.BoxGeometry(0.03, 0.04, 0.65), finRed, 0, 0.30, -0.05, 0, 0, 0);
    // 鳍条（前高后低）
    for (var d = 0; d < 5; d++) {
      var dz = 0.22 - d * 0.14;
      var dh = 0.20 - d * 0.025;
      addMesh(g, new THREE.ConeGeometry(0.055, dh, 4), finRed, 0, 0.32 + dh * 0.4, dz, 0.1, 0, 0);
    }
    // 背鳍边缘加深
    addMesh(g, new THREE.BoxGeometry(0.015, 0.02, 0.60), finEdge, 0, 0.42, -0.05, 0, 0, 0);

    // ========== 胸鳍（两侧，扇形斜向后下）==========
    function addPectoralFin(xSign) {
      var pfG = new THREE.Group();
      pfG.position.set(xSign * 0.26, -0.02, 0.32);
      pfG.rotation.set(0.15, xSign * 0.3, xSign * -0.55);
      g.add(pfG);
      // 主鳍面
      addMesh(pfG, new THREE.BoxGeometry(0.32, 0.025, 0.24), finRed, xSign * 0.10, 0, 0, 0, 0, 0);
      // 鳍条纹理
      for (var i = 0; i < 4; i++) {
        addMesh(pfG, new THREE.BoxGeometry(0.28, 0.008, 0.015), finEdge,
          xSign * 0.10, 0.01, -0.08 + i * 0.05, 0, 0, 0);
      }
    }
    addPectoralFin(-1);
    addPectoralFin(1);

    // ========== 腹鳍（一对，腹部侧下方）==========
    function addVentralFin(xSign) {
      var vfG = new THREE.Group();
      vfG.position.set(xSign * 0.12, -0.24, -0.10);
      vfG.rotation.set(-0.3, xSign * 0.2, xSign * 0.3);
      g.add(vfG);
      addMesh(vfG, new THREE.BoxGeometry(0.18, 0.02, 0.16), finRed, xSign * 0.05, 0, 0, 0, 0, 0);
    }
    addVentralFin(-1);
    addVentralFin(1);

    // ========== 臀鳍（肛门后方，单鳍）==========
    var analG = new THREE.Group();
    analG.position.set(0, -0.26, -0.50);
    analG.rotation.set(Math.PI + 0.2, 0, 0);
    g.add(analG);
    addMesh(analG, new THREE.BoxGeometry(0.03, 0.16, 0.22), finRed, 0, 0.06, 0, 0, 0, 0);
    // 鳍条
    for (var a = 0; a < 3; a++) {
      addMesh(analG, new THREE.ConeGeometry(0.04, 0.14 - a * 0.02, 4), finRed,
        0, 0.10, -0.06 + a * 0.06, 0, 0, 0);
    }

    return g;
  }
});