/**
 * 动物素材：象
 * 形象：巨象——灰色巨型躯干、大而扇动的耳朵、前弯象鼻、白色獠牙，四根粗腿。
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'elephant',
  name: '象',
  category: '动物',
  description: '巨象：灰色巨型躯干、大扇耳、前弯象鼻、白色獠牙，四根粗柱腿。',
  use: '森林/草原 · 庞然大物 · 象群',
  flat: false,
  stats: { hp: 650, atk: 42, def: 18, atkRange: 2.5, atkArea: 2, atkCd: 1.4, moveSpeed: 2.6 },
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(3.0); // 体型缩放：大象应明显比人大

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
    var skin = new THREE.MeshLambertMaterial({ color: 0x9a9aa0 });    // 灰
    var skinDark = new THREE.MeshLambertMaterial({ color: 0x6a6a72 }); // 鼻/腿深灰
    var ivory = new THREE.MeshLambertMaterial({ color: 0xeeeeee });   // 獠牙白
    var eye = new THREE.MeshBasicMaterial({ color: 0x1a1a1a });       // 眼

    // —— 躯干（沿 Z 轴，头朝 +Z，粗壮巨型）——
    sph(g, 0.75, skin, 0, 0.8, 0, 1.0, 0.95, 1.25);
    // 腹部
    sph(g, 0.7, skin, 0, 0.6, -0.1, 0.85, 0.7, 0.9);

    // —— 头（大而圆）——
    sph(g, 0.45, skin, 0, 1.15, 0.85, 1.0, 0.95, 1.0);
    // 头冠
    sph(g, 0.4, skin, 0, 1.25, 0.8, 0.9, 0.8, 0.85);

    // —— 大而扇动的耳朵（扁椭圆体，两侧）——
    for (var s = -1; s <= 1; s += 2) {
      sph(g, 0.42, skin, s * 0.5, 1.15, 0.75, 0.18, 0.75, 0.5);
    }

    // —— 象鼻（多段向前弯曲，末端深灰）——
    var trunk = [
      { y: 1.0, z: 1.32, rx: 0.3 },
      { y: 0.92, z: 1.5, rx: 0.55 },
      { y: 0.8, z: 1.62, rx: 0.85 },
      { y: 0.62, z: 1.7, rx: 1.15 },
      { y: 0.42, z: 1.72, rx: 1.4 },
      { y: 0.24, z: 1.68, rx: 1.55 }
    ];
    var r = 0.16;
    for (var i = 0; i < trunk.length; i++) {
      var seg = trunk[i];
      var cyl = addMesh(g, new THREE.CylinderGeometry(r, r, 0.28, 10), skinDark,
        seg.y < 0.6 ? 0 : 0, seg.y, seg.z, seg.rx, 0, 0);
      cyl.position.set(0, seg.y, seg.z);
      cyl.rotation.x = seg.rx;
      r *= 0.92;
    }
    // 鼻末端（深灰球）
    addMesh(g, new THREE.SphereGeometry(0.08, 10, 8), skinDark, 0, 0.12, 1.55);

    // —— 两根白色獠牙（前伸圆锥）——
    for (var t = -1; t <= 1; t += 2) {
      var tusk = addMesh(g, new THREE.ConeGeometry(0.06, 0.55, 8), ivory,
        t * 0.22, 1.0, 1.15, -1.1, 0, t * 0.15);
      tusk.position.set(t * 0.22, 1.0, 1.15);
      tusk.rotation.x = -1.1;
      tusk.rotation.z = t * 0.15;
    }

    // —— 眼睛 ——
    addMesh(g, new THREE.SphereGeometry(0.05, 8, 6), eye, -0.2, 1.3, 0.95);
    addMesh(g, new THREE.SphereGeometry(0.05, 8, 6), eye, 0.2, 1.3, 0.95);

    // —— 四条粗圆柱腿（脚底 y=0）——
    var legP = [[-0.42, 0.32], [0.42, 0.32], [-0.4, -0.72], [0.4, -0.72]];
    for (var l = 0; l < 4; l++) {
      var lx = legP[l][0], lz = legP[l][1];
      addMesh(g, new THREE.CylinderGeometry(0.16, 0.13, 0.85, 10), skin, lx, 0.42, lz);
      // 脚
      sph(g, 0.17, skinDark, lx, 0.06, lz, 1, 0.5, 1.2);
    }

    // —— 尾巴（短细，甩动）——
    var tail = addMesh(g, new THREE.CylinderGeometry(0.02, 0.04, 0.5, 6), skinDark, 0, 0.9, -0.85, 0.5, 0, 0);
    tail.scale.set(1, 1, 0.9);

    return g;
  }
});
