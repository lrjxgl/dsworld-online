window.SG = window.SG || {};

// 共享底层工具（来自 js/models.js，见 SG.MODELS）
var addMesh = SG.MODELS.addMesh;

// ============================================================
//  废墟石柱构建（原 models.js 的 buildRuinColumn，已内联至此，真正独立）
// ============================================================
/** 废墟石柱：断裂的古罗马式圆柱（城市街道遗迹） */
function buildRuinColumn() {
  const g = new THREE.Group();
  const stoneMat = new THREE.MeshLambertMaterial({ color: 0x9a9088 });
  const darkMat = new THREE.MeshLambertMaterial({ color: 0x6a6258 });
  const h = 2 + Math.random() * 3;
  const broken = Math.random() < 0.5;
  // 柱础
  addMesh(g, new THREE.BoxGeometry(1.1, 0.3, 1.1), darkMat, 0, 0.15, 0);
  // 柱身（带凹槽纹理用多段圆柱模拟）
  const segs = Math.floor(h / 0.6);
  for (let i = 0; i < segs; i++) {
    addMesh(g, new THREE.CylinderGeometry(0.35, 0.38, 0.55, 8), stoneMat, 0, 0.4 + i * 0.6, 0);
  }
  // 柱头（完整时才有，断裂则顶部留参差断面）
  if (!broken) {
    addMesh(g, new THREE.BoxGeometry(0.9, 0.2, 0.9), darkMat, 0, 0.4 + segs * 0.6, 0);
  } else {
    addMesh(g, new THREE.DodecahedronGeometry(0.4), stoneMat, 0, 0.4 + segs * 0.6, 0);
  }
  // 底部碎石
  for (let i = 0; i < 3; i++) {
    const a = Math.random() * Math.PI * 2;
    addMesh(g, new THREE.DodecahedronGeometry(0.2 + Math.random() * 0.3), darkMat,
      Math.cos(a) * (0.8 + Math.random() * 0.6), 0.15, Math.sin(a) * (0.8 + Math.random() * 0.6));
  }
  return g;
}

// 兼容 main.js 等核心代码对 SG.MODELS.buildRuinColumn 的直接调用
SG.MODELS.buildRuinColumn = buildRuinColumn;

SG.STATIC_OBJECT_MODELS.register({
  id: 'ruin_column',
  name: '废墟石柱',
  category: '遗迹建筑',
  description: '残破石柱，冰雪废墟点缀',
  use: '6关×20',
  flat: false,
  fn: function(opts) {
    return buildRuinColumn();
  }
});
