/**
 * 动物素材：狐
 * 形象：赤狐——橙红躯干，白腹、白尾尖、深色耳尖与四肢，尖吻、三角立耳、蓬松大尾。
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'fox',
  name: '狐',
  category: '动物',
  description: '赤狐：橙红躯干，白腹、白尾尖、深色耳尖与四肢，尖吻、三角立耳、蓬松大尾。',
  use: '森林/荒野 · 野生动物 · 狐',
  flat: false,
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(1.1); // 体型缩放：狐狸略小于人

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
    var fur = new THREE.MeshLambertMaterial({ color: 0xd96a1f });       // 橙红
    var belly = new THREE.MeshLambertMaterial({ color: 0xf4efe6 });     // 白腹/白尾尖
    var dark = new THREE.MeshLambertMaterial({ color: 0x3a2a1a });      // 深色耳尖/四肢
    var nose = new THREE.MeshLambertMaterial({ color: 0x1f1510 });      // 鼻
    var eye = new THREE.MeshBasicMaterial({ color: 0x1a1208 });         // 眼

    // —— 躯干（流线，沿 Z 轴，头朝 +Z）——
    sph(g, 0.42, fur, 0, 0.52, 0, 1.0, 0.65, 1.4);
    // 白色腹部
    sph(g, 0.42, belly, 0, 0.36, 0.18, 0.68, 0.5, 1.0);

    // —— 头（尖吻）——
    sph(g, 0.25, fur, 0, 0.8, 0.72, 1.0, 0.92, 0.95);
    // 白色吻部（前伸，尖）
    sph(g, 0.13, belly, 0, 0.76, 0.98, 1.0, 0.8, 1.0);
    // 鼻头
    addMesh(g, new THREE.SphereGeometry(0.045, 8, 6), nose, 0, 0.77, 1.12);
    // 眼睛（上挑）
    addMesh(g, new THREE.SphereGeometry(0.04, 8, 6), eye, -0.12, 0.88, 0.88);
    addMesh(g, new THREE.SphereGeometry(0.04, 8, 6), eye, 0.12, 0.88, 0.88);
    // 三角立耳（深色耳尖）
    for (var s = -1; s <= 1; s += 2) {
      var ear = addMesh(g, new THREE.ConeGeometry(0.075, 0.24, 6), fur, s * 0.14, 1.02, 0.66, 0, 0, s * 0.2);
      ear.rotation.x = 0.15;
      addMesh(g, new THREE.ConeGeometry(0.045, 0.12, 6), dark, s * 0.14, 1.05, 0.64, 0, 0, s * 0.2);
      ear.rotation.x = 0.15;
    }

    // —— 四条腿（上腿橙红肌肉 + 深色细长下腿 + 脚掌，脚底 y=0）——
    var legP = [[-0.2, 0.28], [0.2, 0.28], [-0.18, -0.55], [0.18, -0.55]];
    for (var i = 0; i < 4; i++) {
      var lx = legP[i][0], lz = legP[i][1];
      // 肩/髋部（橙红肌肉，与身体衔接）
      sph(g, 0.1, fur, lx, 0.47, lz, 1.0, 1.0, 1.0);
      // 上腿（橙红，略粗）
      addMesh(g, new THREE.CylinderGeometry(0.06, 0.05, 0.22, 8), fur, lx, 0.34, lz);
      // 下腿（深色，细长）
      addMesh(g, new THREE.CylinderGeometry(0.045, 0.032, 0.3, 8), dark, lx, 0.12, lz);
      // 脚（深色，宽扁）
      sph(g, 0.05, dark, lx, 0.03, lz + 0.02, 1.0, 0.5, 1.4);
    }

    // —— 蓬松大尾（根部贴住臀部向后延伸下垂，白尾尖）——
    var tailG = new THREE.Group();
    tailG.position.set(0, 0.52, -0.68);   // 根部贴臀部，无缝隙
    g.add(tailG);
    var tail = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.06, 1.1, 8), fur);
    tail.rotation.x = Math.PI / 2;       // 沿 Z 轴（向后）
    tail.position.z = -0.55;             // 从臀部向后延伸到 -1.1
    tailG.add(tail);
    // 白尾尖（覆盖尾末端一段，更蓬松醒目）
    sph(tailG, 0.11, belly, 0, 0.02, -1.0, 1.0, 1.0, 1.35);
    sph(tailG, 0.075, belly, 0, 0.03, -1.18, 1.0, 1.0, 1.2);
    tailG.rotation.x = 0.35;             // 尾部下垂

    return g;
  }
});
