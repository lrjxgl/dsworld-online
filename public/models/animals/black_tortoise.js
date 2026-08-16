/**
 * 动物素材：玄武
 * 形象：北方四象之一——黑甲玄龟背负青蛇，龟蛇相缠。
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'black_tortoise',
  name: '玄武',
  category: '动物',
  description: '北方神兽：黑甲玄龟背负青蛇，龟蛇相缠、龟身伏地。',
  use: '神话场景 · 北方神兽 · 祥瑞',
  flat: false,
  stats: { hp: 850, atk: 32, def: 32, atkRange: 2.0, atkArea: 2, atkCd: 1.6, moveSpeed: 2.8 },
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(3.5); // 体型缩放：玄武为大体型神兽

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
    var shell = new THREE.MeshLambertMaterial({ color: 0x2f3a2f });  // 墨绿龟甲
    var shellDark = new THREE.MeshLambertMaterial({ color: 0x1c241c }); // 甲纹
    var skin = new THREE.MeshLambertMaterial({ color: 0x39423a });   // 龟肤
    var snake = new THREE.MeshLambertMaterial({ color: 0x2e8b57 });  // 青蛇
    var snakeBelly = new THREE.MeshLambertMaterial({ color: 0xc9e8d0 }); // 蛇腹
    var eye = new THREE.MeshBasicMaterial({ color: 0x1a1a1a });      // 眼

    // —— 龟身（伏地，头朝 +Z）——
    // 身体
    sph(g, 0.5, skin, 0, 0.28, 0, 1.0, 0.55, 1.35);
    // 龟甲（穹顶）
    sph(g, 0.55, shell, 0, 0.34, 0, 1.05, 0.55, 1.15);
    // 甲纹（中央脊线 + 六边形暗示）
    addMesh(g, new THREE.BoxGeometry(0.08, 0.06, 0.9), shellDark, 0, 0.55, 0, 0, 0, 0);
    for (var p = -0.5; p <= 0.5; p += 0.25) {
      sph(g, 0.13, shellDark, 0, 0.52, p, 1, 0.4, 1);
    }
    // 甲缘
    sph(g, 0.55, shellDark, 0, 0.22, 0, 1.08, 0.18, 1.2);

    // —— 头（前伸）——
    sph(g, 0.22, skin, 0, 0.34, 0.90, 1.0, 0.8, 1.2);
    // 吻
    addMesh(g, new THREE.SphereGeometry(0.1, 10, 8), skin, 0, 0.32, 1.14);
    // 眼
    addMesh(g, new THREE.SphereGeometry(0.035, 6, 4), eye, -0.08, 0.40, 1.02);
    addMesh(g, new THREE.SphereGeometry(0.035, 6, 4), eye, 0.08, 0.40, 1.02);
    // 鼻孔
    addMesh(g, new THREE.SphereGeometry(0.02, 5, 4), shellDark, -0.03, 0.36, 1.20);
    addMesh(g, new THREE.SphereGeometry(0.02, 5, 4), shellDark, 0.03, 0.36, 1.20);

    // —— 四足 ——
    var legP = [[-0.42, 0.35], [0.42, 0.35], [-0.42, -0.42], [0.42, -0.42]];
    for (var i = 0; i < 4; i++) {
      var lx = legP[i][0], lz = legP[i][1];
      sph(g, 0.13, skin, lx, 0.12, lz, 1.3, 0.7, 1.2);
      addMesh(g, new THREE.SphereGeometry(0.09, 8, 6), skin, lx, 0.03, lz + 0.02, 1.2, 0.5, 1.4);
    }

    // —— 短尾 ——
    addMesh(g, new THREE.ConeGeometry(0.09, 0.22, 6), skin, 0, 0.20, -0.85, Math.PI / 2, 0, 0);

    // —— 青蛇（缠绕在龟甲上）——
    var snakeG = new THREE.Group();
    snakeG.position.set(0, 0.30, 0);
    g.add(snakeG);
    // 蛇身（沿甲面盘绕）
    var coil = [
      [-0.30, 0.30, -0.15], [0.0, 0.42, -0.05], [0.30, 0.32, 0.05],
      [0.10, 0.52, 0.20], [-0.15, 0.44, 0.30], [0.10, 0.58, 0.35]
    ];
    for (var ci = 0; ci < coil.length; ci++) {
      var c = coil[ci];
      sph(snakeG, 0.08, snake, c[0], c[1], c[2], 1, 1, 1);
    }
    // 蛇头（扬起）
    sph(snakeG, 0.09, snake, 0.12, 0.72, 0.40, 1, 0.9, 1);
    // 蛇眼
    addMesh(snakeG, new THREE.SphereGeometry(0.02, 5, 4), eye, 0.16, 0.75, 0.38);
    // 蛇信
    var tong = addMesh(snakeG, new THREE.BoxGeometry(0.015, 0.015, 0.14), new THREE.MeshLambertMaterial({ color: 0xe04040 }), 0.16, 0.70, 0.48);
    tong.rotation.x = -0.2;
    // 蛇尾（垂到甲下）
    sph(snakeG, 0.05, snake, -0.42, 0.18, -0.25, 0.8, 0.8, 1);

    return g;
  }
});
