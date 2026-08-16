/**
 * 动物素材：鸭
 * 形象：家鸭——圆润身体，短颈，扁平橙色鸭嘴，小尾翘起，
 *       橙色短腿带蹼（扁平足），翅膀紧贴身体。站立/行走姿态。
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'duck',
  name: '鸭',
  category: '动物',
  description: '家鸭：圆润身体，短颈，扁平橙色鸭嘴，小尾翘起，橙色短腿带蹼。',
  use: '村庄/水塘 · 家禽 · 田园',
  flat: false,
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(0.9); // 体型缩放：鸭明显小于人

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
    var body = new THREE.MeshLambertMaterial({ color: 0xe8e8e0 });       // 米白身体
    var wing = new THREE.MeshLambertMaterial({ color: 0xd0d0c8 });       // 翅羽稍深
    var bill = new THREE.MeshLambertMaterial({ color: 0xe8922a });       // 橙色鸭嘴/腿
    var eye = new THREE.MeshBasicMaterial({ color: 0x241a10 });          // 眼

    // —— 身体（圆润，沿 Z 轴，头朝 +Z，脚底 y=0）——
    sph(g, 0.42, body, 0, 0.5, 0.05, 1.0, 0.9, 1.2);
    // 胸部圆润突出
    sph(g, 0.42, body, 0, 0.45, 0.42, 0.9, 0.85, 0.7);

    // —— 短颈 ——
    sph(g, 0.12, body, 0, 0.78, 0.55, 1.0, 0.8, 0.8);

    // —— 头（略小）——
    sph(g, 0.15, body, 0, 0.98, 0.68, 1.0, 0.95, 0.85);
    // 扁平橙色鸭嘴（扁椭圆 + 上突）
    var b = addMesh(g, new THREE.SphereGeometry(0.08, 8, 8), bill, 0, 0.96, 0.9, 0.75, 0.35, 1.1);
    // 上突（嘴尖上翘的小扁球）
    addMesh(g, new THREE.SphereGeometry(0.05, 8, 6), bill, 0, 1.0, 0.98, 0.7, 0.4, 0.9);
    // 眼睛
    addMesh(g, new THREE.SphereGeometry(0.035, 8, 6), eye, -0.09, 1.02, 0.8);
    addMesh(g, new THREE.SphereGeometry(0.035, 8, 6), eye, 0.09, 1.02, 0.8);

    // —— 两片翅膀紧贴身体（扁椭圆贴于两侧）——
    for (var s = -1; s <= 1; s += 2) {
      var w = addMesh(g, new THREE.SphereGeometry(0.2, 8, 8), wing, s * 0.38, 0.55, 0.1, 0.55, 0.7, 0.75);
      w.rotation.z = s * 0.3;
    }

    // —— 小尾（翘起，指向 -Z 斜上）——
    var tail = addMesh(g, new THREE.SphereGeometry(0.12, 8, 8), body, 0, 0.62, -0.62, 0.7, 0.9, 0.4);
    tail.rotation.x = 0.6;

    // —— 两条橙色短腿带蹼（脚底 y=0）——
    var legP = [[-0.13, 0.1], [0.13, 0.1]];
    for (var i = 0; i < 2; i++) {
      var lx = legP[i][0], lz = legP[i][1];
      addMesh(g, new THREE.CylinderGeometry(0.045, 0.04, 0.42, 8), bill, lx, 0.21, lz);
      // 蹼足（扁平足）
      addMesh(g, new THREE.BoxGeometry(0.12, 0.03, 0.2), bill, lx, 0.02, lz + 0.05, 0, 0, 0);
    }

    return g;
  }
});
