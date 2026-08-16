/**
 * 动物素材：长颈鹿
 * 形象：黄色高挑长颈鹿——极长脖子、小头上有两根小角、全身棕色多边形斑、四条细长腿。
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'giraffe',
  name: '长颈鹿',
  category: '动物',
  description: '黄色高挑长颈鹿：极长脖子、小头上有两根小角(ossicones)、全身棕色多边形斑、四条细长腿。',
  use: '草原 · 野生动物 · 长颈鹿',
  flat: false,
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(1.6); // 体型缩放：长颈鹿本身很高，略放大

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
    var body = new THREE.MeshLambertMaterial({ color: 0xe0b050 });      // 黄色
    var spot = new THREE.MeshLambertMaterial({ color: 0x9a6a2a });      // 棕色斑
    var darker = new THREE.MeshLambertMaterial({ color: 0x7a5222 });    // 深棕（角/蹄）
    var belly = new THREE.MeshLambertMaterial({ color: 0xf0dfb8 });     // 腹浅色
    var eye = new THREE.MeshBasicMaterial({ color: 0x2a1a08 });         // 眼

    // 斑块辅助：沿身体散布棕色多边形斑（扁球）
    function spots(parent, mat, list) {
      for (var i = 0; i < list.length; i++) {
        var p = list[i];
        var s = sph(parent, p[3], mat, p[0], p[1], p[2], p[4] || 1, p[5] || 1, p[6] || 1);
        s.rotation.y = 0.6;
      }
    }

    // —— 躯干（高挑，椭圆体，头朝 +Z）——
    sph(g, 0.6, body, 0, 2.0, 0, 1.05, 0.9, 1.5);
    // 腹部浅色
    sph(g, 0.6, belly, 0, 1.8, 0.1, 0.9, 0.65, 1.3);

    // —— 身体上的多边形斑（扁球）——
    spots(g, spot, [
      [-0.3, 2.3, 0.35, 0.16, 1, 1.3, 1],
      [0.25, 2.15, -0.2, 0.15, 1.1, 1, 1.2],
      [-0.15, 2.0, -0.5, 0.14, 1.2, 1, 1.1],
      [0.32, 2.35, 0.05, 0.13, 1, 1.1, 1.2],
      [-0.25, 1.85, 0.4, 0.15, 1, 1.3, 1],
      [0.1, 2.25, -0.4, 0.14, 1.1, 1, 1.2],
      [-0.35, 2.15, -0.1, 0.12, 1.2, 1, 1.1],
      [0.18, 1.9, 0.5, 0.13, 1, 1.3, 1]
    ]);

    // —— 极长脖子（竖直，多段）——
    // 脖子从身体前上方升起，向上
    for (var n = 0; n < 3; n++) {
      var ny = 2.6 + n * 0.55;
      var cyl = addMesh(g, new THREE.CylinderGeometry(0.24, 0.3, 0.6, 10), body, 0, ny, 0.25, 0.12, 0, 0);
      cyl.scale.set(1, 1, 1);
    }
    // 脖子上的斑
    spots(g, spot, [
      [-0.08, 2.9, 0.25, 0.09, 1, 1.4, 1],
      [0.08, 3.3, 0.25, 0.09, 1, 1.4, 1],
      [-0.07, 3.7, 0.25, 0.08, 1, 1.4, 1]
    ]);

    // —— 小头（在脖子顶端）——
    sph(g, 0.3, body, 0, 4.4, 0.55, 0.9, 0.8, 1.1);
    // 吻部（前伸）
    sph(g, 0.24, belly, 0, 4.35, 0.95, 0.8, 0.8, 1.1);
    // 眼睛
    addMesh(g, new THREE.SphereGeometry(0.045, 8, 6), eye, -0.14, 4.52, 0.85);
    addMesh(g, new THREE.SphereGeometry(0.045, 8, 6), eye, 0.14, 4.52, 0.85);
    // 鼻孔
    addMesh(g, new THREE.SphereGeometry(0.025, 6, 4), darker, -0.03, 4.38, 1.15);
    addMesh(g, new THREE.SphereGeometry(0.025, 6, 4), darker, 0.03, 4.38, 1.15);

    // —— 两根小角（ossicones 锥）——
    for (var s = -1; s <= 1; s += 2) {
      addMesh(g, new THREE.ConeGeometry(0.045, 0.22, 8), darker, s * 0.12, 4.7, 0.55, 0, 0, 0);
      // 角尖小毛球
      sph(g, 0.04, darker, s * 0.12, 4.82, 0.55, 1, 1, 1);
    }
    // 耳
    for (var s2 = -1; s2 <= 1; s2 += 2) {
      sph(g, 0.06, body, s2 * 0.2, 4.6, 0.5, 1, 0.8, 0.5);
    }

    // —— 四条细长腿（圆柱，脚底 y=0）——
    var legMat = body;
    var legP = [[-0.4, 0.5], [0.4, 0.5], [-0.38, -0.7], [0.38, -0.7]];
    for (var i = 0; i < 4; i++) {
      var lx = legP[i][0], lz = legP[i][1];
      addMesh(g, new THREE.CylinderGeometry(0.09, 0.08, 1.6, 10), legMat, lx, 0.85, lz);
      // 肩/髋肌肉球，让腿与身体平滑衔接，避免分离感
      sph(g, 0.15, body, lx, 1.72, lz, 1.0, 1.2, 1.0);
      // 膝盖小凸起
      sph(g, 0.1, body, lx, 1.05, lz, 1, 1.2, 1);
      // 蹄（深色）
      addMesh(g, new THREE.SphereGeometry(0.09, 8, 6), darker, lx, 0.05, lz + 0.02, 1, 0.6, 1.3);
    }

    // —— 尾巴（根部贴住臀部向后延伸，细长，尾端毛簇）——
    var tailG = new THREE.Group();
    tailG.position.set(0, 2.05, -0.9);   // 根部贴臀部，无缝隙
    g.add(tailG);
    var tail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.9, 8), body);
    tail.rotation.x = Math.PI / 2;       // 沿 Z 轴（向后）延伸
    tail.position.z = -0.55;             // 从臀部向后延伸
    tail.scale.set(1, 1, 0.6);
    tailG.add(tail);
    // 尾端毛簇
    sph(tailG, 0.07, darker, 0, 0, -1.45, 1, 1.4, 1);
    tailG.rotation.x = -0.15;            // 尾部略下垂

    return g;
  }
});
