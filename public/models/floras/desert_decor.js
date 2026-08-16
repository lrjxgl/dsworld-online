window.SG = window.SG || {};

// 共享底层工具（来自 js/models.js，见 SG.MODELS）
var addMesh = SG.MODELS.addMesh;

// ============================================================
//  沙漠装饰构建（原 models.js 的 buildDesertDecor，已内联至此，真正独立）
// ============================================================
/** 沙漠仙人掌 / 枯木桩 */
function buildDesertDecor() {
  const g = new THREE.Group();
  const cactusMat = new THREE.MeshLambertMaterial({ color: 0x6a8a4a });
  const woodMat = new THREE.MeshLambertMaterial({ color: 0x8a7a5a });
  if (Math.random() < 0.5) {
    // 仙人掌
    const h = 2 + Math.random() * 2;
    addMesh(g, new THREE.CylinderGeometry(0.4, 0.5, h, 7), cactusMat, 0, h / 2, 0);
    // 侧枝
    if (Math.random() < 0.6) {
      const sh = 1 + Math.random();
      const arm = addMesh(g, new THREE.CylinderGeometry(0.25, 0.3, sh, 6), cactusMat, 0.5, h * 0.5, 0);
      arm.rotation.z = -0.8;
      addMesh(g, new THREE.CylinderGeometry(0.25, 0.3, sh * 0.8, 6), cactusMat, 0.5, h * 0.5 + sh * 0.5, 0);
    }
  } else {
    // 枯木桩
    const h = 1.5 + Math.random() * 1.5;
    const log = addMesh(g, new THREE.CylinderGeometry(0.3, 0.45, h, 5), woodMat, 0, h / 2, 0);
    log.rotation.y = Math.random() * Math.PI;
    // 断枝
    for (let i = 0; i < 2; i++) {
      const a = Math.random() * Math.PI * 2;
      const branch = addMesh(g, new THREE.CylinderGeometry(0.1, 0.15, 1, 4), woodMat, Math.cos(a) * 0.3, h * 0.6, Math.sin(a) * 0.3);
      branch.rotation.z = a;
    }
  }
  return g;
}

// 兼容 main.js 等核心代码对 SG.MODELS.buildDesertDecor 的直接调用
SG.MODELS.buildDesertDecor = buildDesertDecor;

SG.FLORA_MODELS.register({
  id: 'desert_decor',
  name: '沙漠装饰',
  category: '植被森林',
  description: '仙人掌 / 枯木桩，沙漠地形预留素材',
  use: 'models.js 已定义（暂未使用）',
  flat: false,
  fn: function(opts) {
    return buildDesertDecor();
  }
});
