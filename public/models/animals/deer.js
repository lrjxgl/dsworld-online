/**
 * 动物素材：鹿
 * 形象：修长棕鹿——细长腿、较长的颈、分叉鹿角、白尾、圆耳。
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'deer',
  name: '鹿',
  category: '动物',
  description: '修长棕鹿：细长腿、长颈、分叉鹿角、白尾、圆耳。',
  use: '森林/草原 · 野生动物 · 鹿群',
  flat: false,
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(1.4); // 体型缩放：鹿接近人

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
    var fur = new THREE.MeshLambertMaterial({ color: 0x8a6a42 });       // 棕褐
    var furLight = new THREE.MeshLambertMaterial({ color: 0xb08a5a });  // 腹部浅
    var antler = new THREE.MeshLambertMaterial({ color: 0x5a4a2a });    // 角
    var white = new THREE.MeshLambertMaterial({ color: 0xffffff });     // 白尾/口鼻
    var dark = new THREE.MeshLambertMaterial({ color: 0x2a2a2a });      // 鼻
    var eye = new THREE.MeshBasicMaterial({ color: 0x2a1a0a });         // 眼

    // —— 躯干（修长，沿 Z 轴，头朝 +Z）——
    sph(g, 0.42, fur, 0, 0.72, 0, 1.0, 0.75, 1.45);
    // 腹部
    sph(g, 0.4, furLight, 0, 0.6, 0.05, 0.8, 0.55, 1.15);

    // —— 较长的颈（斜向前上）——
    var neck = addMesh(g, new THREE.CylinderGeometry(0.13, 0.18, 0.7, 8), fur, 0, 0, 0, 0.5, 0, 0);
    neck.position.set(0, 1.05, 0.72);
    neck.rotation.x = 0.5;

    // —— 头 ——
    sph(g, 0.2, fur, 0, 1.35, 1.05, 1.0, 0.85, 1.0);
    // 吻部（前伸）
    addMesh(g, new THREE.CylinderGeometry(0.06, 0.09, 0.22, 8), fur, 0, 1.3, 1.25, Math.PI / 2, 0, 0);
    // 白色口鼻
    addMesh(g, new THREE.SphereGeometry(0.06, 8, 6), white, 0, 1.28, 1.4);
    // 深色鼻头
    addMesh(g, new THREE.SphereGeometry(0.03, 8, 6), dark, 0, 1.28, 1.46);
    // 眼睛
    addMesh(g, new THREE.SphereGeometry(0.03, 8, 6), eye, -0.09, 1.4, 1.1);
    addMesh(g, new THREE.SphereGeometry(0.03, 8, 6), eye, 0.09, 1.4, 1.1);

    // —— 圆耳（两侧）——
    for (var s = -1; s <= 1; s += 2) {
      sph(g, 0.07, fur, s * 0.13, 1.5, 1.0, 0.6, 1.0, 0.35);
      // 内耳粉
      sph(g, 0.04, white, s * 0.13, 1.5, 1.02, 0.5, 0.8, 0.3);
    }

    // —— 分叉鹿角（若干圆锥/圆柱组合）——
    for (var a = -1; a <= 1; a += 2) {
      // 主杆
      var t1 = addMesh(g, new THREE.CylinderGeometry(0.035, 0.06, 0.42, 6), antler,
        a * 0.1, 1.55, 1.0, 0.4, 0, a * 0.25);
      // 前叉
      var t2 = addMesh(g, new THREE.CylinderGeometry(0.03, 0.04, 0.2, 6), antler,
        a * 0.16, 1.6, 0.95, -0.5, 0, a * 0.5);
      // 后叉
      var t3 = addMesh(g, new THREE.CylinderGeometry(0.03, 0.04, 0.24, 6), antler,
        a * 0.08, 1.62, 1.02, 0.6, 0, a * 0.15);
      // 尖端
      addMesh(g, new THREE.ConeGeometry(0.03, 0.14, 6), antler,
        a * 0.18, 1.78, 1.05, 0.6, 0, a * 0.2);
    }

    // —— 四条细长腿（脚底 y=0）——
    var legP = [[-0.2, 0.2], [0.2, 0.2], [-0.19, -0.62], [0.19, -0.62]];
    for (var i = 0; i < 4; i++) {
      var lx = legP[i][0], lz = legP[i][1];
      addMesh(g, new THREE.CylinderGeometry(0.045, 0.035, 0.78, 8), fur, lx, 0.39, lz);
      // 蹄（深色）
      addMesh(g, new THREE.CylinderGeometry(0.045, 0.04, 0.1, 8), dark, lx, 0.03, lz);
    }

    // —— 白尾（翘起）——
    var tail = addMesh(g, new THREE.SphereGeometry(0.09, 10, 8), white, 0, 0.85, -0.72, 1.0, 1.2, 1.0);
    tail.scale.set(1, 1.2, 1);

    return g;
  }
});
