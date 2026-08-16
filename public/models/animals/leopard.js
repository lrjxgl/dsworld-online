/**
 * 动物素材：豹
 * 形象：花豹——黄褐色躯干，全身深色不规则圆点（玫瑰斑），细长尾巴，圆耳，长须。
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'leopard',
  name: '豹',
  category: '动物',
  description: '花豹：黄褐色躯干，全身深色玫瑰斑点，细长尾巴，圆耳，长须。',
  use: '森林/草原 · 猛兽 · 花豹',
  flat: false,
  stats: { hp: 150, atk: 18, def: 4, atkRange: 1.8, atkArea: 1, atkCd: 0.9, moveSpeed: 5.4 },
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(1.6); // 体型缩放：豹略大于狼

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
    var fur = new THREE.MeshLambertMaterial({ color: 0xcaa64a });       // 黄褐
    var belly = new THREE.MeshLambertMaterial({ color: 0xf0e3c4 });     // 浅腹
    var spot = new THREE.MeshLambertMaterial({ color: 0x3a3a3a });      // 深色玫瑰斑
    var nose = new THREE.MeshLambertMaterial({ color: 0x33291c });      // 鼻
    var eye = new THREE.MeshBasicMaterial({ color: 0x9a7a22 });         // 眼
    var whisker = new THREE.MeshBasicMaterial({ color: 0xdddddd });     // 长须

    // —— 躯干（流线，沿 Z 轴，头朝 +Z）——
    sph(g, 0.45, fur, 0, 0.58, 0, 1.0, 0.65, 1.5);
    // 浅色腹部
    sph(g, 0.45, belly, 0, 0.42, 0.18, 0.7, 0.5, 1.0);

    // 躯干玫瑰斑（深色不规则圆点，小扁球贴满）
    var spotRow = [
      [-0.2, -0.6], [-0.2, -0.2], [-0.2, 0.25], [-0.2, 0.7],
      [0.2, -0.6], [0.2, -0.2], [0.2, 0.25], [0.2, 0.7],
      [0, -0.45], [0, 0.0], [0, 0.45], [0, 0.9],
      [-0.32, 0.0], [0.32, 0.0], [-0.3, 0.45], [0.3, 0.45]
    ];
    for (var i = 0; i < spotRow.length; i++) {
      sph(g, 0.1, spot, spotRow[i][0], 0.92, spotRow[i][1], 0.45, 0.55, 0.4);
    }

    // —— 头 ——
    sph(g, 0.28, fur, 0, 0.88, 0.78, 1.0, 0.9, 0.95);
    // 吻部（略前伸）
    sph(g, 0.16, fur, 0, 0.82, 1.05, 1.0, 0.85, 1.0);
    // 鼻头
    addMesh(g, new THREE.SphereGeometry(0.05, 8, 6), nose, 0, 0.84, 1.22);
    // 额头斑
    sph(g, 0.07, spot, 0, 1.05, 0.76, 0.5, 0.5, 0.4);
    // 眼睛
    addMesh(g, new THREE.SphereGeometry(0.045, 8, 6), eye, -0.15, 0.97, 0.95);
    addMesh(g, new THREE.SphereGeometry(0.045, 8, 6), eye, 0.15, 0.97, 0.95);
    // 长须（细圆柱向两侧前方伸出）
    for (var w = -1; w <= 1; w += 2) {
      var wm = addMesh(g, new THREE.CylinderGeometry(0.006, 0.006, 0.3, 4), whisker, w * 0.2, 0.84, 1.1, 0.35, 0, w * 0.25);
      wm.rotation.x = 0.15;
      wm.rotation.z = w * 0.18;
    }
    // 圆耳
    for (var e = -1; e <= 1; e += 2) {
      sph(g, 0.09, fur, e * 0.2, 1.12, 0.76, 1.0, 1.0, 1.0);
    }

    // —— 四条腿（圆柱，脚底 y=0；带肩/髋肌肉球与身体平滑衔接）——
    var legP = [[-0.24, 0.35], [0.24, 0.35], [-0.22, -0.62], [0.22, -0.62]];
    for (var j = 0; j < 4; j++) {
      var lx = legP[j][0], lz = legP[j][1];
      addMesh(g, new THREE.CylinderGeometry(0.07, 0.055, 0.6, 8), fur, lx, 0.3, lz);
      // 肩/髋肌肉球，让腿与身体平滑过渡，避免分离感
      sph(g, 0.11, fur, lx, 0.5, lz, 1.0, 1.0, 1.0);
      // 脚掌
      sph(g, 0.07, fur, lx, 0.03, lz + 0.02, 1.0, 0.55, 1.3);
    }

    // —— 细长尾巴（根部贴住臀部向后延伸，带深色斑点）——
    var tailG = new THREE.Group();
    tailG.position.set(0, 0.6, -0.72);   // 根部贴在臀部，无缝隙
    g.add(tailG);
    var tail = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.06, 1.5, 10), fur);
    tail.rotation.x = Math.PI / 2;       // 让圆柱沿 Z 轴（向后）
    tail.position.z = -0.75;             // 从臀部向后延伸到 -1.5
    tailG.add(tail);
    // 尾上斑点
    for (var t = 0; t < 7; t++) {
      var tz = -0.4 - t * 0.16;
      sph(tailG, 0.045, spot, 0, 0, tz, 0.85, 0.85, 0.85);
    }
    tailG.rotation.x = 0.12;             // 尾部略微上翘

    return g;
  }
});
