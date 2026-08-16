/**
 * 动物素材：浣熊
 * 形象：浣熊——灰色躯干，眼周黑色眼罩，尖吻，尾巴多条深色环纹，圆耳带白边。
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'raccoon',
  name: '浣熊',
  category: '动物',
  description: '浣熊：灰色躯干，眼周黑色眼罩，尖吻，尾巴多条深色环纹，圆耳带白边。',
  use: '森林/溪边 · 野生动物 · 浣熊',
  flat: false,
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(1.0); // 体型缩放：浣熊小于人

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
    var fur = new THREE.MeshLambertMaterial({ color: 0x7a7f85 });       // 灰
    var white = new THREE.MeshLambertMaterial({ color: 0xf0f0f0 });     // 白（吻/耳边/眼周）
    var mask = new THREE.MeshLambertMaterial({ color: 0x26282b });      // 黑色眼罩
    var nose = new THREE.MeshLambertMaterial({ color: 0x1a1c1e });      // 鼻
    var dark = new THREE.MeshLambertMaterial({ color: 0x3a3d40 });      // 尾环深色
    var eye = new THREE.MeshBasicMaterial({ color: 0x141618 });         // 眼

    // —— 躯干（圆胖，沿 Z 轴，头朝 +Z）——
    sph(g, 0.42, fur, 0, 0.55, 0, 1.0, 0.72, 1.3);
    // 灰白腹部
    sph(g, 0.42, white, 0, 0.4, 0.18, 0.66, 0.5, 0.95);

    // —— 头（尖吻）——
    sph(g, 0.26, fur, 0, 0.85, 0.7, 1.0, 0.95, 0.95);
    // 白色吻部（前伸，尖）
    sph(g, 0.13, white, 0, 0.8, 0.95, 1.0, 0.82, 1.0);
    // 鼻头
    addMesh(g, new THREE.SphereGeometry(0.045, 8, 6), nose, 0, 0.81, 1.1);
    // 眼周黑色眼罩（两块黑斑，环绕眼睛）
    for (var s = -1; s <= 1; s += 2) {
      sph(g, 0.09, mask, s * 0.13, 0.93, 0.82, 1.0, 0.75, 0.9);
      // 眼睛（黑斑中央）
      addMesh(g, new THREE.SphereGeometry(0.035, 8, 6), eye, s * 0.13, 0.93, 0.88);
    }
    // 额顶白色纵纹（眼罩之间）
    sph(g, 0.06, white, 0, 0.99, 0.7, 0.6, 0.7, 0.6);
    // 圆耳（带白边）
    for (var e = -1; e <= 1; e += 2) {
      var ear = addMesh(g, new THREE.SphereGeometry(0.09, 10, 8), fur, e * 0.17, 1.1, 0.66);
      ear.scale.z = 0.8;
      // 耳白边（耳内缘白色小块）
      sph(g, 0.05, white, e * 0.15, 1.12, 0.68, 1.0, 1.0, 0.7);
    }

    // —— 四条腿（圆柱，脚底 y=0）——
    var legP = [[-0.22, 0.28], [0.22, 0.28], [-0.2, -0.55], [0.2, -0.55]];
    for (var i = 0; i < 4; i++) {
      var lx = legP[i][0], lz = legP[i][1];
      addMesh(g, new THREE.CylinderGeometry(0.06, 0.045, 0.5, 8), fur, lx, 0.25, lz);
      // 肩/髋肌肉球，让腿与身体平滑过渡，避免分离感
      sph(g, 0.1, fur, lx, 0.46, lz, 1.0, 1.0, 1.0);
      // 深色脚
      sph(g, 0.06, dark, lx, 0.03, lz + 0.02, 1.0, 0.55, 1.3);
    }

    // —— 尾巴（多条深色环纹，圆胖下垂，根部贴臀部）——
    var tailG = new THREE.Group();
    tailG.position.set(0, 0.55, -0.55);   // 根部贴在臀部（身体后缘 z≈-0.55）
    g.add(tailG);
    var tail = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, 0.8, 8), fur);
    tail.rotation.x = Math.PI / 2;        // 沿 Z 轴（向后）
    tail.position.z = -0.5;               // 从臀部向后延伸
    tailG.add(tail);
    // 深色环纹（小扁环沿尾排列，随尾巴一起）
    for (var t = 0; t < 4; t++) {
      var tz = -0.4 - t * 0.15;
      addMesh(tailG, new THREE.TorusGeometry(0.09, 0.032, 6, 10), dark, 0, 0, tz, 0, 0, 0);
    }
    // 尾尖深色
    sph(tailG, 0.07, dark, 0, 0, -0.95, 1.0, 1.0, 1.0);
    tailG.rotation.x = 0.25;              // 尾部下垂

    return g;
  }
});
