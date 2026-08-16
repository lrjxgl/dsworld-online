window.SG = window.SG || {};

// 共享底层工具（来自 js/models.js，见 SG.MODELS）
var addMesh = SG.MODELS.addMesh;

// ============================================================
//  箭塔建筑构建（原 models.js 的 buildTowerBldg，已内联至此，真正独立）
// ============================================================
/** 箭塔：石基 + 木台 + 箭手棚（自动攻击来犯敌军） */
function buildTowerBldg(lv) {
  const g = new THREE.Group();
  const stone = new THREE.MeshLambertMaterial({ color: 0x8a8270 });
  const dark = new THREE.MeshLambertMaterial({ color: 0x5a5040 });
  const wood = new THREE.MeshLambertMaterial({ color: 0x6b4a2a });
  const s = 1 + (lv || 0) * 0.1;
  // 石基座（收分）
  addMesh(g, new THREE.CylinderGeometry(1.0 * s, 1.3 * s, 2.4 * s, 8), stone, 0, 1.2 * s, 0);
  addMesh(g, new THREE.CylinderGeometry(1.2 * s, 1.0 * s, 0.4 * s, 8), dark, 0, 2.6 * s, 0);
  // 木制射击台
  addMesh(g, new THREE.CylinderGeometry(1.1 * s, 1.1 * s, 0.3 * s, 8), wood, 0, 2.9 * s, 0);
  // 棚顶（锥形）
  addMesh(g, new THREE.ConeGeometry(1.3 * s, 1.1 * s, 8), new THREE.MeshLambertMaterial({ color: 0x4a3a22 }), 0, 3.6 * s, 0);
  // 旗
  addMesh(g, new THREE.CylinderGeometry(0.04, 0.04, 1.4, 5), wood, 0, 4.4 * s, 0);
  addMesh(g, new THREE.PlaneGeometry(0.5, 0.35), new THREE.MeshLambertMaterial({ color: 0xd43d3d, side: THREE.DoubleSide }), 0.27, 4.5 * s, 0);
  // 箭孔（4面）
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2;
    addMesh(g, new THREE.BoxGeometry(0.18, 0.5, 0.05), dark, Math.cos(a) * 1.05 * s, 2.0 * s, Math.sin(a) * 1.05 * s);
  }
  g.userData.isTower = true;
  return g;
}

// 兼容 main.js 等核心代码对 SG.MODELS.buildTowerBldg 的直接调用
SG.MODELS.buildTowerBldg = buildTowerBldg;

SG.BUILDING_MODELS.register({
  id: 'tower',
  name: '防御塔',
  category: '建筑设施',
  description: '石塔+箭垛，自动攻击敌方单位',
  use: '全部关卡 · 远程防御',
  flat: false,
  fn: function(opts) {
    opts = opts || {};
    return buildTowerBldg(opts.lv || 1);
  }
});
