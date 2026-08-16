/**
 * 动物素材：斑马
 * 形象：黑白条纹马——白色身体配黑色竖条纹、颈上黑色短鬃、尾尖黑色、腿部有条纹。
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'zebra',
  name: '斑马',
  category: '动物',
  description: '黑白条纹马：白色身体配黑色竖条纹、颈上黑色短鬃、尾尖黑色、腿部有条纹，四足着地。',
  use: '草原 · 野生动物 · 马群',
  flat: false,
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(1.9); // 体型缩放：斑马接近人高

    // 自包含底层工具（不依赖 models.js）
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
      var m = addMesh(parent, new THREE.SphereGeometry(r, 16, 12), mat, x, y, z);
      m.scale.set(sx || 1, sy || 1, sz || 1);
      return m;
    }

    // —— 材质 ——
    var white = new THREE.MeshLambertMaterial({ color: 0xffffff });      // 白色
    var black = new THREE.MeshLambertMaterial({ color: 0x2a2a2a });      // 黑色条纹
    var belly = new THREE.MeshLambertMaterial({ color: 0xf0f0f0 });      // 腹部
    var eye = new THREE.MeshBasicMaterial({ color: 0x1a1208 });          // 眼
    var hoof = new THREE.MeshLambertMaterial({ color: 0x2a2a2a });       // 蹄

    // 条纹辅助：沿身体表面贴扁球/扁盒状黑色竖条纹
    function stripes(parent, mat, list) {
      for (var i = 0; i < list.length; i++) {
        var p = list[i];
        var s = sph(parent, p[3], mat, p[0], p[1], p[2], p[4] || 1, p[5] || 1, p[6] || 1);
        s.rotation.x = 0.1;
      }
    }

    // —— 躯干（马形椭圆体，头朝 +Z）——
    sph(g, 0.6, white, 0, 0.8, 0, 1.0, 0.85, 1.6);
    // 腹部
    sph(g, 0.6, belly, 0, 0.62, 0.08, 0.8, 0.6, 1.4);

    // —— 身体上的黑色竖条纹 ——
    stripes(g, black, [
      [-0.28, 0.85, -0.5, 0.15, 1, 1.4, 1],
      [0.15, 0.9, -0.25, 0.16, 1, 1.4, 1],
      [-0.15, 0.8, 0.0, 0.15, 1, 1.5, 1],
      [0.25, 0.9, 0.3, 0.16, 1, 1.4, 1],
      [-0.28, 0.82, 0.5, 0.14, 1, 1.4, 1],
      [0.1, 0.85, 0.72, 0.15, 1, 1.3, 1],
      [-0.2, 0.75, -0.72, 0.14, 1, 1.3, 1]
    ]);

    // —— 颈（前上方）——
    var neck = addMesh(g, new THREE.CylinderGeometry(0.26, 0.36, 0.7, 10), white, 0, 1.25, 0.75, 0.5, 0, 0);
    // 颈部条纹
    stripes(g, black, [
      [-0.08, 1.25, 0.75, 0.1, 1, 1.6, 1],
      [0.1, 1.42, 0.9, 0.1, 1, 1.6, 1],
      [-0.08, 1.6, 1.02, 0.09, 1, 1.6, 1]
    ]);

    // —— 黑色短鬃（沿颈背）——
    var maneMat = black;
    for (var m = 0; m < 5; m++) {
      var mz = 0.62 + m * 0.14;
      var my = 1.35 + m * 0.13;
      var cone = addMesh(g, new THREE.ConeGeometry(0.05, 0.16, 6), maneMat, 0, my, mz, 0.2, 0, 0);
      cone.rotation.x = 0.3;
    }

    // —— 头（马头，前伸）——
    sph(g, 0.28, white, 0, 1.72, 1.15, 0.9, 0.75, 1.15);
    // 吻部（前伸拉长）
    sph(g, 0.2, white, 0, 1.68, 1.45, 0.85, 0.75, 1.4);
    // 吻部深色
    sph(g, 0.18, black, 0, 1.66, 1.62, 0.8, 0.7, 0.9);
    // 鼻孔
    addMesh(g, new THREE.SphereGeometry(0.025, 6, 4), eye, -0.04, 1.66, 1.78);
    addMesh(g, new THREE.SphereGeometry(0.025, 6, 4), eye, 0.04, 1.66, 1.78);
    // 眼睛
    addMesh(g, new THREE.SphereGeometry(0.05, 8, 6), eye, -0.15, 1.8, 1.35);
    addMesh(g, new THREE.SphereGeometry(0.05, 8, 6), eye, 0.15, 1.8, 1.35);
    // 耳（两个小锥）
    for (var s = -1; s <= 1; s += 2) {
      addMesh(g, new THREE.ConeGeometry(0.05, 0.16, 6), white, s * 0.1, 1.95, 1.12, 0, 0, 0);
    }

    // —— 四条腿（圆柱，带条纹）——
    var legP = [[-0.3, 0.55], [0.3, 0.55], [-0.28, -0.8], [0.28, -0.8]];
    for (var i = 0; i < 4; i++) {
      var lx = legP[i][0], lz = legP[i][1];
      addMesh(g, new THREE.CylinderGeometry(0.08, 0.07, 0.8, 8), white, lx, 0.4, lz);
      // 腿部条纹
      stripes(g, black, [
        [lx, 0.55, lz, 0.07, 1, 1.4, 1],
        [lx, 0.3, lz, 0.07, 1, 1.4, 1]
      ]);
      // 蹄（黑色）
      addMesh(g, new THREE.SphereGeometry(0.08, 8, 6), hoof, lx, 0.05, lz + 0.02, 1, 0.6, 1.2);
    }

    // —— 尾（尾尖黑色）——
    var tail = addMesh(g, new THREE.CylinderGeometry(0.05, 0.06, 0.5, 8), white, 0, 0.8, -1.1, 0.3, 0, 0);
    tail.scale.set(1, 1, 0.7);
    sph(g, 0.07, black, 0, 0.78, -1.38, 1, 1.3, 1);

    return g;
  }
});
