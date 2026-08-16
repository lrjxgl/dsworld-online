/**
 * 动物素材：松鼠
 * 形象：坐姿——棕红圆身、非常大的蓬松上卷尾巴、直立圆耳、小前爪、后腿蹲坐。
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'squirrel',
  name: '松鼠',
  category: '动物',
  description: '松鼠：坐姿，棕红圆身，巨大蓬松上卷尾巴，直立圆耳，小前爪。',
  use: '森林 · 林间小兽 · 采果小动物',
  flat: false,
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(0.9); // 体型缩放：松鼠远小于人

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
    var coat = new THREE.MeshLambertMaterial({ color: 0xa06a30 });     // 棕红
    var belly = new THREE.MeshLambertMaterial({ color: 0xe8d2ae });    // 腹部奶白
    var tail = new THREE.MeshLambertMaterial({ color: 0xb07a38 });     // 尾巴略亮棕
    var dark = new THREE.MeshLambertMaterial({ color: 0x2a2016 });     // 鼻/爪
    var eye = new THREE.MeshBasicMaterial({ color: 0x1c140c });        // 眼

    // —— 躯干（坐姿圆身，头朝 +Z）——
    sph(g, 0.3, coat, 0, 0.38, 0, 1.0, 1.15, 0.95);
    // 腹部奶白
    sph(g, 0.3, belly, 0, 0.34, 0.14, 0.7, 0.8, 0.55);

    // —— 头 ——
    sph(g, 0.2, coat, 0, 0.7, 0.2, 1.0, 0.9, 0.95);
    // 吻部
    sph(g, 0.12, belly, 0, 0.66, 0.4, 0.8, 0.7, 1.1);
    // 鼻头
    addMesh(g, new THREE.SphereGeometry(0.04, 8, 6), dark, 0, 0.64, 0.51);
    // 眼睛
    addMesh(g, new THREE.SphereGeometry(0.035, 8, 6), eye, -0.11, 0.74, 0.34);
    addMesh(g, new THREE.SphereGeometry(0.035, 8, 6), eye, 0.11, 0.74, 0.34);

    // —— 直立圆耳 ——
    for (var s = -1; s <= 1; s += 2) {
      var ear = addMesh(g, new THREE.ConeGeometry(0.06, 0.16, 6), coat, s * 0.13, 0.9, 0.18, 0.15, 0, 0);
      addMesh(g, new THREE.SphereGeometry(0.03, 6, 4), belly, s * 0.13, 0.93, 0.2);
    }

    // —— 非常大而蓬松的尾巴（向后上方卷的椭圆球簇）——
    // 主尾（向后上卷的大椭圆球）
    var mainTail = addMesh(g, new THREE.SphereGeometry(0.26, 16, 12), tail, 0, 0.55, -0.38, 0.65, 1.25, 0.65);
    mainTail.rotation.x = 0.5;
    // 尾根部（连接身体）
    addMesh(g, new THREE.SphereGeometry(0.15, 12, 8), tail, 0, 0.38, -0.3, 0.8, 0.9, 0.8);
    // 蓬松团簇：上卷的几团
    addMesh(g, new THREE.SphereGeometry(0.18, 12, 8), tail, 0, 0.85, -0.42, 0.7, 0.9, 0.7);
    addMesh(g, new THREE.SphereGeometry(0.14, 10, 8), tail, 0, 1.1, -0.28, 0.8, 0.8, 0.8);
    addMesh(g, new THREE.SphereGeometry(0.13, 10, 8), tail, 0.06, 1.26, -0.15, 0.85, 0.75, 0.85);

    // —— 后腿（蹲坐：两侧大腿 + 平放小脚）——
    for (var h = -1; h <= 1; h += 2) {
      // 大腿
      sph(g, 0.16, coat, h * 0.24, 0.16, -0.02, 0.75, 0.85, 0.9);
      // 脚（平放于前）
      addMesh(g, new THREE.SphereGeometry(0.09, 8, 6), coat, h * 0.22, 0.05, 0.18, 0.8, 0.4, 1.3);
    }

    // —— 小前爪（短圆柱，略前伸）——
    for (var f = -1; f <= 1; f += 2) {
      var arm = addMesh(g, new THREE.CylinderGeometry(0.035, 0.035, 0.16, 8), coat, f * 0.14, 0.34, 0.36, 0.25, 0, f * 0.1);
      // 前爪
      addMesh(g, new THREE.SphereGeometry(0.04, 8, 6), dark, f * 0.14, 0.28, 0.45);
    }

    return g;
  }
});
