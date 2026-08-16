/**
 * 动物素材：驴
 * 形象：灰驴——较马更小、体色灰，腹部浅色，两条极长的立耳，
 *       背部一道深色十字纹，短鬃毛，尾端毛刷。四足着地。
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'donkey',
  name: '驴',
  category: '动物',
  description: '灰驴：短小结实，两条极长立耳，背部深色十字纹，短鬃，尾端毛刷。',
  use: '村庄/乡野 · 驮运家畜 · 田园',
  flat: false,
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(1.6); // 体型缩放：驴接近人高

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
    var fur = new THREE.MeshLambertMaterial({ color: 0x8a8378 });       // 灰
    var furLight = new THREE.MeshLambertMaterial({ color: 0xbdb6a9 });  // 腹部浅色
    var dark = new THREE.MeshLambertMaterial({ color: 0x4a3f35 });      // 背部十字纹/蹄/鬃
    var muzzle = new THREE.MeshLambertMaterial({ color: 0xa49a8c });    // 吻部
    var eye = new THREE.MeshBasicMaterial({ color: 0x241a10 });         // 眼

    // —— 躯干（沿 Z 轴，头朝 +Z，脚底 y=0）——
    sph(g, 0.42, fur, 0, 0.72, -0.05, 1.0, 0.95, 1.45);
    // 腹部浅色
    sph(g, 0.42, furLight, 0, 0.58, -0.02, 0.82, 0.55, 1.2);

    // 背部深色十字纹（沿背部横跨的一条扁条，形成肩部十字）
    var cross = addMesh(g, new THREE.BoxGeometry(0.7, 0.05, 0.5), dark, 0, 0.98, -0.05, 0, 0, 0);
    cross.scale.set(1, 1, 1);

    // —— 头（略小，接近颈端）——
    sph(g, 0.2, fur, 0, 0.95, 0.78, 1.0, 0.95, 0.85);
    // 吻部（前伸，圆钝）
    sph(g, 0.16, muzzle, 0, 0.9, 0.95, 1.0, 0.95, 0.9);
    // 鼻孔
    addMesh(g, new THREE.SphereGeometry(0.035, 8, 6), dark, 0, 0.88, 1.12);
    // 眼睛
    addMesh(g, new THREE.SphereGeometry(0.045, 8, 6), eye, -0.12, 1.0, 0.9);
    addMesh(g, new THREE.SphereGeometry(0.045, 8, 6), eye, 0.12, 1.0, 0.9);
    // 两只极长的立耳（长椭圆，用缩放球）
    for (var s = -1; s <= 1; s += 2) {
      var ear = addMesh(g, new THREE.SphereGeometry(0.07, 8, 8), fur, s * 0.11, 1.22, 0.72, 0.4, 1.6, 0.35);
      ear.rotation.x = -0.3;
      // 耳内浅色
      addMesh(g, new THREE.SphereGeometry(0.04, 8, 8), furLight, s * 0.11, 1.24, 0.73, 0.3, 1.4, 0.3);
    }
    // 短鬃毛（颈部背侧一排小竖锥）
    for (var m2 = 0; m2 < 4; m2++) {
      addMesh(g, new THREE.ConeGeometry(0.035, 0.18, 6), dark, 0, 0.98 + m2 * 0.06, 0.3 + m2 * 0.15, 0.15, 0, 0);
    }

    // —— 四条腿（圆柱，脚底 y=0）——
    var legMat = fur;
    var legP = [[-0.22, 0.34], [0.22, 0.34], [-0.2, -0.5], [0.2, -0.5]];
    for (var i = 0; i < 4; i++) {
      var lx = legP[i][0], lz = legP[i][1];
      addMesh(g, new THREE.CylinderGeometry(0.06, 0.05, 0.72, 8), legMat, lx, 0.36, lz);
      // 肩/髋肌肉球（更大、更贴近身体中心），让腿与身体平滑过渡
      sph(g, 0.12, fur, lx, 0.62, lz, 1.0, 1.0, 1.0);
      // 深色蹄
      addMesh(g, new THREE.CylinderGeometry(0.055, 0.05, 0.08, 8), dark, lx, 0.04, lz);
    }

    // —— 尾巴（根部贴臀部垂下，尾端毛刷）——
    var tailG = new THREE.Group();
    tailG.position.set(0, 0.66, -0.62);   // 根部贴在臀部（身体后缘 z≈-0.66）
    g.add(tailG);
    var tail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.45, 8), fur);
    tail.rotation.x = Math.PI / 2;        // 沿 Z 轴（向后）
    tail.position.z = -0.45;              // 从臀部向后延伸
    tailG.add(tail);
    // 尾端毛刷（深色椭圆，随尾巴一起）
    sph(tailG, 0.05, dark, 0, 0, -0.72, 0.5, 1.4, 0.9);
    tailG.rotation.x = 0.3;               // 尾部下垂

    return g;
  }
});
