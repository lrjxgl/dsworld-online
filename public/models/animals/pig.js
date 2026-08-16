/**
 * 动物素材：猪
 * 形象：圆胖粉猪——粉色圆胖躯干、前突扁平鼻口、两片垂耳、卷曲短尾、四条短腿。
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'pig',
  name: '猪',
  category: '动物',
  description: '圆胖粉猪：粉色圆胖躯干、前突扁平鼻口、垂耳、卷曲短尾、四条短腿。',
  use: '农场/村庄 · 家畜 · 猪圈',
  flat: false,
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(1.3); // 体型缩放：猪中等偏小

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
    var skin = new THREE.MeshLambertMaterial({ color: 0xe89aa0 });   // 粉
    var skinLight = new THREE.MeshLambertMaterial({ color: 0xf5c0c4 }); // 腹浅粉
    var dark = new THREE.MeshLambertMaterial({ color: 0x2a2a2a });   // 鼻孔/蹄
    var eye = new THREE.MeshBasicMaterial({ color: 0x1a1a1a });      // 眼

    // —— 圆胖躯干（沿 Z 轴，头朝 +Z）——
    sph(g, 0.5, skin, 0, 0.6, 0, 1.15, 0.85, 1.25);
    // 腹部
    sph(g, 0.46, skinLight, 0, 0.48, 0.05, 0.95, 0.6, 1.0);
    // 臀部
    sph(g, 0.45, skin, 0, 0.68, -0.55, 0.9, 0.85, 0.85);

    // —— 头（圆胖）——
    sph(g, 0.3, skin, 0, 0.82, 0.8, 1.0, 0.9, 0.95);

    // —— 前突扁平鼻口（扁盒）——
    addMesh(g, new THREE.BoxGeometry(0.28, 0.18, 0.22), skin, 0, 0.78, 1.06);
    // 鼻口前端略圆
    sph(g, 0.11, skin, 0, 0.78, 1.16, 1.0, 0.7, 0.7);
    // 两个鼻孔深点
    addMesh(g, new THREE.SphereGeometry(0.028, 6, 4), dark, -0.05, 0.78, 1.22);
    addMesh(g, new THREE.SphereGeometry(0.028, 6, 4), dark, 0.05, 0.78, 1.22);

    // —— 眼睛 ——
    addMesh(g, new THREE.SphereGeometry(0.035, 8, 6), eye, -0.12, 0.9, 0.92);
    addMesh(g, new THREE.SphereGeometry(0.035, 8, 6), eye, 0.12, 0.9, 0.92);

    // —— 两片垂耳（两侧）——
    for (var s = -1; s <= 1; s += 2) {
      sph(g, 0.09, skin, s * 0.2, 0.92, 0.75, 0.8, 0.4, 0.4);
      sph(g, 0.06, skinLight, s * 0.21, 0.92, 0.77, 0.6, 0.3, 0.3);
    }

    // —— 卷曲短尾（弯曲小圆柱组合）——
    var curl = [
      { y: 0.78, z: -0.72, rx: 0.2 },
      { y: 0.86, z: -0.75, rx: 0.8 },
      { y: 0.9, z: -0.72, rx: 1.4 },
      { y: 0.88, z: -0.66, rx: 1.9 }
    ];
    for (var c = 0; c < curl.length; c++) {
      var cc = curl[c];
      var cseg = addMesh(g, new THREE.CylinderGeometry(0.035, 0.035, 0.16, 6), skin,
        0, cc.y, cc.z, cc.rx, 0, 0);
    }

    // —— 四条短腿（脚底 y=0）——
    var legP = [[-0.28, 0.25], [0.28, 0.25], [-0.26, -0.55], [0.26, -0.55]];
    for (var i = 0; i < 4; i++) {
      var lx = legP[i][0], lz = legP[i][1];
      addMesh(g, new THREE.CylinderGeometry(0.1, 0.08, 0.52, 8), skin, lx, 0.26, lz);
      // 蹄
      addMesh(g, new THREE.CylinderGeometry(0.1, 0.09, 0.1, 8), dark, lx, 0.04, lz);
    }

    return g;
  }
});
