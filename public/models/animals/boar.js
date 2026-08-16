/**
 * 动物素材：野猪
 * 形象：粗壮深色、肩高背弓、前突鼻口、两颗上弯獠牙、背部短硬鬃毛、四条短腿。
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'boar',
  name: '野猪',
  category: '动物',
  description: '野猪：粗壮深色，肩高背弓，前突鼻口，上弯獠牙，背部短硬鬃毛，短腿。',
  use: '山林 · 野地 · 猛兽',
  flat: false,
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(1.5); // 体型缩放：野猪比家猪大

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
    var coat = new THREE.MeshLambertMaterial({ color: 0x4a4038 });     // 深棕灰
    var belly = new THREE.MeshLambertMaterial({ color: 0x6a5a48 });    // 腹部略浅
    var dark = new THREE.MeshLambertMaterial({ color: 0x2a2218 });     // 鼻/蹄
    var tusk = new THREE.MeshLambertMaterial({ color: 0xf0ece0 });     // 獠牙白
    var bristle = new THREE.MeshLambertMaterial({ color: 0x2a2118 });  // 鬃毛深
    var eye = new THREE.MeshBasicMaterial({ color: 0x140e08 });        // 眼

    // —— 躯干（粗壮，头朝 +Z）——
    sph(g, 0.4, coat, 0, 0.5, 0, 1.0, 0.82, 1.35);
    // 腹部
    sph(g, 0.4, belly, 0, 0.4, 0.1, 0.8, 0.5, 1.0);
    // 肩部高耸（背弓的最高点，位于前段）
    sph(g, 0.36, coat, 0, 0.78, 0.25, 0.9, 0.85, 0.8);

    // —— 头（前突）——
    sph(g, 0.3, coat, 0, 0.62, 0.55, 1.0, 0.9, 1.0);
    // 前突鼻口（截短的鼻筒）
    var snout = addMesh(g, new THREE.CylinderGeometry(0.13, 0.17, 0.34, 10), coat, 0, 0.55, 0.88, Math.PI / 2, 0, 0);
    // 鼻盘（扁平的圆盘）
    addMesh(g, new THREE.SphereGeometry(0.15, 10, 8), dark, 0, 0.55, 1.05, 1.0, 0.8, 0.45);
    // 鼻孔
    addMesh(g, new THREE.SphereGeometry(0.025, 6, 4), coat, -0.05, 0.56, 1.12);
    addMesh(g, new THREE.SphereGeometry(0.025, 6, 4), coat, 0.05, 0.56, 1.12);

    // —— 眼睛（小而深）——
    addMesh(g, new THREE.SphereGeometry(0.04, 8, 6), eye, -0.18, 0.68, 0.72);
    addMesh(g, new THREE.SphereGeometry(0.04, 8, 6), eye, 0.18, 0.68, 0.72);

    // —— 两颗上弯小獠牙（白色锥，从鼻口两侧向上弯）——
    for (var s = -1; s <= 1; s += 2) {
      var tuskMesh = addMesh(g, new THREE.ConeGeometry(0.045, 0.22, 6), tusk, s * 0.14, 0.5, 0.98, -0.6, 0, s * 0.25);
    }

    // —— 背部短硬鬃毛（沿背部一排小锥）——
    var maneP = [
      [0, 0.95, 0.18, 0], [0, 0.9, 0.0, 0.1], [0, 0.84, -0.16, 0.2],
      [0, 0.78, -0.32, 0.3], [0, 0.7, -0.46, 0.4]
    ];
    for (var m = 0; m < maneP.length; m++) {
      addMesh(g, new THREE.ConeGeometry(0.05, 0.2, 6), bristle, maneP[m][0], maneP[m][1], maneP[m][2], maneP[m][3], 0, 0);
    }

    // —— 四条短腿（脚底 y=0）——
    var legP = [[-0.3, 0.3], [0.3, 0.3], [-0.28, -0.55], [0.28, -0.55]];
    for (var i = 0; i < 4; i++) {
      addMesh(g, new THREE.CylinderGeometry(0.1, 0.075, 0.4, 8), coat, legP[i][0], 0.2, legP[i][1]);
      // 肩/髋肌肉球，让腿与身体平滑过渡，避免分离感
      sph(g, 0.12, coat, legP[i][0], 0.46, legP[i][1], 1.0, 1.0, 1.0);
      // 蹄
      addMesh(g, new THREE.SphereGeometry(0.085, 8, 6), dark, legP[i][0], 0.04, legP[i][1], 1, 0.6, 1.2);
    }

    // —— 小短尾（根部贴臀部向后伸出）——
    var tailG = new THREE.Group();
    tailG.position.set(0, 0.72, -0.55);   // 根部贴在臀部（身体后缘 z≈-0.55）
    g.add(tailG);
    var tail = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 6), bristle);
    tail.rotation.x = -Math.PI / 2;       // 沿 Z 轴向后（锥尖朝后）
    tail.position.z = -0.06;              // 从臀部向后伸出一小段
    tailG.add(tail);
    tailG.rotation.x = 0.15;              // 轻微下垂

    return g;
  }
});
