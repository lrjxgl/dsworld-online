/**
 * 动物素材：牛
 * 形象：黑白花牛——白色躯干带黑色大块斑、短腿、头上有小角、腹部乳房、粉色鼻。
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'cow',
  name: '牛',
  category: '动物',
  description: '黑白花牛：白躯干带黑斑、短腿、小角、乳房、粉色鼻。',
  use: '农场/村庄 · 家畜 · 牛群',
  flat: false,
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(1.7); // 体型缩放：牛接近人高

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
    var white = new THREE.MeshLambertMaterial({ color: 0xeeeeee });     // 白
    var black = new THREE.MeshLambertMaterial({ color: 0x2a2a2a });     // 黑斑
    var pink = new THREE.MeshLambertMaterial({ color: 0xf0a0a0 });      // 鼻/乳房
    var dark = new THREE.MeshLambertMaterial({ color: 0x1a1a1a });      // 眼/蹄
    var horn = new THREE.MeshLambertMaterial({ color: 0x6a5a3a });      // 角

    // —— 躯干（圆胖，沿 Z 轴，头朝 +Z）——
    sph(g, 0.55, white, 0, 0.72, 0, 1.0, 0.85, 1.35);
    // 臀部
    sph(g, 0.5, white, 0, 0.78, -0.6, 0.9, 0.85, 0.8);
    // 黑色大块斑（背/侧）
    sph(g, 0.3, black, -0.32, 0.95, 0.05, 0.8, 0.6, 0.75);
    sph(g, 0.25, black, 0.35, 0.9, -0.45, 0.7, 0.5, 0.7);

    // —— 头 ——
    sph(g, 0.28, white, 0, 1.05, 0.85, 1.0, 0.9, 1.0);
    // 黑斑（头顶）
    sph(g, 0.2, black, 0, 1.22, 0.85, 0.9, 0.7, 0.85);
    // 吻部（前伸）
    addMesh(g, new THREE.CylinderGeometry(0.09, 0.12, 0.2, 8), white, 0, 1.0, 1.1, Math.PI / 2, 0, 0);
    // 粉色鼻
    addMesh(g, new THREE.SphereGeometry(0.09, 10, 8), pink, 0, 0.98, 1.22);
    // 鼻孔
    addMesh(g, new THREE.SphereGeometry(0.02, 6, 4), dark, -0.035, 0.98, 1.27);
    addMesh(g, new THREE.SphereGeometry(0.02, 6, 4), dark, 0.035, 0.98, 1.27);
    // 眼睛
    addMesh(g, new THREE.SphereGeometry(0.035, 8, 6), dark, -0.12, 1.12, 0.95);
    addMesh(g, new THREE.SphereGeometry(0.035, 8, 6), dark, 0.12, 1.12, 0.95);

    // —— 耳朵（两侧垂下）——
    for (var s = -1; s <= 1; s += 2) {
      sph(g, 0.07, white, s * 0.2, 1.1, 0.85, 0.6, 0.45, 0.4);
      sph(g, 0.05, pink, s * 0.2, 1.1, 0.87, 0.5, 0.4, 0.3);
    }

    // —— 两根大弯角（从头顶两侧向外向上再向前弯）——
    for (var s2 = -1; s2 <= 1; s2 += 2) {
      var hornG = new THREE.Group();
      hornG.position.set(s2 * 0.16, 1.32, 0.8);
      hornG.rotation.z = -s2 * 0.55;   // 向外展开
      hornG.rotation.x = 0.25;         // 略向前倾
      g.add(hornG);
      // 主角（弯曲：用分段小圆柱拼出弧形）—— 先做一段向后上方再向前弯
      var segs = [[-0.03, 0.03, 0.05], [-0.05, 0.07, 0.02], [-0.04, 0.11, -0.02], [0.0, 0.14, -0.05], [0.05, 0.15, -0.03]];
      for (var hh = 0; hh < segs.length; hh++) {
        var cg = new THREE.Mesh(new THREE.CylinderGeometry(0.045 - hh * 0.007, 0.05 - hh * 0.005, 0.07, 8), horn);
        cg.position.set(segs[hh][0], segs[hh][1], segs[hh][2]);
        hornG.add(cg);
      }
      // 角尖（深色）
      sph(hornG, 0.03, dark, 0.07, 0.15, -0.02, 1, 1, 1);
    }

    // —— 腹部乳房（几个小圆）——
    for (var ud = -1; ud <= 1; ud += 2) {
      sph(g, 0.08, pink, ud * 0.12, 0.28, -0.15, 0.8, 1.0, 0.9);
      sph(g, 0.07, pink, ud * 0.12, 0.3, 0.0, 0.8, 1.0, 0.9);
    }

    // —— 四条短腿（脚底 y=0）——
    var legP = [[-0.3, 0.3], [0.3, 0.3], [-0.28, -0.62], [0.28, -0.62]];
    for (var i = 0; i < 4; i++) {
      var lx = legP[i][0], lz = legP[i][1];
      addMesh(g, new THREE.CylinderGeometry(0.11, 0.09, 0.6, 8), white, lx, 0.3, lz);
      // 蹄
      addMesh(g, new THREE.CylinderGeometry(0.1, 0.09, 0.12, 8), dark, lx, 0.05, lz);
    }

    // —— 尾巴（细长，末端黑毛簇）——
    var tail = addMesh(g, new THREE.CylinderGeometry(0.015, 0.03, 0.55, 6), white, 0, 0.85, -0.9, 0.2, 0, 0);
    addMesh(g, new THREE.SphereGeometry(0.05, 8, 6), black, 0, 0.62, -1.1);

    return g;
  }
});
