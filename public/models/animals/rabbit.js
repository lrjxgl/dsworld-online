/**
 * 动物素材：兔
 * 形象：小白兔——圆胖身体、两根长立耳、小毛球尾，后腿明显比前腿大，四足着地。
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'rabbit',
  name: '兔',
  category: '动物',
  description: '小白兔：圆胖身体、两根长立耳、小毛球尾，后腿粗壮明显大于前腿，四足着地。',
  use: '草原/森林 · 野生动物 · 兔子',
  flat: false,
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(0.9); // 体型缩放：兔子明显小于人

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
    var fur = new THREE.MeshLambertMaterial({ color: 0xeeeeee });       // 白色
    var furShade = new THREE.MeshLambertMaterial({ color: 0xd8d8d8 }); // 浅灰阴影
    var pink = new THREE.MeshLambertMaterial({ color: 0xe88a9a });     // 耳内粉色
    var eye = new THREE.MeshBasicMaterial({ color: 0x3a2a10 });        // 眼
    var nose = new THREE.MeshLambertMaterial({ color: 0xdd7a88 });     // 鼻

    // —— 躯干（沿 Z 轴，头朝 +Z，圆胖）——
    sph(g, 0.5, fur, 0, 0.55, 0, 1.05, 0.72, 1.2);
    // 腹部浅色阴影
    sph(g, 0.5, furShade, 0, 0.42, 0.05, 0.8, 0.5, 0.95);

    // —— 颈（连接身体与头，避免分离感）——
    sph(g, 0.18, fur, 0, 0.6, 0.46, 1, 1.1, 1);

    // —— 头（兔子特有卵形长头：前后拉长、前端收窄成吻部）——
    sph(g, 0.3, fur, 0, 0.82, 0.6, 0.95, 0.9, 1.18);
    // 脸颊（向外饱满，兔脸特征）
    sph(g, 0.26, fur, -0.17, 0.74, 0.6, 1, 0.85, 1.05);
    sph(g, 0.26, fur, 0.17, 0.74, 0.6, 1, 0.85, 1.05);
    // 吻部（前伸宽扁、略微朝下）
    sph(g, 0.17, fur, 0, 0.68, 0.9, 1.1, 0.8, 1.0);
    // 鼻（粉，分两瓣——兔的豁唇）
    addMesh(g, new THREE.SphereGeometry(0.028, 8, 6), nose, -0.032, 0.7, 1.0);
    addMesh(g, new THREE.SphereGeometry(0.028, 8, 6), nose, 0.032, 0.7, 1.0);
    // 眼睛（位于头两侧、略低、圆亮）
    addMesh(g, new THREE.SphereGeometry(0.055, 8, 6), eye, -0.17, 0.82, 0.82);
    addMesh(g, new THREE.SphereGeometry(0.055, 8, 6), eye, 0.17, 0.82, 0.82);
    // 胡须（细线）
    var whisker = new THREE.MeshLambertMaterial({ color: 0xcccccc });
    for (var s = -1; s <= 1; s += 2) {
      addMesh(g, new THREE.CylinderGeometry(0.008, 0.008, 0.18, 4), whisker, s * 0.24, 0.68, 0.9, 0, 0, s * 0.35);
    }

    // —— 两根长立耳（在头顶，略向外倾，尖端朝上）——
    for (var e = -1; e <= 1; e += 2) {
      var earG = new THREE.Group();
      earG.position.set(e * 0.15, 1.04, 0.56);
      earG.rotation.z = -e * 0.08;   // 略向外倾
      g.add(earG);
      // 外耳（细长，尖端朝上）
      var ear = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.6, 10), fur);
      ear.scale.set(1, 1, 0.6);
      earG.add(ear);
      // 内耳粉色（略扁，靠外侧）
      var inner = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.5, 8), pink);
      inner.scale.set(1, 1, 0.6);
      inner.position.y = 0.03;
      earG.add(inner);
    }

    // —— 四条腿（圆柱；后腿明显比前腿大）——
    // 前腿（小）
    var frontP = [[-0.24, 0.32], [0.24, 0.32]];
    for (var i = 0; i < 2; i++) {
      var fx = frontP[i][0], fz = frontP[i][1];
      addMesh(g, new THREE.CylinderGeometry(0.06, 0.05, 0.34, 8), fur, fx, 0.17, fz);
      addMesh(g, new THREE.SphereGeometry(0.06, 8, 6), furShade, fx, 0.03, fz + 0.02, 1, 0.6, 1.3);
    }
    // 后腿（大：大腿球 + 粗圆柱）——兔子蹲坐时后腿粗壮
    var backP = [[-0.26, -0.55], [0.26, -0.55]];
    for (var j = 0; j < 2; j++) {
      var bx = backP[j][0], bz = backP[j][1];
      // 大腿球
      sph(g, 0.13, fur, bx, 0.42, bz, 1, 1.15, 1.1);
      // 小腿粗圆柱
      addMesh(g, new THREE.CylinderGeometry(0.12, 0.08, 0.42, 10), fur, bx, 0.2, bz);
      // 后脚
      addMesh(g, new THREE.SphereGeometry(0.1, 8, 6), furShade, bx, 0.05, bz + 0.06, 1, 0.5, 1.6);
    }

    // —— 小毛球尾（白色，突出于臀部，清晰可见）——
    sph(g, 0.15, fur, 0, 0.64, -0.8, 1, 1.15, 1);

    return g;
  }
});
