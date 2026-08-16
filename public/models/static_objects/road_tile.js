window.SG = window.SG || {};

// 共享底层工具（来自 js/models.js，见 SG.MODELS）
var addMesh = SG.MODELS.addMesh;

// ============================================================
//  石板路构建（原 models.js 的 buildRoadTile，已内联至此，真正独立）
// ============================================================
/** 石板路：城市街道遗迹的铺地石板 */
function buildRoadTile() {
  const g = new THREE.Group();
  const stoneMat = new THREE.MeshLambertMaterial({ color: 0x8a8278 });
  const darkMat = new THREE.MeshLambertMaterial({ color: 0x6a6258 });
  // 石板（3x3 网格，错落铺设）
  for (let i = -1; i <= 1; i++) {
    for (let j = -1; j <= 1; j++) {
      const w = 1.4 + Math.random() * 0.3;
      const d = 1.4 + Math.random() * 0.3;
      const m = addMesh(g, new THREE.BoxGeometry(w, 0.12, d),
        Math.random() < 0.3 ? darkMat : stoneMat,
        i * 1.6 + (Math.random() - 0.5) * 0.2, 0.06, j * 1.6 + (Math.random() - 0.5) * 0.2);
    }
  }
  // 缝隙杂草
  if (Math.random() < 0.5) {
    const grassMat = new THREE.MeshLambertMaterial({ color: 0x4a7a3a });
    addMesh(g, new THREE.ConeGeometry(0.12, 0.3, 4), grassMat,
      (Math.random() - 0.5) * 3, 0.15, (Math.random() - 0.5) * 3);
  }
  return g;
}

// 兼容 main.js 等核心代码对 SG.MODELS.buildRoadTile 的直接调用
SG.MODELS.buildRoadTile = buildRoadTile;

SG.STATIC_OBJECT_MODELS.register({
  id: 'road_tile',
  name: '石板路',
  category: '遗迹建筑',
  description: '城市街道遗迹铺地石板，3×3 错落铺设',
  use: 'models.js 已定义（暂未使用）',
  flat: false,
  fn: function(opts) {
    return buildRoadTile();
  }
});
