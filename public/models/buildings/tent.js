window.SG = window.SG || {};

// 共享底层工具（来自 js/models.js，见 SG.MODELS）
var addMesh = SG.MODELS.addMesh;
var shade = SG.MODELS.shade;

// ============================================================
//  军营帐篷建筑构建（原 models.js 的 buildTentBldg，已内联至此，真正独立）
// ============================================================
/** 军营帐篷：多个帐篷环绕排列，每级增加帐篷数量（增加士兵驻扎上限） */
function buildTentBldg(lv) {
  const g = new THREE.Group();
  const s = 1 + (lv || 0) * 0.1;
  // 军用帐篷颜色：深棕布面 + 金色顶饰
  const clothColor = 0x8a6a3a;
  const wood = new THREE.MeshLambertMaterial({ color: 0x6b4a2a });
  // 中心旗杆
  const pole = addMesh(g, new THREE.CylinderGeometry(0.06, 0.08, 3.2 * s, 5), wood, 0, 1.6 * s, 0);
  addMesh(g, new THREE.ConeGeometry(0.1, 0.3, 4), new THREE.MeshLambertMaterial({ color: 0xd43d3d }), 0, 3.3 * s, 0);
  // 旗帜
  const flag = addMesh(g, new THREE.PlaneGeometry(0.8, 0.5), new THREE.MeshLambertMaterial({ color: 0xd4af5a, side: THREE.DoubleSide }), 0.4, 2.6 * s, 0);
  flag.userData.animated = true;
  flag.userData.phase = 0;
  g.userData.cloth = flag;
  // 帐篷数量 = 2 + level（最多 7 个）
  const tentCount = Math.min(2 + (lv || 1), 7);
  for (let i = 0; i < tentCount; i++) {
    const a = (i / tentCount) * Math.PI * 2;
    const r = 1.6 * s;
    const tx = Math.cos(a) * r, tz = Math.sin(a) * r;
    // 帐篷主体（圆锥顶 + 圆柱身）
    addMesh(g, new THREE.ConeGeometry(0.7 * s, 0.9 * s, 6), new THREE.MeshLambertMaterial({ color: clothColor, side: THREE.DoubleSide }), tx, 1.0 * s, tz);
    addMesh(g, new THREE.CylinderGeometry(0.55 * s, 0.65 * s, 0.7 * s, 6), new THREE.MeshLambertMaterial({ color: shade(clothColor, -0.2) }), tx, 0.35 * s, tz);
    // 帐篷门
    addMesh(g, new THREE.PlaneGeometry(0.35, 0.5), new THREE.MeshBasicMaterial({ color: 0x201408 }), tx, 0.3 * s, tz + 0.56 * s);
  }
  return g;
}

// 兼容 main.js 等核心代码对 SG.MODELS.buildTentBldg 的直接调用
SG.MODELS.buildTentBldg = buildTentBldg;

SG.BUILDING_MODELS.register({
  id: 'tent',
  name: '帐篷',
  category: '建筑设施',
  description: '锥形帐篷+旗杆，增加士兵上限',
  use: '全部关卡 · 临时驻军',
  flat: false,
  fn: function(opts) {
    opts = opts || {};
    return buildTentBldg(opts.lv || 1);
  }
});
