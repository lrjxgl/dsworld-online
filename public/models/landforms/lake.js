window.SG = window.SG || {};

// ============================================================
//  湖泊构建（原 models.js 的 buildLake，已内联至此，真正独立）
// ============================================================
/** 大湖泊：放在陆地上的湖泊（蓝色水面 + 泥土岸 + 草地过渡 + 碎石水草） */
function buildLake(radius) {
  radius = radius || 20;
  const g = new THREE.Group();
  var waterMat = new THREE.MeshLambertMaterial({ color: 0x2a7ab8 });
  var deepMat = new THREE.MeshLambertMaterial({ color: 0x1a4a7a });
  var bankMat = new THREE.MeshLambertMaterial({ color: 0x6a5a40 });
  var edgeMat = new THREE.MeshLambertMaterial({ color: 0x4a6a3a, transparent: true, opacity: 0.6 });
  var reedMat = new THREE.MeshLambertMaterial({ color: 0x4a7a3a });
  var rockMat = new THREE.MeshLambertMaterial({ color: 0x6a6258 });

  // 水面（抬高到 y=0.15，彻底脱离地面平面避免被遮挡）
  var water = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.85, 28), waterMat);
  water.rotation.x = -Math.PI / 2; water.position.y = 0.15;
  g.add(water);

  // 中心深水色
  var deep = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.45, 20), deepMat);
  deep.rotation.x = -Math.PI / 2; deep.position.y = 0.17;
  g.add(deep);

  // 泥土岸（高于水面，形成环湖陆地）
  var bank = new THREE.Mesh(new THREE.RingGeometry(radius * 0.85, radius * 1.2, 28), bankMat);
  bank.rotation.x = -Math.PI / 2; bank.position.y = 0.25;
  g.add(bank);

  // 草地过渡带（半透明融入周围地面）
  var edge = new THREE.Mesh(new THREE.RingGeometry(radius * 1.2, radius * 1.5, 28), edgeMat);
  edge.rotation.x = -Math.PI / 2; edge.position.y = 0.1;
  g.add(edge);

  // 岸边碎石点缀
  for (var i = 0; i < 10; i++) {
    var a = Math.random() * Math.PI * 2;
    var rr = radius * (0.9 + Math.random() * 0.35);
    var sz = 0.8 + Math.random() * 1.2;
    var rock = new THREE.Mesh(new THREE.DodecahedronGeometry(sz), rockMat);
    rock.position.set(Math.cos(a) * rr, sz * 0.3, Math.sin(a) * rr);
    g.add(rock);
  }

  // 岸边水草
  for (var j = 0; j < 8; j++) {
    var ja = Math.random() * Math.PI * 2;
    var jr = radius * (0.85 + Math.random() * 0.15);
    var reed = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 1.4, 4), reedMat);
    reed.position.set(Math.cos(ja) * jr, 0.7, Math.sin(ja) * jr);
    g.add(reed);
  }
  return g;
}

// 兼容 main.js 等核心代码对 SG.MODELS.buildLake 的直接调用
SG.MODELS.buildLake = buildLake;

SG.LANDFORM_MODELS.register({
  id: 'lake',
  name: '湖泊',
  category: '地形地貌',
  description: '陆地中的湖泊：实心蓝水面 + 宽阔岸边泥土陆地 + 碎石水草点缀，带碰撞体',
  use: '1关×8 · 2关×2 · 4关×3 · 5关×4 · 6关×2冰湖',
  flat: false,
  fn: function(opts) {
    opts = opts || {};
    return buildLake(opts.r || 14);
  }
});
