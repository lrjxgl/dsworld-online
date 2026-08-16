/**
 * 动物素材：熊
 * 形象：棕熊——圆胖躯干、大而圆的头、小小圆耳、粗短四肢、极短尾、胸口浅色斑。
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'bear',
  name: '熊',
  category: '动物',
  description: '棕熊：圆胖躯干、大而圆的头、小小圆耳、粗短四肢、极短尾巴、胸口浅色斑。',
  use: '森林/山野 · 猛兽 · 熊',
  flat: false,
  stats: { hp: 280, atk: 22, def: 10, atkRange: 1.8, atkArea: 1, atkCd: 1.3, moveSpeed: 3.2 },
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(2.5); // 体型缩放：熊比人大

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
    var fur = new THREE.MeshLambertMaterial({ color: 0x6b4a2a });       // 棕褐
    var chest = new THREE.MeshLambertMaterial({ color: 0xd9c6a3 });     // 胸口浅斑
    var nose = new THREE.MeshLambertMaterial({ color: 0x2a2018 });      // 鼻
    var eye = new THREE.MeshBasicMaterial({ color: 0x1a1208 });         // 眼

    // —— 躯干（圆胖，沿 Z 轴，头朝 +Z）——
    sph(g, 0.62, fur, 0, 0.75, 0, 1.05, 0.95, 1.25);
    // 胸口浅色斑（略突出于胸腹）
    sph(g, 0.55, chest, 0, 0.55, 0.5, 0.55, 0.55, 0.35);

    // —— 头（大而圆）——
    sph(g, 0.42, fur, 0, 1.28, 0.78, 1.0, 0.95, 0.98);
    // 吻部（前伸的圆突）
    sph(g, 0.2, fur, 0, 1.2, 1.12, 1.0, 0.95, 1.0);
    // 鼻头
    addMesh(g, new THREE.SphereGeometry(0.075, 8, 6), nose, 0, 1.22, 1.32);
    // 眼睛（小而深）
    addMesh(g, new THREE.SphereGeometry(0.05, 8, 6), eye, -0.19, 1.38, 1.0);
    addMesh(g, new THREE.SphereGeometry(0.05, 8, 6), eye, 0.19, 1.38, 1.0);
    // 小小圆耳
    for (var s = -1; s <= 1; s += 2) {
      sph(g, 0.12, fur, s * 0.26, 1.66, 0.78, 1.0, 1.0, 1.0);
    }

    // —— 四条粗短腿（圆柱，脚底 y=0）——
    var legP = [[-0.36, 0.3], [0.36, 0.3], [-0.34, -0.55], [0.34, -0.55]];
    for (var i = 0; i < 4; i++) {
      var lx = legP[i][0], lz = legP[i][1];
      addMesh(g, new THREE.CylinderGeometry(0.15, 0.11, 0.62, 10), fur, lx, 0.31, lz);
      // 粗脚掌
      sph(g, 0.16, fur, lx, 0.05, lz + 0.04, 1.0, 0.55, 1.25);
    }

    // —— 极短尾巴 ——
    sph(g, 0.1, fur, 0, 0.8, -1.05, 1.0, 0.85, 1.0);

    return g;
  }
});
