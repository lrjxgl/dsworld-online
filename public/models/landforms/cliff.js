window.SG = window.SG || {};

// 共享底层工具（来自 js/models.js，见 SG.MODELS）
var addMesh = SG.MODELS.addMesh;

// ============================================================
//  悬崖构建（原 models.js 的 buildCliff，已内联至此，真正独立）
// ============================================================
/** 悬崖峭壁：大型岩石体，可作为天然屏障 */
function buildCliff() {
  const g = new THREE.Group();
  const rockMat = new THREE.MeshLambertMaterial({ color: 0x6a6258 });
  const darkMat = new THREE.MeshLambertMaterial({ color: 0x4a443e });
  const mossMat = new THREE.MeshLambertMaterial({ color: 0x4a6a3a });
  // 主体（不规则大石块）
  const mainGeo = new THREE.DodecahedronGeometry(3 + Math.random() * 2);
  const main = addMesh(g, mainGeo, rockMat, 0, 2, 0);
  main.scale.set(1.4, 1.2, 1);
  main.rotation.y = Math.random() * Math.PI;
  // 附属碎岩
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.random() * 0.5;
    const r = 2.5 + Math.random() * 1.5;
    const sz = 0.8 + Math.random() * 1.2;
    const m = addMesh(g, new THREE.DodecahedronGeometry(sz), darkMat,
      Math.cos(a) * r, 0.5 + Math.random() * 0.8, Math.sin(a) * r);
    m.scale.y = 0.6;
  }
  // 顶部苔藓
  addMesh(g, new THREE.SphereGeometry(1.5, 6, 4), mossMat, 0, 3.5, 0).scale.set(1.3, 0.3, 1);
  return g;
}

// 兼容 main.js 等核心代码对 SG.MODELS.buildCliff 的直接调用
SG.MODELS.buildCliff = buildCliff;

SG.LANDFORM_MODELS.register({
  id: 'cliff',
  name: '悬崖',
  category: '地形地貌',
  description: '陡峭崖壁，层状岩体',
  use: '2关×20',
  flat: false,
  fn: function(opts) {
    return buildCliff();
  }
});
