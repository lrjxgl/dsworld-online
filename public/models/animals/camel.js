/**
 * 动物素材：骆驼
 * 形象：单峰骆驼——沙棕色、背部大驼峰、长颈小头、细长腿末端深色蹄、短粗尾。
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'camel',
  name: '骆驼',
  category: '动物',
  description: '骆驼：沙棕色单驼峰、长颈小头、细长腿深色蹄、短粗尾。',
  use: '沙漠 · 商队 · 坐骑',
  flat: false,
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(2.1); // 体型缩放：骆驼比人大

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
    var coat = new THREE.MeshLambertMaterial({ color: 0xc9a060 });      // 沙棕
    var belly = new THREE.MeshLambertMaterial({ color: 0xe0c48a });     // 腹部浅沙色
    var hoof = new THREE.MeshLambertMaterial({ color: 0x4a3a28 });      // 深色蹄
    var dark = new THREE.MeshLambertMaterial({ color: 0x2e2a22 });      // 鼻
    var eye = new THREE.MeshBasicMaterial({ color: 0x241a10 });         // 眼

    // —— 躯干（沿 Z 轴，头朝 +Z）——
    sph(g, 0.55, coat, 0, 0.85, 0, 1.0, 0.72, 1.5);
    // 腹部浅色
    sph(g, 0.55, belly, 0, 0.72, 0.05, 0.82, 0.45, 1.15);

    // —— 驼峰（大椭圆球顶在背上）——
    sph(g, 0.42, coat, 0, 1.35, 0, 0.9, 0.7, 0.85);
    // 驼峰顶略凸的小结
    sph(g, 0.16, coat, 0, 1.5, 0, 1, 0.8, 1);

    // —— 颈部（长颈，向前上方抬起）——
    var neck = addMesh(g, new THREE.CylinderGeometry(0.16, 0.26, 0.85, 10), coat, 0, 1.35, 0.72, -0.7, 0, 0);
    neck.scale.set(1, 1, 0.85);

    // —— 头（小头）——
    sph(g, 0.22, coat, 0, 1.72, 1.15, 1.0, 0.85, 1.3);
    // 吻部前伸
    sph(g, 0.14, coat, 0, 1.66, 1.42, 0.85, 0.75, 1.2);
    // 鼻头
    addMesh(g, new THREE.SphereGeometry(0.06, 8, 6), dark, 0, 1.62, 1.56);
    // 眼睛
    addMesh(g, new THREE.SphereGeometry(0.035, 8, 6), eye, -0.12, 1.76, 1.28);
    addMesh(g, new THREE.SphereGeometry(0.035, 8, 6), eye, 0.12, 1.76, 1.28);
    // 小圆耳
    for (var s = -1; s <= 1; s += 2) {
      addMesh(g, new THREE.SphereGeometry(0.05, 8, 6), coat, s * 0.1, 1.88, 1.12);
    }

    // —— 四条细长腿（末端深色蹄，脚底 y=0）——
    var legP = [[-0.34, 0.3], [0.34, 0.3], [-0.32, -0.75], [0.32, -0.75]];
    for (var i = 0; i < 4; i++) {
      var lx = legP[i][0], lz = legP[i][1];
      // 大腿/上腿
      addMesh(g, new THREE.CylinderGeometry(0.09, 0.06, 0.55, 8), coat, lx, 0.65, lz, 0, 0, 0);
      // 小腿
      addMesh(g, new THREE.CylinderGeometry(0.055, 0.04, 0.45, 8), coat, lx, 0.22, lz, 0, 0, 0);
      // 蹄（深色）
      addMesh(g, new THREE.SphereGeometry(0.05, 8, 6), hoof, lx, 0.04, lz, 1, 0.7, 1.2);
    }

    // —— 尾巴（短粗，末端一撮毛）——
    var tail = addMesh(g, new THREE.CylinderGeometry(0.05, 0.08, 0.28, 8), coat, 0, 0.95, -0.95, 0.3, 0, 0);
    // 尾端毛球
    addMesh(g, new THREE.SphereGeometry(0.08, 8, 6), belly, 0, 1.0, -1.12);

    return g;
  }
});
