window.SG = window.SG || {};

// 共享底层工具（来自 js/models.js，见 SG.MODELS）
var addMesh = SG.MODELS.addMesh;
var buildBanner = SG.MODELS.buildBanner;

// ============================================================
//  武器库建筑构建（原 models.js 的 buildArmoryBldg，已内联至此，真正独立）
// ============================================================
/** 武器库：石基 + 木墙 + 兵器架 + 铁砧 + 旗帜（每级略放大） */
function buildArmoryBldg(lv) {
  const g = new THREE.Group();
  const stone = new THREE.MeshLambertMaterial({ color: 0x8a8070 });
  const wood = new THREE.MeshLambertMaterial({ color: 0x6a4a2a });
  const dark = new THREE.MeshLambertMaterial({ color: 0x3a2a1a });
  const iron = new THREE.MeshLambertMaterial({ color: 0x9a9a9a, emissive: 0x222222 });
  const gold = new THREE.MeshLambertMaterial({ color: 0xd4af5a });
  const cloth = new THREE.MeshLambertMaterial({ color: 0x8a3a2a });
  const s = 1 + (lv || 0) * 0.08;
  // 石基
  addMesh(g, new THREE.BoxGeometry(3.4 * s, 0.3 * s, 3.0 * s), stone, 0, 0.15 * s, 0);
  // 木墙主体
  addMesh(g, new THREE.BoxGeometry(3.0 * s, 1.6 * s, 2.6 * s), wood, 0, 1.1 * s, 0);
  // 屋顶（人字形）
  addMesh(g, new THREE.ConeGeometry(2.4 * s, 1.2 * s, 4), cloth, 0, 2.5 * s, 0);
  // 兵器架（靠后墙）
  addMesh(g, new THREE.BoxGeometry(2.0 * s, 1.4 * s, 0.2 * s), dark, 0, 1.2 * s, -1.0 * s);
  // 架上的兵器（长枪/剑）
  for (let i = 0; i < 4; i++) {
    const px = -0.7 * s + i * 0.45 * s;
    addMesh(g, new THREE.BoxGeometry(0.06 * s, 1.0 * s, 0.06 * s), iron, px, 1.4 * s, -0.95 * s);
    addMesh(g, new THREE.BoxGeometry(0.2 * s, 0.08 * s, 0.06 * s), gold, px, 1.9 * s, -0.95 * s);
  }
  // 铁砧（门前）
  addMesh(g, new THREE.BoxGeometry(0.8 * s, 0.5 * s, 0.6 * s), iron, 0, 0.55 * s, 0.8 * s);
  addMesh(g, new THREE.BoxGeometry(1.0 * s, 0.15 * s, 0.8 * s), iron, 0, 0.85 * s, 0.8 * s);
  // 锤子
  addMesh(g, new THREE.BoxGeometry(0.12 * s, 0.12 * s, 0.3 * s), iron, 0.5 * s, 0.6 * s, 0.8 * s);
  addMesh(g, new THREE.BoxGeometry(0.04 * s, 0.4 * s, 0.04 * s), dark, 0.5 * s, 0.4 * s, 0.8 * s);
  // 旗杆 + 旗
  const flag = buildBanner(0x8a3a2a, '武');
  flag.position.set(1.4 * s, 0, 1.0 * s);
  flag.scale.setScalar(0.7);
  g.add(flag);
  g.userData.cloth = flag.userData.cloth;
  return g;
}

// 兼容 main.js 等核心代码对 SG.MODELS.buildArmoryBldg 的直接调用
SG.MODELS.buildArmoryBldg = buildArmoryBldg;

SG.BUILDING_MODELS.register({
  id: 'armory',
  name: '武器库',
  category: '建筑设施',
  description: '铁匠铺造型，升级解锁更强装备',
  use: '全部关卡 · 解锁武器和被动技能',
  flat: false,
  fn: function(opts) {
    opts = opts || {};
    return buildArmoryBldg(opts.lv || 1);
  }
});
