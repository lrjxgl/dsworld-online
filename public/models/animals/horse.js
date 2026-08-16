/**
 * 动物素材：马
 * 形象：结实战马——结实躯干、长颈、深色鬃毛、长尾、四腿有蹄。
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'horse',
  name: '马',
  category: '动物',
  description: '结实战马：结实躯干、长颈、深色鬃毛、长尾、四腿有蹄。',
  use: '战场/草原 · 坐骑 · 战马',
  flat: false,
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(2.0); // 体型缩放：马与人相当略大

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
    var fur = new THREE.MeshLambertMaterial({ color: 0x6a4a2a });       // 棕
    var furLight = new THREE.MeshLambertMaterial({ color: 0x8a6a4a });  // 腹/脸浅
    var mane = new THREE.MeshLambertMaterial({ color: 0x3a2a1a });      // 深色鬃毛
    var hoof = new THREE.MeshLambertMaterial({ color: 0x2a2a2a });      // 蹄
    var white = new THREE.MeshLambertMaterial({ color: 0xffffff });     // 白脸斑
    var eye = new THREE.MeshBasicMaterial({ color: 0x1a1008 });         // 眼

    // —— 躯干（结实，沿 Z 轴，头朝 +Z）——
    sph(g, 0.5, fur, 0, 0.78, 0, 1.0, 0.8, 1.5);
    // 腹部
    sph(g, 0.48, furLight, 0, 0.62, 0.05, 0.8, 0.6, 1.2);
    // 臀部
    sph(g, 0.45, fur, 0, 0.85, -0.6, 0.9, 0.85, 0.85);

    // —— 长颈（斜向前上）——
    var neck = addMesh(g, new THREE.CylinderGeometry(0.13, 0.2, 0.85, 8), fur, 0, 0, 0, 0.5, 0, 0);
    neck.position.set(0, 1.0, 0.7);
    neck.rotation.x = 0.5;

    // —— 深色鬃毛（沿颈顶排列）——
    for (var m = 0; m < 6; m++) {
      var ny = 1.1 + m * 0.09;
      var nz = 0.72 - m * 0.06;
      var maneSeg = addMesh(g, new THREE.ConeGeometry(0.05, 0.18, 6), mane,
        0, ny, nz, 0.3 + m * 0.05, 0, 0);
    }

    // —— 头 ——
    sph(g, 0.2, fur, 0, 1.48, 1.12, 1.0, 0.8, 1.05);
    // 吻部（前伸）
    var muzzle = addMesh(g, new THREE.CylinderGeometry(0.06, 0.09, 0.24, 8), fur, 0, 1.42, 1.32, Math.PI / 2, 0, 0);
    // 白色脸斑（可选：额头）
    sph(g, 0.1, white, 0, 1.56, 1.14, 0.7, 0.9, 0.6);
    // 鼻孔/口
    addMesh(g, new THREE.SphereGeometry(0.03, 8, 6), hoof, 0, 1.4, 1.5);
    // 眼睛
    addMesh(g, new THREE.SphereGeometry(0.035, 8, 6), eye, -0.1, 1.52, 1.18);
    addMesh(g, new THREE.SphereGeometry(0.035, 8, 6), eye, 0.1, 1.52, 1.18);

    // —— 耳朵（直立尖耳）——
    for (var s = -1; s <= 1; s += 2) {
      addMesh(g, new THREE.ConeGeometry(0.045, 0.18, 6), fur, s * 0.09, 1.62, 1.1, 0.2, 0, s * 0.15);
      addMesh(g, new THREE.ConeGeometry(0.03, 0.13, 6), mane, s * 0.09, 1.63, 1.1, 0.2, 0, s * 0.15);
    }

    // —— 四条腿（有蹄，脚底 y=0）——
    var legP = [[-0.24, 0.26], [0.24, 0.26], [-0.22, -0.72], [0.22, -0.72]];
    for (var i = 0; i < 4; i++) {
      var lx = legP[i][0], lz = legP[i][1];
      addMesh(g, new THREE.CylinderGeometry(0.07, 0.05, 0.85, 8), fur, lx, 0.42, lz);
      // 蹄（腿下端深色）
      addMesh(g, new THREE.CylinderGeometry(0.055, 0.045, 0.16, 8), hoof, lx, 0.06, lz);
    }

    // —— 长尾（从臀后垂下）——
    var tail = addMesh(g, new THREE.CylinderGeometry(0.03, 0.08, 0.7, 8), mane, 0, 0.9, -0.95, 0.3, 0, 0);
    tail.scale.set(1, 1, 0.9);
    // 尾梢
    addMesh(g, new THREE.SphereGeometry(0.06, 8, 6), mane, 0, 0.68, -1.18);

    return g;
  }
});
