window.SG = window.SG || {};

// 共享底层工具（来自 js/models.js，见 SG.MODELS）
var addMesh = SG.MODELS.addMesh;
var buildTree = SG.MODELS.buildTree;

// ============================================================
//  丘陵构建（原 models.js 的 buildHill，已内联至此，真正独立）
// ============================================================
/** 丘陵：整体覆盖草地植被，边缘平缓延伸到地面，可通行 */
function buildHill(snow) {
  const g = new THREE.Group();
  const r = 50 + Math.random() * 30;                    // 半径 50~80
  const h = 6 + Math.random() * 4;                      // 高度 6~10，坡度极缓
  var grassMat = new THREE.MeshLambertMaterial({ color: snow ? 0xe8eef0 : 0x4a7a3a });
  var darkGrassMat = new THREE.MeshLambertMaterial({ color: snow ? 0xd0d8e0 : 0x3a6a2a });
  var rockMat = new THREE.MeshLambertMaterial({ color: snow ? 0xa0a8b0 : 0x5a5448 });
  var bladeMat = new THREE.MeshLambertMaterial({ color: snow ? 0xd0d8e0 : 0x5a8a4a });
  var dirtMat = new THREE.MeshLambertMaterial({ color: snow ? 0xb8c0c8 : 0x6a6258 });

  var sy = h / r;                                       // 垂直缩放比

  // 主体：草色穹顶（整个表面都是草地），球心 y=0 边缘贴地
  var body = addMesh(g, new THREE.SphereGeometry(r, 20, 14), grassMat, 0, 0, 0);
  body.scale.y = sy;

  // 深色草皮层（略大，底部露出深色边缘，增加层次感）
  var dark = addMesh(g, new THREE.SphereGeometry(r * 1.005, 14, 10), darkGrassMat, 0, -0.3, 0);
  dark.scale.y = sy * 0.96;

  // 计算球面上某点的 y 坐标
  function surfY(dist) {
    var d = Math.min(dist, r * 0.99);
    return Math.sqrt(r * r - d * d) * sy;
  }

  // 山脚岩石（贴近地面）
  var rockCnt = 12 + Math.floor(Math.random() * 6);
  for (var i = 0; i < rockCnt; i++) {
    var a = (i / rockCnt) * Math.PI * 2 + Math.random() * 0.5;
    var rr = r * (0.82 + Math.random() * 0.15);
    var sz = 1.0 + Math.random() * 1.6;
    addMesh(g, new THREE.DodecahedronGeometry(sz), rockMat,
      Math.cos(a) * rr, sz * 0.2, Math.sin(a) * rr);
  }

  // 树木散布在整个丘陵表面（8~14 棵，从顶部到 0.8r 处）
  var treeCnt = 8 + Math.floor(Math.random() * 7);
  for (var t = 0; t < treeCnt; t++) {
    var ta = Math.random() * Math.PI * 2;
    var tr = Math.random() * r * 0.8;
    var tree = buildTree();
    var ts = 1.4 + Math.random() * 1.0;
    tree.scale.set(ts, ts, ts);
    tree.position.set(Math.cos(ta) * tr, surfY(tr), Math.sin(ta) * tr);
    tree.rotation.y = Math.random() * Math.PI;
    g.add(tree);
  }

  // 草丛密布整个丘陵（30~50 株，覆盖到 0.9r）
  var grassCnt = 30 + Math.floor(Math.random() * 20);
  for (var gi = 0; gi < grassCnt; gi++) {
    var ga = Math.random() * Math.PI * 2;
    var gr = Math.random() * r * 0.9;
    var bs = 0.16 + Math.random() * 0.18;
    addMesh(g, new THREE.ConeGeometry(bs, 0.5 + Math.random() * 0.6, 4), bladeMat,
      Math.cos(ga) * gr, surfY(gr), Math.sin(ga) * gr);
  }

  // 灌木丛点缀（6~10 丛，散布在山坡中段）
  var bushCnt = 6 + Math.floor(Math.random() * 5);
  for (var bi = 0; bi < bushCnt; bi++) {
    var ba = Math.random() * Math.PI * 2;
    var br = r * (0.3 + Math.random() * 0.5);
    var bush = new THREE.Group();
    for (var s = 0; s < 4; s++) {
      addMesh(bush, new THREE.SphereGeometry(0.5 + Math.random() * 0.4, 6, 5),
        Math.random() < 0.5 ? darkGrassMat : bladeMat,
        (Math.random() - 0.5) * 0.8, 0.3, (Math.random() - 0.5) * 0.8);
    }
    bush.position.set(Math.cos(ba) * br, surfY(br), Math.sin(ba) * br);
    g.add(bush);
  }
  // 暴露丘陵半径与高度：main.js 据此让单位贴合丘陵表面行走
  g.userData.hill = { r: r, h: h };
  return g;
}

// 兼容 main.js 等核心代码对 SG.MODELS.buildHill 的直接调用
SG.MODELS.buildHill = buildHill;

SG.LANDFORM_MODELS.register({
  id: 'hill',
  name: '丘陵',
  category: '地形地貌',
  description: '面积巨大(半径50~80)的平缓丘陵，从地面渐升，可通行，顶部有草地与树木，snow=true 为雪地版本',
  use: '1关×35 · 3关×30 · 6关×15(雪丘陵)',
  flat: false,
  fn: function(opts) {
    opts = opts || {};
    return buildHill(!!opts.snow);
  }
});
