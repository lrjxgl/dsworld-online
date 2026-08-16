window.SG = window.SG || {};

// 共享底层工具（来自 js/models.js，见 SG.MODELS）
var addMesh = SG.MODELS.addMesh;
var buildBanner = SG.MODELS.buildBanner;

// ============================================================
//  主城建筑构建（原 models.js 的 buildTownHall，已内联至此，真正独立）
// ============================================================
/** 主城：石制城楼 + 塔楼 + 旗帜 */
function buildTownHall(lv) {
  const g = new THREE.Group();
  const stone = new THREE.MeshLambertMaterial({ color: 0x9a8a72 });
  const dark = new THREE.MeshLambertMaterial({ color: 0x6a5a44 });
  const wood = new THREE.MeshLambertMaterial({ color: 0x6b4a2a });
  const s = 1 + (lv || 0) * 0.12;   // 等级越高越大
  // 主体
  addMesh(g, new THREE.BoxGeometry(4*s, 3.2*s, 3.6*s), stone, 0, 1.6*s, 0);
  addMesh(g, new THREE.BoxGeometry(4.4*s, 0.5*s, 4*s), dark, 0, 3.45*s, 0);
  // 塔楼
  [-1.6*s, 1.6*s].forEach(x => {
    addMesh(g, new THREE.BoxGeometry(1.4*s, 4.4*s, 1.4*s), stone, x, 2.2*s, -1.4*s);
    addMesh(g, new THREE.ConeGeometry(1.0*s, 1.2*s, 4), dark, x, 5.0*s, -1.4*s);
  });
  // 大门
  addMesh(g, new THREE.BoxGeometry(1.4*s, 2.2*s, 0.2*s), wood, 0, 1.1*s, 1.82*s);
  // 旗帜
  const flag = buildBanner(0xd43d3d, '');
  flag.position.set(0, 3.4*s, 0);
  flag.scale.setScalar(s);
  g.add(flag);
  g.userData.cloth = flag.userData.cloth;
  return g;
}

// 兼容 main.js 等核心代码对 SG.MODELS.buildTownHall 的直接调用
SG.MODELS.buildTownHall = buildTownHall;

SG.BUILDING_MODELS.register({
  id: 'townhall',
  name: '主城',
  category: '建筑设施',
  description: '石基+木墙+双瞭望塔+旗帜，生产农民和士兵',
  use: '全部关卡 · 玩家/敌方/中立主基地',
  flat: false,
  fn: function(opts) {
    opts = opts || {};
    return buildTownHall(opts.lv || 1);
  }
});
