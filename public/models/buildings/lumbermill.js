window.SG = window.SG || {};

// 共享底层工具（来自 js/models.js，见 SG.MODELS）
var addMesh = SG.MODELS.addMesh;

// ============================================================
//  伐木场建筑构建（原 models.js 的 buildLumberMillBldg，已内联至此，真正独立）
// ============================================================
/** 伐木场：木棚 + 锯木台 + 原木堆 */
function buildLumberMillBldg(lv) {
  const g = new THREE.Group();
  const wood = new THREE.MeshLambertMaterial({ color: 0x6b4a2a });
  const dark = new THREE.MeshLambertMaterial({ color: 0x4a3a22 });
  const logMat = new THREE.MeshLambertMaterial({ color: 0x8a6a3a });
  // 木棚顶
  addMesh(g, new THREE.ConeGeometry(2.2, 1.6, 4), wood, 0, 2.8, 0);
  addMesh(g, new THREE.CylinderGeometry(0.12, 0.14, 3, 6), dark, -1.5, 1.5, 0);
  addMesh(g, new THREE.CylinderGeometry(0.12, 0.14, 3, 6), dark, 1.5, 1.5, 0);
  // 锯木台
  addMesh(g, new THREE.BoxGeometry(2.4, 0.8, 1.2), dark, 0, 0.4, 0.8);
  // 圆锯
  const saw = addMesh(g, new THREE.CylinderGeometry(0.5, 0.5, 0.05, 12), new THREE.MeshLambertMaterial({color:0xaaaaaa}), 0, 1.1, 0.8);
  saw.rotation.x = Math.PI / 2;
  // 原木堆
  for (let i = 0; i < 4; i++) {
    const log = addMesh(g, new THREE.CylinderGeometry(0.22, 0.22, 2.2, 6), logMat, 0, 0.22 + i*0.46, -1.6);
    log.rotation.z = Math.PI / 2;
  }
  return g;
}

// 兼容 main.js 等核心代码对 SG.MODELS.buildLumberMillBldg 的直接调用
SG.MODELS.buildLumberMillBldg = buildLumberMillBldg;

SG.BUILDING_MODELS.register({
  id: 'lumbermill',
  name: '伐木场',
  category: '建筑设施',
  description: '木棚+原木堆+砍桩',
  use: '全部关卡 · 采集木材',
  flat: false,
  fn: function(opts) {
    opts = opts || {};
    return buildLumberMillBldg(opts.lv || 1);
  }
});
