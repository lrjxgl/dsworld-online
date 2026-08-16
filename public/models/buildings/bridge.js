window.SG = window.SG || {};

// 共享底层工具（来自 js/models.js，见 SG.MODELS）
var addMesh = SG.MODELS.addMesh;

// ============================================================
//  桥梁建筑构建（原 models.js 的 buildBridgeBldg，已内联至此，真正独立）
// ============================================================
/** 桥梁建筑（搭建在河上，方便军队过河） */
function buildBridgeBldg(lv) {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshLambertMaterial({ color: 0x8a5a2a });
  const darkWood = new THREE.MeshLambertMaterial({ color: 0x5a3a1a });
  const LEN = 20;   // 桥长 20（河宽 14 + 两岸各延伸 3）
  // 桥面板（长条形，跨河方向）
  const deck = addMesh(g, new THREE.BoxGeometry(LEN, 0.3, 5), woodMat, 0, 0.15, 0);
  // 桥板纹理（横向木板）
  for (let i = -LEN / 2 + 0.7; i <= LEN / 2 - 0.7; i += 1.4) {
    addMesh(g, new THREE.BoxGeometry(0.15, 0.05, 4.6), darkWood, i, 0.32, 0);
  }
  // 两侧栏杆
  for (const side of [-2.3, 2.3]) {
    addMesh(g, new THREE.BoxGeometry(LEN, 0.6, 0.12), darkWood, 0, 0.5, side);
    // 栏杆立柱
    for (let i = -LEN / 2 + 1; i <= LEN / 2 - 1; i += 3.2) {
      addMesh(g, new THREE.BoxGeometry(0.18, 0.8, 0.18), darkWood, i, 0.55, side);
    }
  }
  // 桥头石墩
  addMesh(g, new THREE.BoxGeometry(2, 0.8, 5.4), new THREE.MeshLambertMaterial({ color: 0x888888 }), -LEN / 2 + 0.5, 0.4, 0);
  addMesh(g, new THREE.BoxGeometry(2, 0.8, 5.4), new THREE.MeshLambertMaterial({ color: 0x888888 }), LEN / 2 - 0.5, 0.4, 0);
  g.userData.isBridge = true;
  return g;
}

// 兼容 main.js 等核心代码对 SG.MODELS.buildBridgeBldg 的直接调用
SG.MODELS.buildBridgeBldg = buildBridgeBldg;

SG.BUILDING_MODELS.register({
  id: 'bridge',
  name: '桥梁',
  category: '建筑设施',
  description: '木质桥面板+桥墩，连接河流两岸',
  use: '水关(4,5) · 跨河通行',
  flat: false,
  fn: function(opts) {
    opts = opts || {};
    return buildBridgeBldg(opts.lv || 1);
  }
});
