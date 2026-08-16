/**
 * 动物素材：羊
 * 形象：蓬松绵羊——白色毛团身体、深色脸与四腿、卷曲小角、小垂耳。
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'sheep',
  name: '羊',
  category: '动物',
  description: '蓬松绵羊：白色毛团身体、深色脸与四腿、卷曲小角、小垂耳。',
  use: '农场/草原 · 家畜 · 羊群',
  flat: false,
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(1.4); // 体型缩放：绵羊中等偏小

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
    var wool = new THREE.MeshLambertMaterial({ color: 0xf0f0f0 });   // 蓬松白
    var face = new THREE.MeshLambertMaterial({ color: 0x3a3a3a });   // 深色脸/腿
    var pink = new THREE.MeshLambertMaterial({ color: 0xf0a0a0 });   // 耳内
    var dark = new THREE.MeshLambertMaterial({ color: 0x1a1a1a });   // 眼/鼻
    var horn = new THREE.MeshLambertMaterial({ color: 0x5a4a2a });   // 角

    // —— 蓬松身体（用多个小球簇成毛团）——
    sph(g, 0.45, wool, 0, 0.6, 0, 1.1, 0.85, 1.3);
    // 毛团表面凹凸小球
    var puff = [
      [-0.35, 0.6, 0.3], [0.35, 0.6, 0.3], [0, 0.8, 0.1],
      [-0.3, 0.55, -0.35], [0.3, 0.55, -0.35], [0, 0.5, -0.55],
      [0, 0.65, 0.55], [-0.2, 0.7, -0.1], [0.2, 0.7, -0.1]
    ];
    for (var p = 0; p < puff.length; p++) {
      sph(g, 0.22, wool, puff[p][0], puff[p][1], puff[p][2], 1.0, 1.0, 1.0);
    }

    // —— 头（深色脸）——
    sph(g, 0.22, face, 0, 1.0, 0.75, 1.0, 0.9, 1.0);
    // 吻部
    addMesh(g, new THREE.CylinderGeometry(0.06, 0.09, 0.16, 8), face, 0, 0.96, 0.95, Math.PI / 2, 0, 0);
    // 深色鼻
    addMesh(g, new THREE.SphereGeometry(0.045, 8, 6), dark, 0, 0.94, 1.06);
    // 眼睛
    addMesh(g, new THREE.SphereGeometry(0.03, 8, 6), dark, -0.1, 1.05, 0.85);
    addMesh(g, new THREE.SphereGeometry(0.03, 8, 6), dark, 0.1, 1.05, 0.85);

    // —— 小垂耳（两侧）——
    for (var s = -1; s <= 1; s += 2) {
      sph(g, 0.06, face, s * 0.18, 0.98, 0.72, 0.8, 0.35, 0.5);
      sph(g, 0.04, pink, s * 0.19, 0.98, 0.74, 0.6, 0.3, 0.4);
    }

    // —— 头上卷曲小角（螺旋状小段）——
    for (var s2 = -1; s2 <= 1; s2 += 2) {
      for (var seg = 0; seg < 4; seg++) {
        var ca = seg * 0.5;
        var cy = 1.12 + Math.sin(ca) * 0.1;
        var cz = 0.72 + Math.cos(ca) * 0.12;
        addMesh(g, new THREE.SphereGeometry(0.035, 6, 5), horn,
          s2 * 0.12, cy, cz);
      }
    }

    // —— 四条深色腿（脚底 y=0）——
    var legP = [[-0.24, 0.2], [0.24, 0.2], [-0.22, -0.5], [0.22, -0.5]];
    for (var i = 0; i < 4; i++) {
      var lx = legP[i][0], lz = legP[i][1];
      addMesh(g, new THREE.CylinderGeometry(0.045, 0.035, 0.55, 8), face, lx, 0.28, lz);
      // 蹄
      addMesh(g, new THREE.CylinderGeometry(0.045, 0.04, 0.09, 8), dark, lx, 0.04, lz);
    }

    // —— 短尾巴 ——
    sph(g, 0.08, wool, 0, 0.7, -0.72, 1.0, 1.0, 0.8);

    return g;
  }
});
