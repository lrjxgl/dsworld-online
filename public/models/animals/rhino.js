/**
 * 动物素材：犀牛
 * 形象：巨型灰犀牛——粗壮身体、鼻上一根前弯大角+头上一根小角、厚皮褶皱、小圆耳、四条粗短腿。
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'rhino',
  name: '犀牛',
  category: '动物',
  description: '巨型灰犀牛：粗壮身体、鼻上一根前弯大角+头上一根小角、厚皮褶皱、小圆耳、四条粗短腿。',
  use: '草原/湿地 · 野生动物 · 犀牛',
  flat: false,
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(2.3); // 体型缩放：犀牛接近且略大于人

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
    var skin = new THREE.MeshLambertMaterial({ color: 0x8a8a90 });       // 灰
    var skinLight = new THREE.MeshLambertMaterial({ color: 0xa0a0a6 }); // 浅灰（腹部）
    var horn = new THREE.MeshLambertMaterial({ color: 0x6a6a70 });      // 角质角
    var dark = new THREE.MeshLambertMaterial({ color: 0x5a5a60 });      // 褶皱深色
    var eye = new THREE.MeshBasicMaterial({ color: 0x1a1208 });         // 眼

    // —— 躯干（粗壮，头朝 +Z）——
    sph(g, 0.7, skin, 0, 0.9, 0, 1.1, 0.85, 1.5);
    // 腹部
    sph(g, 0.7, skinLight, 0, 0.72, 0.08, 0.9, 0.6, 1.3);

    // —— 厚皮褶皱（贴扁球）——
    var wrinkle = dark;
    var wrkP = [
      [0, 1.0, -0.55, 0.13, 1, 1.6, 1],
      [0, 0.75, -0.05, 0.12, 1, 1.5, 1],
      [-0.3, 1.05, 0.3, 0.11, 1, 1.4, 1],
      [0.3, 1.05, 0.3, 0.11, 1, 1.4, 1],
      [0, 1.1, 0.62, 0.12, 1, 1.4, 1]
    ];
    for (var w = 0; w < wrkP.length; w++) {
      var wp = wrkP[w];
      var ws = sph(g, wp[3], wrinkle, wp[0], wp[1], wp[2], 1, 1, 1.3);
      ws.scale.set(wp[4], wp[5], wp[6]);
    }

    // —— 头（低垂巨大）——
    sph(g, 0.42, skin, 0, 0.85, 0.85, 1.0, 0.75, 1.1);
    // 吻部（前伸宽大）
    sph(g, 0.38, skin, 0, 0.72, 1.2, 0.95, 0.75, 1.0);
    // 鼻部上抬
    sph(g, 0.3, skin, 0, 0.85, 1.42, 0.95, 0.8, 1.0);

    // —— 鼻上一根前弯大角（锥）——
    var bigHorn = addMesh(g, new THREE.ConeGeometry(0.13, 0.6, 8), horn, 0, 1.12, 1.55, -0.5, 0, 0);
    bigHorn.rotation.x = -0.45; // 前弯
    // —— 头上一根小角 ——
    addMesh(g, new THREE.ConeGeometry(0.08, 0.3, 8), horn, 0, 1.2, 1.15, 0.1, 0, 0);

    // —— 小圆耳 ——
    for (var s = -1; s <= 1; s += 2) {
      sph(g, 0.09, skin, s * 0.22, 1.15, 0.85, 1, 0.9, 0.6);
    }

    // —— 眼睛（小而深）——
    addMesh(g, new THREE.SphereGeometry(0.045, 8, 6), eye, -0.17, 0.98, 1.05);
    addMesh(g, new THREE.SphereGeometry(0.045, 8, 6), eye, 0.17, 0.98, 1.05);

    // —— 四条粗短腿（圆柱，脚底 y=0）——
    var legMat = skin;
    var legP = [[-0.42, 0.5], [0.42, 0.5], [-0.4, -0.7], [0.4, -0.7]];
    for (var i = 0; i < 4; i++) {
      var lx = legP[i][0], lz = legP[i][1];
      addMesh(g, new THREE.CylinderGeometry(0.18, 0.16, 0.7, 10), legMat, lx, 0.35, lz);
      // 蹄（宽扁）
      addMesh(g, new THREE.SphereGeometry(0.17, 10, 8), dark, lx, 0.05, lz + 0.03, 1, 0.5, 1.2);
    }

    // —— 短尾 ——
    var tail = addMesh(g, new THREE.CylinderGeometry(0.05, 0.06, 0.35, 8), skin, 0, 1.0, -1.1, 0.3, 0, 0);
    tail.scale.set(1, 1, 0.7);
    sph(g, 0.06, dark, 0, 0.95, -1.32, 1, 1.3, 1);

    return g;
  }
});
