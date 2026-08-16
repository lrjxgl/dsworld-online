/**
 * 动物素材：河马
 * 形象：巨大灰粉河马——圆胖身体、宽大嘴(前突扁盒+粉色口内)、小耳小眼、四条粗短腿、短尾。
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'hippo',
  name: '河马',
  category: '动物',
  description: '巨大灰粉河马：圆胖身体、宽大嘴(前突扁盒+粉色口内)、小耳小眼、四条粗短腿、短尾。',
  use: '河流/湿地 · 野生动物 · 河马',
  flat: false,
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(2.2); // 体型缩放：河马比人大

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
    var skin = new THREE.MeshLambertMaterial({ color: 0x9a8a80 });       // 灰粉
    var skinLight = new THREE.MeshLambertMaterial({ color: 0xae9f95 }); // 浅灰粉（腹）
    var mouth = new THREE.MeshLambertMaterial({ color: 0xd88a92 });     // 粉色口内
    var lip = new THREE.MeshLambertMaterial({ color: 0xb07a70 });       // 深唇
    var dark = new THREE.MeshLambertMaterial({ color: 0x7a6a60 });      // 深色（褶/耳）
    var eye = new THREE.MeshBasicMaterial({ color: 0x1a1208 });         // 眼

    // —— 躯干（巨大圆胖，头朝 +Z）——
    sph(g, 0.8, skin, 0, 0.95, 0, 1.1, 0.9, 1.4);
    // 腹部
    sph(g, 0.8, skinLight, 0, 0.75, 0.1, 0.95, 0.65, 1.25);

    // —— 头（巨大圆胖，前下方低垂）——
    sph(g, 0.55, skin, 0, 1.05, 0.8, 1.0, 0.8, 1.0);
    // 鼻梁（上突）
    sph(g, 0.42, skin, 0, 1.2, 1.0, 1.0, 0.85, 1.0);
    // 鼻孔
    addMesh(g, new THREE.SphereGeometry(0.06, 8, 6), dark, -0.1, 1.28, 1.25);
    addMesh(g, new THREE.SphereGeometry(0.06, 8, 6), dark, 0.1, 1.28, 1.25);

    // —— 宽大嘴（前突扁盒 + 粉色口内）——
    // 上唇/嘴部前突扁盒
    var mouthBox = addMesh(g, new THREE.BoxGeometry(0.55, 0.32, 0.6), skin, 0, 0.92, 1.35, 0.1, 0, 0);
    // 粉色口内（在下颌内侧）
    var mouthPink = addMesh(g, new THREE.BoxGeometry(0.45, 0.2, 0.5), mouth, 0, 0.82, 1.42, 0.05, 0, 0);
    // 下唇（深色）
    addMesh(g, new THREE.BoxGeometry(0.5, 0.14, 0.55), lip, 0, 0.78, 1.35, 0.05, 0, 0);
    // 前突鼻尖
    sph(g, 0.2, skin, 0, 0.95, 1.6, 1, 0.7, 0.8);

    // —— 小圆耳 ——
    for (var s = -1; s <= 1; s += 2) {
      sph(g, 0.08, skin, s * 0.26, 1.5, 0.85, 1, 0.8, 0.5);
    }

    // —— 小眼睛（高居于头侧）——
    addMesh(g, new THREE.SphereGeometry(0.05, 8, 6), eye, -0.24, 1.35, 0.95);
    addMesh(g, new THREE.SphereGeometry(0.05, 8, 6), eye, 0.24, 1.35, 0.95);

    // —— 厚皮褶皱（浅贴扁球）——
    var wrinkle = dark;
    var wrkP = [
      [0, 1.15, -0.5, 0.12, 1, 1.5, 1],
      [0, 1.0, 0.1, 0.11, 1, 1.4, 1],
      [0, 1.2, 0.55, 0.1, 1, 1.3, 1],
      [-0.35, 1.1, 0.3, 0.09, 1, 1.3, 1],
      [0.35, 1.1, 0.3, 0.09, 1, 1.3, 1]
    ];
    for (var w = 0; w < wrkP.length; w++) {
      var wp = wrkP[w];
      var ws = sph(g, wp[3], wrinkle, wp[0], wp[1], wp[2], 1, 1, 1.3);
      ws.scale.set(wp[4], wp[5], wp[6]);
    }

    // —— 四条粗短腿（圆柱，脚底 y=0）——
    var legMat = skin;
    var legP = [[-0.4, 0.45], [0.4, 0.45], [-0.38, -0.65], [0.38, -0.65]];
    for (var i = 0; i < 4; i++) {
      var lx = legP[i][0], lz = legP[i][1];
      addMesh(g, new THREE.CylinderGeometry(0.2, 0.18, 0.7, 10), legMat, lx, 0.35, lz);
      // 脚（宽扁）
      addMesh(g, new THREE.SphereGeometry(0.19, 10, 8), skinLight, lx, 0.05, lz + 0.03, 1, 0.5, 1.2);
    }

    // —— 短尾 ——
    var tail = addMesh(g, new THREE.CylinderGeometry(0.07, 0.08, 0.3, 8), skin, 0, 1.15, -1.05, 0.3, 0, 0);
    tail.scale.set(1, 1, 0.7);
    sph(g, 0.08, skin, 0, 1.05, -1.28, 1, 1, 1);

    return g;
  }
});
