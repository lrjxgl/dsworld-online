window.SG = window.SG || {};

// 共享底层工具（来自 js/models.js，见 SG.MODELS）
var addMesh = SG.MODELS.addMesh;

// ============================================================
//  雪山构建（原 models.js 的 buildSnowMountain，已内联至此，真正独立）
// ============================================================
function buildSnowMountain() {
  const g = new THREE.Group();
  const rockMat = new THREE.MeshLambertMaterial({ color: 0x6a6258 });
  const snowMat = new THREE.MeshLambertMaterial({ color: 0xe8eef0 });
  // 主峰
  const h = 18 + Math.random() * 10;
  const peak = addMesh(g, new THREE.ConeGeometry(8 + Math.random() * 4, h, 7), rockMat, 0, h / 2, 0);
  // 雪冠（上半部分白色）
  addMesh(g, new THREE.ConeGeometry(5 + Math.random() * 2, h * 0.55, 7), snowMat, 0, h * 0.55, 0);
  // 副峰
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const r = 6 + Math.random() * 4;
    const sh = 8 + Math.random() * 6;
    addMesh(g, new THREE.ConeGeometry(4 + Math.random() * 3, sh, 6), rockMat, Math.cos(a) * r, sh / 2, Math.sin(a) * r);
    addMesh(g, new THREE.ConeGeometry(2.5, sh * 0.5, 6), snowMat, Math.cos(a) * r, sh * 0.6, Math.sin(a) * r);
  }
  // 山脚碎石
  for (let i = 0; i < 5; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 8 + Math.random() * 5;
    addMesh(g, new THREE.DodecahedronGeometry(0.8 + Math.random() * 1), snowMat, Math.cos(a) * r, 0.3, Math.sin(a) * r);
  }
  return g;
}

// 兼容 main.js 等核心代码对 SG.MODELS.buildSnowMountain 的直接调用
SG.MODELS.buildSnowMountain = buildSnowMountain;

SG.LANDFORM_MODELS.register({
  id: 'snow_mountain',
  name: '雪山',
  category: '地形地貌',
  description: '白色雪峰，冰雪高原主素材',
  use: '6关×25',
  flat: false,
  fn: function(opts) {
    return buildSnowMountain();
  }
});
