window.SG = window.SG || {};

// 共享底层工具（来自 js/models.js，见 SG.MODELS）
var addMesh = SG.MODELS.addMesh;

// ============================================================
//  金矿建筑构建（原 models.js 的 buildGoldMine，已内联至此，真正独立）
// ============================================================
/** 金矿：洞穴入口 + 金矿石 */
function buildGoldMine(lv) {
  const g = new THREE.Group();
  const rock = new THREE.MeshLambertMaterial({ color: 0x5a5048 });
  const gold = new THREE.MeshLambertMaterial({ color: 0xd4af37, emissive: 0x4a3a0a });
  // 矿洞主体（半圆锥）
  addMesh(g, new THREE.CylinderGeometry(2.5, 3.2, 2.8, 8, 1, true), rock, 0, 1.4, 0);
  addMesh(g, new THREE.CircleGeometry(2.5, 8), new THREE.MeshBasicMaterial({ color: 0x140a04 }), 0, 1.4, -0.1);
  // 矿石堆
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const r = 2.8 + Math.random() * 0.6;
    addMesh(g, new THREE.DodecahedronGeometry(0.3 + Math.random() * 0.2), gold, Math.cos(a)*r, 0.3, Math.sin(a)*r);
  }
  // 矿车轨道
  addMesh(g, new THREE.BoxGeometry(0.1, 0.06, 3), new THREE.MeshLambertMaterial({color:0x3a2a1a}), -0.5, 0.03, 2);
  addMesh(g, new THREE.BoxGeometry(0.1, 0.06, 3), new THREE.MeshLambertMaterial({color:0x3a2a1A}), 0.5, 0.03, 2);
  return g;
}

// 兼容 main.js 等核心代码对 SG.MODELS.buildGoldMine 的直接调用
SG.MODELS.buildGoldMine = buildGoldMine;

SG.BUILDING_MODELS.register({
  id: 'gold_mine',
  name: '矿脉',
  category: '建筑设施',
  description: '金色矿石堆，农民采集获得金钱',
  use: '全部关卡 · 基地附近金矿',
  flat: false,
  fn: function(opts) {
    opts = opts || {};
    return buildGoldMine(opts.lv || 1);
  }
});
