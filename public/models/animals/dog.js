/**
 * 动物素材：狗
 * 形象：家犬——棕褐短毛身体，垂耳，黑鼻，卷曲下垂尾，
 *       胸口浅色，四腿着地。
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'dog',
  name: '狗',
  category: '动物',
  description: '家犬：棕褐短毛，垂耳，黑鼻，卷曲下垂尾，胸口浅色。',
  use: '村庄/宅院 · 家犬 · 田园',
  flat: false,
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(1.2); // 体型缩放：大犬类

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
    var fur = new THREE.MeshLambertMaterial({ color: 0xb06a2a });       // 棕褐
    var furLight = new THREE.MeshLambertMaterial({ color: 0xe2b78a });  // 胸口/口鼻浅色
    var dark = new THREE.MeshLambertMaterial({ color: 0x241a12 });      // 鼻/耳缘
    var eye = new THREE.MeshBasicMaterial({ color: 0x2a1c10 });         // 眼

    // —— 躯干（沿 Z 轴，头朝 +Z，脚底 y=0）——
    sph(g, 0.32, fur, 0, 0.4, 0.02, 1.0, 0.85, 1.5);
    // 胸口浅色
    sph(g, 0.32, furLight, 0, 0.42, 0.5, 0.8, 0.65, 0.8);

    // —— 头 ——
    sph(g, 0.22, fur, 0, 0.6, 0.66, 1.0, 0.9, 0.8);
    // 口鼻部（浅色，略前伸）
    sph(g, 0.13, furLight, 0, 0.56, 0.82, 1.0, 0.9, 0.85);
    // 黑鼻
    addMesh(g, new THREE.SphereGeometry(0.05, 8, 6), dark, 0, 0.56, 0.96);
    // 眼睛
    addMesh(g, new THREE.SphereGeometry(0.04, 8, 6), eye, -0.11, 0.64, 0.8);
    addMesh(g, new THREE.SphereGeometry(0.04, 8, 6), eye, 0.11, 0.64, 0.8);
    // 垂耳（扁椭圆，垂在头两侧）
    for (var s = -1; s <= 1; s += 2) {
      var ear = addMesh(g, new THREE.SphereGeometry(0.07, 8, 8), fur, s * 0.16, 0.66, 0.6, 0.7, 0.85, 0.4);
      ear.rotation.x = 0.5;
      ear.rotation.z = s * 0.3;
      // 耳内深色
      addMesh(g, new THREE.SphereGeometry(0.04, 8, 8), dark, s * 0.16, 0.62, 0.62, 0.5, 0.6, 0.3);
    }

    // —— 四条腿（圆柱，脚底 y=0；后腿内移到身体正下方）——
    var legMat = fur;
    var legP = [[-0.19, 0.3], [0.19, 0.3], [-0.17, -0.34], [0.17, -0.34]];
    for (var i = 0; i < 4; i++) {
      var lx = legP[i][0], lz = legP[i][1];
      addMesh(g, new THREE.CylinderGeometry(0.055, 0.04, 0.42, 8), legMat, lx, 0.21, lz);
      // 肩/髋肌肉球，让腿与身体平滑衔接，避免分离感
      sph(g, 0.09, fur, lx, 0.38, lz, 1, 1, 1);
      // 脚
      addMesh(g, new THREE.SphereGeometry(0.055, 8, 6), furLight, lx, 0.03, lz + 0.02, 1, 0.6, 1.2);
    }

    // —— 尾巴（根部贴住臀部向后延伸下垂，尾端浅色毛刷随尾巴一起）——
    var tailG = new THREE.Group();
    tailG.position.set(0, 0.42, -0.5);   // 根部贴臀部，无缝隙
    g.add(tailG);
    var tail = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.5, 8), fur);
    tail.rotation.x = Math.PI / 2;       // 沿 Z 轴向后延伸
    tail.position.z = -0.4;              // 从臀部向后延伸到 -0.9
    tailG.add(tail);
    // 尾端浅色毛刷（随尾巴一起下垂）
    sph(tailG, 0.05, furLight, 0, 0.02, -0.95, 1.0, 1.0, 1.0);
    tailG.rotation.x = 0.35;             // 尾巴下垂

    return g;
  }
});
