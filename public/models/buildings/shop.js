window.SG = window.SG || {};

// 共享底层工具（来自 js/models.js，见 SG.MODELS）
var addMesh = SG.MODELS.addMesh;
var buildBanner = SG.MODELS.buildBanner;

// ============================================================
//  商城建筑构建（原 models.js 的 buildShopBldg，已内联至此，真正独立）
// ============================================================
/** 商城：木制铺面 + 货架 + 旗帜（购买物品） */
function buildShopBldg(lv) {
  const g = new THREE.Group();
  const wood = new THREE.MeshLambertMaterial({ color: 0x7a5a3a });
  const cloth = new THREE.MeshLambertMaterial({ color: 0x2a6a8a });
  const dark = new THREE.MeshLambertMaterial({ color: 0x4a3a22 });
  const gold = new THREE.MeshLambertMaterial({ color: 0xd4af5a });
  const s = 1 + (lv || 0) * 0.08;
  // 石基
  addMesh(g, new THREE.BoxGeometry(3.2 * s, 0.3 * s, 2.8 * s), new THREE.MeshLambertMaterial({ color: 0x8a8070 }), 0, 0.15 * s, 0);
  // 木制铺面（敞开式）
  addMesh(g, new THREE.BoxGeometry(3.0 * s, 1.4 * s, 2.6 * s), wood, 0, 1.0 * s, 0);
  // 货架（柜台后）
  addMesh(g, new THREE.BoxGeometry(2.4 * s, 1.0 * s, 0.3 * s), dark, 0, 1.3 * s, -1.0 * s);
  // 货物（瓶罐）
  for (let i = 0; i < 4; i++) {
    addMesh(g, new THREE.SphereGeometry(0.15 * s, 6, 5), gold, -0.8 * s + i * 0.5 * s, 1.7 * s, -1.0 * s);
  }
  // 柜台
  addMesh(g, new THREE.BoxGeometry(2.8 * s, 0.5 * s, 0.6 * s), dark, 0, 0.7 * s, 1.0 * s);
  // 棚顶（布篷）
  addMesh(g, new THREE.ConeGeometry(2.4 * s, 1.2 * s, 4), cloth, 0, 2.3 * s, 0);
  // 旗杆 + 旗
  const flag = buildBanner(0x2a6a8a, '商');
  flag.position.set(1.2 * s, 0, 1.0 * s);
  flag.scale.setScalar(0.7);
  g.add(flag);
  g.userData.cloth = flag.userData.cloth;
  return g;
}

// 兼容 main.js 等核心代码对 SG.MODELS.buildShopBldg 的直接调用
SG.MODELS.buildShopBldg = buildShopBldg;

SG.BUILDING_MODELS.register({
  id: 'shop',
  name: '商城',
  category: '建筑设施',
  description: '店铺+柜台+招牌',
  use: '全部关卡 · 购买物品',
  flat: false,
  fn: function(opts) {
    opts = opts || {};
    return buildShopBldg(opts.lv || 1);
  }
});
