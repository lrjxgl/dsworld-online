window.SG = window.SG || {};

// 共享底层工具（来自 js/models.js，见 SG.MODELS）
var addMesh = SG.MODELS.addMesh;

// ============================================================
//  废墟拱门构建（原 models.js 的 buildRuinArch，已内联至此，真正独立）
// ============================================================
/** 废墟拱门：古城遗迹的断壁残垣 */
function buildRuinArch() {
  const g = new THREE.Group();
  const stoneMat = new THREE.MeshLambertMaterial({ color: 0x8a8278 });
  const darkMat = new THREE.MeshLambertMaterial({ color: 0x5a5448 });
  // 左柱
  addMesh(g, new THREE.BoxGeometry(0.8, 3.5, 0.8), stoneMat, -1.5, 1.75, 0);
  // 右柱（半塌，矮一截）
  addMesh(g, new THREE.BoxGeometry(0.8, 2.2, 0.8), stoneMat, 1.5, 1.1, 0);
  // 拱顶（半圆，用 TorusGeometry 截取一段）
  const arch = addMesh(g, new THREE.TorusGeometry(1.5, 0.35, 6, 12, Math.PI), stoneMat, 0, 3.5, 0);
  arch.rotation.z = 0;
  // 碎落的石块
  addMesh(g, new THREE.DodecahedronGeometry(0.5), darkMat, 1.8, 0.25, 0.5);
  addMesh(g, new THREE.DodecahedronGeometry(0.4), darkMat, -1.8, 0.2, -0.4);
  // 苔藓点缀
  const mossMat = new THREE.MeshLambertMaterial({ color: 0x4a6a3a });
  addMesh(g, new THREE.BoxGeometry(0.5, 0.15, 0.5), mossMat, -1.5, 3.4, 0);
  return g;
}

// 兼容 main.js 等核心代码对 SG.MODELS.buildRuinArch 的直接调用
SG.MODELS.buildRuinArch = buildRuinArch;

SG.STATIC_OBJECT_MODELS.register({
  id: 'ruin_arch',
  name: '废墟拱门',
  category: '遗迹建筑',
  description: '残破石拱门，水战遗迹',
  use: '5关×10',
  flat: false,
  fn: function(opts) {
    return buildRuinArch();
  }
});
