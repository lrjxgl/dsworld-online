/**
 * 动物素材：刺猬
 * 形象：圆胖身体、背部布满朝外竖起的尖刺、尖吻、小黑眼、小短腿、短尾。
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'hedgehog',
  name: '刺猬',
  category: '动物',
  description: '刺猬：圆胖身体，背部布满朝外竖起的尖刺，尖吻，小黑眼，小短腿。',
  use: '林地 · 草丛 · 小兽',
  flat: false,
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(0.9); // 体型缩放：刺猬远小于人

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
    var coat = new THREE.MeshLambertMaterial({ color: 0x7a5a3a });     // 棕褐身体
    var belly = new THREE.MeshLambertMaterial({ color: 0xc8a878 });    // 腹部浅色
    var spine = new THREE.MeshLambertMaterial({ color: 0x4a3a2a });    // 尖刺深棕
    var dark = new THREE.MeshLambertMaterial({ color: 0x1c140c });     // 鼻
    var eye = new THREE.MeshBasicMaterial({ color: 0x0e0a06 });        // 眼

    // —— 圆胖身体（头朝 +Z）——
    sph(g, 0.28, coat, 0, 0.18, 0, 1.0, 0.85, 1.2);
    // 腹部浅色（下侧）
    sph(g, 0.28, belly, 0, 0.12, 0.15, 0.8, 0.5, 0.7);

    // —— 尖吻（前伸）——
    var snout = addMesh(g, new THREE.ConeGeometry(0.06, 0.2, 8), coat, 0, 0.18, 0.38, Math.PI / 2, 0, 0);
    // 鼻头
    addMesh(g, new THREE.SphereGeometry(0.035, 8, 6), dark, 0, 0.17, 0.5);

    // —— 小黑眼 ——
    addMesh(g, new THREE.SphereGeometry(0.035, 8, 6), eye, -0.12, 0.26, 0.28);
    addMesh(g, new THREE.SphereGeometry(0.035, 8, 6), eye, 0.12, 0.26, 0.28);

    // —— 背部尖刺（若干小圆锥朝外竖起，覆盖背部半球）——
    // [x, y, z, 后仰角, 侧倾角]
    var spineP = [
      [0, 0.52, -0.06, 0.25, 0], [0, 0.49, 0.06, 0.2, 0], [0, 0.46, 0.18, 0.15, 0],
      [-0.14, 0.48, -0.1, 0.28, -0.25], [0.14, 0.48, -0.1, 0.28, 0.25],
      [-0.18, 0.42, 0.02, 0.22, -0.35], [0.18, 0.42, 0.02, 0.22, 0.35],
      [-0.12, 0.4, -0.22, 0.32, -0.2], [0.12, 0.4, -0.22, 0.32, 0.2],
      [0, 0.36, -0.3, 0.4, 0], [0, 0.44, -0.24, 0.34, 0],
      [-0.1, 0.52, -0.2, 0.3, -0.2], [0.1, 0.52, -0.2, 0.3, 0.2],
      [-0.06, 0.44, 0.22, 0.12, -0.2], [0.06, 0.44, 0.22, 0.12, 0.2],
      [-0.08, 0.34, -0.12, 0.3, -0.3], [0.08, 0.34, -0.12, 0.3, 0.3]
    ];
    for (var i = 0; i < spineP.length; i++) {
      var p = spineP[i];
      addMesh(g, new THREE.ConeGeometry(0.045, 0.3, 6), spine, p[0], p[1], p[2], p[3], 0, p[4]);
    }

    // —— 四条小短腿（脚底 y=0）——
    var legP = [[-0.16, 0.14], [0.16, 0.14], [-0.14, -0.18], [0.14, -0.18]];
    for (var j = 0; j < 4; j++) {
      addMesh(g, new THREE.CylinderGeometry(0.045, 0.04, 0.1, 8), coat, legP[j][0], 0.05, legP[j][1]);
      addMesh(g, new THREE.SphereGeometry(0.045, 8, 6), dark, legP[j][0], 0.02, legP[j][1], 1, 0.6, 1);
    }

    // —— 短尾 ——
    addMesh(g, new THREE.ConeGeometry(0.03, 0.1, 6), coat, 0, 0.2, -0.32, 0.4, 0, 0);

    return g;
  }
});
