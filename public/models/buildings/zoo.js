window.SG = window.SG || {};

// 共享底层工具（来自 js/models.js，见 SG.MODELS）
var addMesh = SG.MODELS.addMesh;
var buildBanner = SG.MODELS.buildBanner;

// ============================================================
//  动物园建筑构建：围栏场地 + 大门拱门 + 招牌（可购买动物）
// ============================================================
/** 动物园：石基围栏 + 四角桩 + 拱门 + 动物招牌（与兵营同尺寸） */
function buildZooBldg(lv) {
  const g = new THREE.Group();
  const s = 1 + (lv || 0) * 0.08;
  const k = 0.5 * s;   // 整体缩放至兵营大小（原 8×7 → 4×3.5）
  const wood = new THREE.MeshLambertMaterial({ color: 0x7a5a3a });
  const woodLight = new THREE.MeshLambertMaterial({ color: 0x9a7a4a });
  const stone = new THREE.MeshLambertMaterial({ color: 0x8a8070 });
  const dark = new THREE.MeshLambertMaterial({ color: 0x4a3a22 });
  const green = new THREE.MeshLambertMaterial({ color: 0x3d7a3a });
  const cloth = new THREE.MeshLambertMaterial({ color: 0xd94f3a });

  // 石基围栏底座
  addMesh(g, new THREE.BoxGeometry(8.0 * k, 0.3 * k, 7.0 * k), stone, 0, 0.15 * k, 0);
  // 内部草地
  addMesh(g, new THREE.BoxGeometry(7.4 * k, 0.12 * k, 6.4 * k), green, 0, 0.3 * k, 0);

  // 四角桩
  const postDefs = [
    [-3.6 * k, -3.1 * k], [3.6 * k, -3.1 * k],
    [-3.6 * k, 3.1 * k], [3.6 * k, 3.1 * k]
  ];
  postDefs.forEach(function (p) {
    addMesh(g, new THREE.BoxGeometry(0.25 * k, 1.6 * k, 0.25 * k), wood, p[0], 1.0 * k, p[1]);
  });
  // 围栏横杆（前后两块、左右两块）
  addMesh(g, new THREE.BoxGeometry(7.2 * k, 0.18 * k, 0.16 * k), woodLight, 0, 1.15 * k, -3.1 * k);
  addMesh(g, new THREE.BoxGeometry(7.2 * k, 0.18 * k, 0.16 * k), woodLight, 0, 1.15 * k, 3.1 * k);
  addMesh(g, new THREE.BoxGeometry(0.16 * k, 0.18 * k, 6.2 * k), woodLight, -3.6 * k, 1.15 * k, 0);
  addMesh(g, new THREE.BoxGeometry(0.16 * k, 0.18 * k, 6.2 * k), woodLight, 3.6 * k, 1.15 * k, 0);

  // 大门拱门（正面，+Z 方向）
  addMesh(g, new THREE.BoxGeometry(0.3 * k, 2.4 * k, 0.3 * k), wood, -1.2 * k, 1.2 * k, 3.1 * k);
  addMesh(g, new THREE.BoxGeometry(0.3 * k, 2.4 * k, 0.3 * k), wood, 1.2 * k, 1.2 * k, 3.1 * k);
  addMesh(g, new THREE.BoxGeometry(2.7 * k, 0.3 * k, 0.3 * k), wood, 0, 2.4 * k, 3.1 * k);

  // 招牌（拱门上方横幅）
  const flag = buildBanner(0xd94f3a, '动');
  flag.position.set(0, 2.9 * k, 3.1 * k);
  flag.scale.setScalar(0.7);
  g.add(flag);
  g.userData.cloth = flag.userData.cloth;

  // 内部小景：食槽 + 木桩
  addMesh(g, new THREE.BoxGeometry(1.2 * k, 0.5 * k, 0.6 * k), dark, -1.5 * k, 0.55 * k, -1.0 * k);
  addMesh(g, new THREE.CylinderGeometry(0.12 * k, 0.12 * k, 1.2 * k, 8), wood, 1.6 * k, 0.6 * k, 0.3 * k);

  return g;
}

// 兼容 main.js 等核心代码对 SG.MODELS.buildZooBldg 的直接调用
SG.MODELS.buildZooBldg = buildZooBldg;

SG.BUILDING_MODELS.register({
  id: 'zoo',
  name: '动物园',
  category: '建筑设施',
  description: '围栏场地+拱门+招牌',
  use: '全部关卡 · 购买动物',
  flat: false,
  fn: function(opts) {
    opts = opts || {};
    return buildZooBldg(opts.lv || 1);
  }
});