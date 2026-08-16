/**
 * 动物素材：山羊
 * 形象：修长奶白、短后弯角、下巴胡须、短尾上翘、细长腿、垂耳。
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'goat',
  name: '山羊',
  category: '动物',
  description: '山羊：修长奶白，短后弯角，下巴一撮胡须，短尾上翘，细长腿，垂耳。',
  use: '山地 · 牧场 · 家畜',
  flat: false,
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(1.5); // 体型缩放：山羊中等偏小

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
    var coat = new THREE.MeshLambertMaterial({ color: 0xe8e4da });     // 奶白
    var belly = new THREE.MeshLambertMaterial({ color: 0xf2efe8 });    // 腹部更浅
    var horn = new THREE.MeshLambertMaterial({ color: 0x8a6a3a });     // 角棕
    var dark = new THREE.MeshLambertMaterial({ color: 0x2e2620 });     // 蹄/鼻
    var eye = new THREE.MeshBasicMaterial({ color: 0x241c14 });        // 眼

    // —— 躯干（修长，头朝 +Z）——
    sph(g, 0.32, coat, 0, 0.58, 0, 0.85, 0.8, 1.45);
    // 腹部
    sph(g, 0.32, belly, 0, 0.5, 0.1, 0.7, 0.5, 1.1);

    // —— 颈部（细长）——
    var neck = addMesh(g, new THREE.CylinderGeometry(0.09, 0.16, 0.4, 10), coat, 0, 0.85, 0.48, -0.35, 0, 0);

    // —— 头（小头）——
    sph(g, 0.18, coat, 0, 1.02, 0.62, 1.0, 0.9, 1.05);
    // 吻部
    sph(g, 0.11, belly, 0, 0.98, 0.82, 0.85, 0.8, 1.2);
    // 鼻头
    addMesh(g, new THREE.SphereGeometry(0.04, 8, 6), dark, 0, 0.97, 0.94);
    // 眼睛
    addMesh(g, new THREE.SphereGeometry(0.03, 8, 6), eye, -0.1, 1.06, 0.74);
    addMesh(g, new THREE.SphereGeometry(0.03, 8, 6), eye, 0.1, 1.06, 0.74);

    // —— 垂耳（从头顶两侧垂下）——
    for (var s = -1; s <= 1; s += 2) {
      var ear = addMesh(g, new THREE.SphereGeometry(0.09, 10, 8), coat, s * 0.16, 1.02, 0.56, 0.7, 1.3, 0.5);
      ear.rotation.z = s * 0.5;
      addMesh(g, new THREE.SphereGeometry(0.06, 8, 6), belly, s * 0.2, 0.94, 0.58, 0.8, 1.1, 0.6);
    }

    // —— 短后弯角（小锥卷曲向后）——
    for (var h = -1; h <= 1; h += 2) {
      var hornMesh = addMesh(g, new THREE.ConeGeometry(0.05, 0.28, 6), horn, h * 0.11, 1.16, 0.56, -0.7, 0, h * 0.2);
      // 角尖小卷
      addMesh(g, new THREE.ConeGeometry(0.03, 0.14, 6), horn, h * 0.13, 1.12, 0.44, -1.2, 0, h * 0.3);
    }

    // —— 下巴一撮胡须（小锥）——
    addMesh(g, new THREE.ConeGeometry(0.04, 0.16, 6), belly, 0, 0.86, 0.68, 0, 0, 0);

    // —— 四条细长腿（脚底 y=0；后腿内移到身体正下方）——
    var legP = [[-0.22, 0.32], [0.22, 0.32], [-0.2, -0.36], [0.2, -0.36]];
    for (var i = 0; i < 4; i++) {
      addMesh(g, new THREE.CylinderGeometry(0.045, 0.035, 0.55, 8), coat, legP[i][0], 0.28, legP[i][1]);
      // 肩/髋肌肉球，让腿与身体平滑过渡，避免分离感
      sph(g, 0.08, coat, legP[i][0], 0.5, legP[i][1], 1.0, 1.0, 1.0);
      // 蹄
      addMesh(g, new THREE.SphereGeometry(0.045, 8, 6), dark, legP[i][0], 0.04, legP[i][1], 1, 0.7, 1.2);
    }

    // —— 短尾上翘（根部贴臀部向后伸出）——
    var tailG = new THREE.Group();
    tailG.position.set(0, 0.7, -0.47);   // 根部贴在臀部（身体后缘 z≈-0.46）
    g.add(tailG);
    var tail = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.18, 6), coat);
    tail.rotation.x = -Math.PI / 2;      // 沿 Z 轴向后（锥尖朝后）
    tail.position.z = -0.08;             // 从臀部向后伸出一小段
    tailG.add(tail);
    tailG.rotation.x = -0.35;            // 尾部上翘

    return g;
  }
});
