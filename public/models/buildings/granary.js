window.SG = window.SG || {};

// 共享底层工具（来自 js/models.js，见 SG.MODELS）
var addMesh = SG.MODELS.addMesh;
var shade = SG.MODELS.shade;

// ============================================================
//  粮仓构建（农民收割的粮食交付到此存放）
// ============================================================
/** 粮仓：木质高脚粮仓 + 斜顶 + 门前粮袋 */
function buildGranaryBldg(lv) {
  const g = new THREE.Group();
  const s = 1 + (lv || 0) * 0.08;
  const woodMat = new THREE.MeshLambertMaterial({ color: 0x8a5a2a });
  const woodDark = new THREE.MeshLambertMaterial({ color: 0x6b4420 });
  const roofMat = new THREE.MeshLambertMaterial({ color: 0xa33a2a });
  const sackMat = new THREE.MeshLambertMaterial({ color: 0xc9a86a });

  // 高脚平台（四根立柱 + 木板底）
  for (let i = 0; i < 4; i++) {
    const px = (i % 2 === 0 ? -1 : 1) * 1.1;
    const pz = (i < 2 ? -1 : 1) * 1.1;
    addMesh(g, new THREE.CylinderGeometry(0.08, 0.08, 1.0, 6), woodDark, px, 0.5, pz);
  }
  addMesh(g, new THREE.BoxGeometry(2.6 * s, 0.15, 2.6 * s), woodMat, 0, 1.05, 0);

  // 仓身（木板墙）
  addMesh(g, new THREE.BoxGeometry(2.3 * s, 1.6 * s, 2.3 * s), woodMat, 0, 1.95, 0);
  // 仓身横板纹理
  for (let i = 0; i < 4; i++) {
    addMesh(g, new THREE.BoxGeometry(2.32 * s, 0.08, 2.32 * s), woodDark, 0, 1.35 + i * 0.4, 0);
  }
  // 正面门洞
  addMesh(g, new THREE.BoxGeometry(0.7, 1.1, 0.06), new THREE.MeshLambertMaterial({ color: 0x3a2410 }), 0, 1.55, 1.16 * s);

  // 斜顶（四坡屋顶）
  addMesh(g, new THREE.ConeGeometry(1.8 * s, 1.0, 4), roofMat, 0, 3.3, 0);

  // 门前粮袋（圆鼓鼓的粮袋）
  for (let i = 0; i < 3; i++) {
    const bx = -0.8 + i * 0.8;
    addMesh(g, new THREE.SphereGeometry(0.42, 8, 6), sackMat, bx, 0.62, 1.8 * s);
    addMesh(g, new THREE.CircleGeometry(0.24, 6), woodDark, bx, 0.9, 1.8 * s + 0.4);
  }
  // 仓侧粮袋
  addMesh(g, new THREE.SphereGeometry(0.4, 8, 6), sackMat, 1.7 * s, 0.6, -0.5);
  return g;
}

// 兼容 main.js 等核心代码对 SG.MODELS.buildGranaryBldg 的直接调用
SG.MODELS.buildGranaryBldg = buildGranaryBldg;

SG.BUILDING_MODELS.register({
  id: 'granary',
  name: '粮仓',
  category: '建筑设施',
  description: '存放收割的粮食，农民采粮交付站',
  use: '全部关卡 · 农民采粮后交付存储',
  flat: false,
  fn: function (opts) {
    opts = opts || {};
    return buildGranaryBldg(opts.lv || 1);
  }
});
