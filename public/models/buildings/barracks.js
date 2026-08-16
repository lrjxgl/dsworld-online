window.SG = window.SG || {};

// 共享底层工具（来自 js/models.js，见 SG.MODELS）
var addMesh = SG.MODELS.addMesh;
var shade = SG.MODELS.shade;
var buildBanner = SG.MODELS.buildBanner;

// ============================================================
//  步兵营建筑构建（原 models.js 的 buildBarracksBldg，已内联至此，真正独立）
// ============================================================
/** 步兵营：军帐 + 兵器架 */
function buildBarracksBldg(lv) {
  const g = new THREE.Group();
  const cloth = new THREE.MeshLambertMaterial({ color: 0x8a3a2a });
  const wood = new THREE.MeshLambertMaterial({ color: 0x5a3c22 });
  addMesh(g, new THREE.ConeGeometry(2.0, 2.2, 6), cloth, 0, 1.9, 0);
  addMesh(g, new THREE.CylinderGeometry(1.6, 1.8, 1.4, 6), new THREE.MeshLambertMaterial({color: shade(0x8a3a2a, -0.25)}), 0, 0.7, 0);
  addMesh(g, new THREE.PlaneGeometry(0.8, 1.1), new THREE.MeshBasicMaterial({color: 0x1a0a04}), 0, 0.55, 1.65);
  // 兵器架（矛 + 盾）
  addMesh(g, new THREE.CylinderGeometry(0.06, 0.06, 2.4, 5), wood, 1.6, 1.2, 0.5);
  addMesh(g, new THREE.ConeGeometry(0.12, 0.3, 4), new THREE.MeshLambertMaterial({color:0x888888}), 1.6, 2.55, 0.5);
  addMesh(g, new THREE.CylinderGeometry(0.06, 0.06, 2.0, 5), wood, -1.6, 1.0, 0.5);
  addMesh(g, new THREE.ConeGeometry(0.12, 0.3, 4), new THREE.MeshLambertMaterial({color:0x888888}), -1.6, 2.15, 0.5);
  // 旗帜
  const flag = buildBanner(0x8a3a2a, '');
  flag.position.set(0, 2.8, -0.5);
  g.add(flag);
  g.userData.cloth = flag.userData.cloth;
  return g;
}

// 兼容 main.js 等核心代码对 SG.MODELS.buildBarracksBldg 的直接调用
SG.MODELS.buildBarracksBldg = buildBarracksBldg;

SG.BUILDING_MODELS.register({
  id: 'barracks',
  name: '兵营',
  category: '建筑设施',
  description: '木质营房+兵器架+旗帜',
  use: '全部关卡 · 训练各兵种士兵',
  flat: false,
  fn: function(opts) {
    opts = opts || {};
    return buildBarracksBldg(opts.lv || 1);
  }
});
