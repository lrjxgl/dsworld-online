/**
 * 动物素材：白虎
 * 形象：东方四象之一——白色猛虎，黑纹、蓝眼、粗壮四肢、长尾带环。
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'white_tiger',
  name: '白虎',
  category: '动物',
  description: '西方神兽：白身黑纹、蓝色眼瞳、粗壮四肢、长尾带黑环。',
  use: '神话场景 · 西方神兽 · 祥瑞',
  flat: false,
  stats: { hp: 520, atk: 44, def: 16, atkRange: 2.2, atkArea: 2, atkCd: 1.0, moveSpeed: 4.4 },
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(3.5); // 体型缩放：白虎为大体型神兽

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
    var fur = new THREE.MeshLambertMaterial({ color: 0xf4f4f4 });   // 白虎白
    var furLight = new THREE.MeshLambertMaterial({ color: 0xffffff }); // 腹部
    var stripe = new THREE.MeshLambertMaterial({ color: 0x1c1c1c });   // 黑纹
    var nose = new THREE.MeshLambertMaterial({ color: 0xf0a8a8 });     // 粉鼻
    var eye = new THREE.MeshBasicMaterial({ color: 0x66e0ff });        // 蓝眼
    var inner = new THREE.MeshLambertMaterial({ color: 0xf3b0c8 });    // 内耳

    // —— 躯干（沿 Z 轴，头朝 +Z，肌肉发达）——
    sph(g, 0.5, fur, 0, 0.62, 0, 1.0, 0.66, 1.4);
    // 腹部浅白
    sph(g, 0.5, furLight, 0, 0.48, 0.05, 0.78, 0.44, 1.05);
    // 背脊黑纹（3 道）
    for (var s = -0.4; s <= 0.4; s += 0.4) {
      addMesh(g, new THREE.BoxGeometry(0.06, 0.05, 0.5), stripe, 0, 0.88, s, 0, 0, 0);
    }

    // —— 头 ——
    sph(g, 0.32, fur, 0, 0.92, 0.78, 1.0, 0.92, 0.95);
    // 白脸颊鬃毛
    sph(g, 0.12, fur, -0.24, 0.82, 0.86, 1.4, 1.0, 0.9);
    sph(g, 0.12, fur, 0.24, 0.82, 0.86, 1.4, 1.0, 0.9);
    // 吻部
    sph(g, 0.17, fur, 0, 0.86, 1.02, 1.0, 0.82, 1.15);
    // 鼻头
    addMesh(g, new THREE.SphereGeometry(0.05, 8, 6), nose, 0, 0.86, 1.20);
    // 额头"王"纹（三道竖纹）
    addMesh(g, new THREE.BoxGeometry(0.06, 0.14, 0.03), stripe, 0, 0.98, 0.78);
    addMesh(g, new THREE.BoxGeometry(0.06, 0.10, 0.03), stripe, -0.12, 0.96, 0.74);
    addMesh(g, new THREE.BoxGeometry(0.06, 0.10, 0.03), stripe, 0.12, 0.96, 0.74);
    // 蓝眼
    addMesh(g, new THREE.SphereGeometry(0.05, 8, 6), eye, -0.14, 0.98, 0.90);
    addMesh(g, new THREE.SphereGeometry(0.05, 8, 6), eye, 0.14, 0.98, 0.90);
    // 圆耳（外白内粉）
    for (var e = -1; e <= 1; e += 2) {
      sph(g, 0.09, fur, e * 0.15, 1.12, 0.72, 1, 1, 0.7);
      sph(g, 0.05, inner, e * 0.15, 1.12, 0.72, 1, 0.9, 0.6);
    }

    // —— 四条粗壮腿 ——
    var legP = [[-0.26, 0.3], [0.26, 0.3], [-0.24, -0.56], [0.24, -0.56]];
    for (var i = 0; i < 4; i++) {
      var lx = legP[i][0], lz = legP[i][1];
      addMesh(g, new THREE.CylinderGeometry(0.085, 0.06, 0.62, 10), fur, lx, 0.31, lz);
      // 肩/髋肌肉球
      sph(g, 0.12, fur, lx, 0.52, lz, 1, 1, 1);
      // 黑纹腿环
      addMesh(g, new THREE.CylinderGeometry(0.075, 0.07, 0.05, 10), stripe, lx, 0.28, lz);
      // 脚掌
      addMesh(g, new THREE.SphereGeometry(0.085, 8, 6), furLight, lx, 0.04, lz + 0.03, 1, 0.6, 1.3);
    }

    // —— 长尾（根部贴臀，带黑环）——
    var tailG = new THREE.Group();
    tailG.position.set(0, 0.6, -0.7);   // 贴臀部
    g.add(tailG);
    var tail = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.14, 0.6, 8), fur);
    tail.rotation.x = Math.PI / 2;
    tail.position.z = -0.5;
    tailG.add(tail);
    // 黑环（5 道）
    for (var r = -0.25; r > -0.85; r -= 0.15) {
      addMesh(tailG, new THREE.CylinderGeometry(0.075, 0.075, 0.035, 8), stripe, 0, 0, r);
    }
    // 尾尖黑
    sph(tailG, 0.07, stripe, 0, 0, -1.05);
    tailG.rotation.x = 0.1;

    return g;
  }
});
