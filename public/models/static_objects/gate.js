window.SG = window.SG || {};

// 共享底层工具（来自 js/models.js，见 SG.MODELS）
var addMesh = SG.MODELS.addMesh;
var buildBanner = SG.MODELS.buildBanner;

// ============================================================
//  城关构建（原 models.js 的 buildGate，已内联至此，真正独立）
// ============================================================
function buildGate() {
  // 玩家后方城关（装饰）
  const g = new THREE.Group();
  const stone = new THREE.MeshLambertMaterial({ color: 0x8a8f98 });
  const dark = new THREE.MeshLambertMaterial({ color: 0x5c6066 });
  const wood = new THREE.MeshLambertMaterial({ color: 0x6b4a2a });
  // 两座塔楼
  [-6, 6].forEach(x => {
    const tower = new THREE.Group();
    addMesh(tower, new THREE.BoxGeometry(3.2, 6.5, 3.2), stone, 0, 3.25, 0);
    addMesh(tower, new THREE.BoxGeometry(3.8, 1.1, 3.8), dark, 0, 6.8, 0);
    addMesh(tower, new THREE.BoxGeometry(3.0, 0.4, 3.0), stone, 0, 7.4, 0);
    // 箭孔
    for (let i = 0; i < 3; i++) addMesh(tower, new THREE.BoxGeometry(0.3, 0.8, 0.1), dark, 0, 2.2 + i * 1.6, 1.6);
    tower.position.x = x;
    g.add(tower);
  });
  // 城墙 + 门
  addMesh(g, new THREE.BoxGeometry(12, 3.2, 1.6), stone, 0, 1.6, 0);
  addMesh(g, new THREE.BoxGeometry(2.6, 4.2, 1.8), wood, 0, 2.1, 0.2);
  addMesh(g, new THREE.CylinderGeometry(0.12, 0.12, 1.1, 6), wood, -1.2, 5.6, 0);
  addMesh(g, new THREE.CylinderGeometry(0.12, 0.12, 1.1, 6), wood, 1.2, 5.6, 0);
  // 城头旗
  [-5, 5].forEach(x => {
    const flag = buildBanner(0xd43d3d, '');
    flag.position.set(x, 0, 0);
    g.add(flag);
  });
  return g;
}

// 兼容 main.js 等核心代码对 SG.MODELS.buildGate 的直接调用
SG.MODELS.buildGate = buildGate;

SG.STATIC_OBJECT_MODELS.register({
  id: 'gate',
  name: '城关',
  category: '遗迹建筑',
  description: '双塔楼 + 城墙 + 木质大门 + 城头旗',
  use: '全部关卡（玩家后方装饰）',
  flat: false,
  fn: function(opts) {
    return buildGate();
  }
});
