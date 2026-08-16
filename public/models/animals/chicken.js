/**
 * 动物素材：鸡
 * 形象：家鸡——圆胖身体，头顶红色鸡冠，下颚红色肉垂，橙色尖喙，
 *       两只小翅膀，尾羽翘起，橙色腿爪。站立/行走姿态。
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'chicken',
  name: '鸡',
  category: '动物',
  description: '家鸡：圆胖身体，红色鸡冠与肉垂，橙色尖喙，小翅膀，翘尾羽，橙色腿爪。',
  use: '村庄/农舍 · 家禽 · 田园',
  flat: false,
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(0.9); // 体型缩放：鸡明显小于人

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
    var body = new THREE.MeshLambertMaterial({ color: 0xf0e0c0 });       // 米白身体
    var comb = new THREE.MeshLambertMaterial({ color: 0xd43d3d });       // 红色鸡冠/肉垂
    var beak = new THREE.MeshLambertMaterial({ color: 0xe8922a });       // 橙色喙
    var legs = new THREE.MeshLambertMaterial({ color: 0xe8922a });       // 橙色腿爪
    var eye = new THREE.MeshBasicMaterial({ color: 0x241a10 });          // 眼

    // —— 身体（圆胖，沿 Z 轴，头朝 +Z，脚底 y=0）——
    sph(g, 0.4, body, 0, 0.55, 0.0, 1.0, 0.95, 1.15);
    // 胸部略突出
    sph(g, 0.4, body, 0, 0.5, 0.35, 0.9, 0.85, 0.7);

    // —— 头（略小）——
    sph(g, 0.17, body, 0, 0.92, 0.62, 1.0, 0.95, 0.85);
    // 红色鸡冠（几片小扁椭圆叠在头顶）
    for (var s = -1; s <= 1; s++) {
      addMesh(g, new THREE.SphereGeometry(0.06, 8, 6), comb, s * 0.06, 1.1, 0.6, 0.55, 0.55, 0.55);
    }
    // 下颚红色肉垂（小扁球垂在喙下）
    addMesh(g, new THREE.SphereGeometry(0.04, 8, 6), comb, 0, 0.82, 0.8, 0.7, 1.1, 0.7);
    // 橙色尖喙（圆锥，朝 +Z）
    var b = addMesh(g, new THREE.ConeGeometry(0.055, 0.16, 6), beak, 0, 0.88, 0.82, 0, 0, 0);
    b.rotation.x = -Math.PI / 2;
    // 眼睛
    addMesh(g, new THREE.SphereGeometry(0.035, 8, 6), eye, -0.09, 0.94, 0.72);
    addMesh(g, new THREE.SphereGeometry(0.035, 8, 6), eye, 0.09, 0.94, 0.72);

    // —— 两只小翅膀（扁椭圆贴在身体两侧）——
    for (var s2 = -1; s2 <= 1; s2 += 2) {
      var wing = addMesh(g, new THREE.SphereGeometry(0.18, 8, 8), body, s2 * 0.38, 0.6, 0.05, 0.5, 0.85, 0.55);
      wing.rotation.z = s2 * 0.5;
    }

    // —— 两条腿（圆柱，脚底 y=0）——
    var legP = [[-0.14, 0.12], [0.14, 0.12]];
    for (var i = 0; i < 2; i++) {
      var lx = legP[i][0], lz = legP[i][1];
      addMesh(g, new THREE.CylinderGeometry(0.04, 0.04, 0.55, 8), legs, lx, 0.28, lz);
      // 髋部肌肉球，让腿与身体平滑衔接，避免分离感
      sph(g, 0.07, body, lx, 0.55, lz, 1, 1, 1);
      // 爪（三趾平铺的小扁球）
      addMesh(g, new THREE.SphereGeometry(0.04, 8, 6), legs, lx, 0.02, lz + 0.06, 0.5, 0.5, 1.4);
      addMesh(g, new THREE.SphereGeometry(0.04, 8, 6), legs, lx - 0.05, 0.02, lz - 0.02, 0.5, 0.5, 1.2);
      addMesh(g, new THREE.SphereGeometry(0.04, 8, 6), legs, lx + 0.05, 0.02, lz - 0.02, 0.5, 0.5, 1.2);
    }

    // —— 尾羽（根部贴臀部，向上后方展开成翘尾扇形，随尾巴一起）——
    var tailG = new THREE.Group();
    tailG.position.set(0, 0.55, -0.42);   // 根部贴住身体后部（后缘 z≈-0.46）
    g.add(tailG);
    // 几根细圆锥向上后方展开成扇形
    for (var p = 0; p < 3; p++) {
      var feather = addMesh(tailG, new THREE.ConeGeometry(0.06, 0.4, 6), body, 0, 0.1, -0.1, 0, 0, 0);
      feather.rotation.x = -0.5 + (p - 1) * 0.22;   // 指向 -Z 斜上（上翘）
      feather.rotation.z = (p - 1) * 0.2;           // 左右散开成扇形
    }

    return g;
  }
});
