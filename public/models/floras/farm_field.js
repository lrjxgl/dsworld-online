window.SG = window.SG || {};

// 共享底层工具（来自 js/models.js，见 SG.MODELS）
var addMesh = SG.MODELS.addMesh;
var shade = SG.MODELS.shade;

// ============================================================
//  百亩粮田构建（中立可收割资源：农民收割粮食，库存随收割减少）
// ============================================================
/** 百亩粮田：大片田埂 + 成排麦穗 + 田垄边界 + 稻草人 */
function buildFarmFieldResource() {
  const g = new THREE.Group();
  // 田埂底座（深棕土壤，长宽约 10×10）
  addMesh(g, new THREE.BoxGeometry(10, 0.2, 10), new THREE.MeshLambertMaterial({ color: 0x5a3a1a }), 0, 0.1, 0);
  // 田垄边界（四边低矮土埂）
  const edgeMat = new THREE.MeshLambertMaterial({ color: 0x4a2f12 });
  addMesh(g, new THREE.BoxGeometry(10.4, 0.25, 0.4), edgeMat, 0, 0.18, -5);
  addMesh(g, new THREE.BoxGeometry(10.4, 0.25, 0.4), edgeMat, 0, 0.18, 5);
  addMesh(g, new THREE.BoxGeometry(0.4, 0.25, 10.4), edgeMat, -5, 0.18, 0);
  addMesh(g, new THREE.BoxGeometry(0.4, 0.25, 10.4), edgeMat, 5, 0.18, 0);
  // 麦穗垄（多条横向金色垄）
  const cropMat = new THREE.MeshLambertMaterial({ color: 0xd4a73a });
  for (let i = 0; i < 9; i++) {
    const z = -4.4 + i * 1.1;
    addMesh(g, new THREE.BoxGeometry(9.6, 0.4, 0.45), cropMat, 0, 0.36, z);
    // 垄上麦穗颗粒点缀
    for (let j = 0; j < 12; j++) {
      const x = -4.4 + j * 0.8;
      addMesh(g, new THREE.SphereGeometry(0.12, 5, 4), new THREE.MeshLambertMaterial({ color: shade(cropMat.color, 0.15) }), x, 0.58, z);
    }
  }
  // 中央稻草人
  const strawMat = new THREE.MeshLambertMaterial({ color: 0xc8a04a });
  addMesh(g, new THREE.CylinderGeometry(0.08, 0.08, 2.2, 5), strawMat, 0, 1.2, 0);   // 杆
  const cross = addMesh(g, new THREE.CylinderGeometry(0.07, 0.07, 1.2, 5), strawMat, 0, 1.6, 0);
  cross.rotation.z = Math.PI / 2;
  addMesh(g, new THREE.SphereGeometry(0.22, 6, 5), new THREE.MeshLambertMaterial({ color: 0x8a6a3a }), 0, 2.3, 0);   // 头
  addMesh(g, new THREE.ConeGeometry(0.36, 0.3, 6), new THREE.MeshLambertMaterial({ color: 0xb8942a }), 0, 2.5, 0);   // 草帽
  return g;
}

// 兼容 main.js 等核心代码对 SG.MODELS.buildFarmFieldResource 的直接调用
SG.MODELS.buildFarmFieldResource = buildFarmFieldResource;

SG.FLORA_MODELS.register({
  id: 'farm_field',
  name: '百亩粮田',
  category: '植被森林',
  description: '大片麦田，中立资源：任何农民可收割粮食（库存有限，收割减少），收割的粮食存入粮仓',
  use: '全部关卡 · 随机分布农田 · 农民采粮',
  flat: false,
  fn: function (opts) {
    return buildFarmFieldResource();
  }
});
