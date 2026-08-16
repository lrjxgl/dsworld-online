window.SG = window.SG || {};

// 共享底层工具（来自 js/models.js，见 SG.MODELS）
var addMesh = SG.MODELS.addMesh;

// ============================================================
//  城墙建筑构建（原 models.js 的 buildWallBldg，已内联至此，真正独立）
// ============================================================
/** 城墙：石质墙体 + 城垛（防御性建筑，高 HP 阻挡敌军） */
function buildWallBldg(lv) {
  const g = new THREE.Group();
  const stoneMat = new THREE.MeshLambertMaterial({ color: 0x9a9080 });
  const darkMat = new THREE.MeshLambertMaterial({ color: 0x6a6250 });
  const s = 1 + (lv || 0) * 0.08;
  const wallLen = 4.0, wallThick = 0.6, wallH = 2.4 * s;
  // 主墙体（长方形石墙）
  addMesh(g, new THREE.BoxGeometry(wallLen, wallH, wallThick), stoneMat, 0, wallH / 2, 0);
  // 基座加宽
  addMesh(g, new THREE.BoxGeometry(wallLen + 0.3, 0.4, wallThick + 0.3), darkMat, 0, 0.2, 0);
  // 城垛（顶部齿状矮墙，5 个齿 + 4 个缺口）
  const merlonW = 0.5, merlonH = 0.5, gapW = 0.4;
  const totalW = 5 * merlonW + 4 * gapW;
  const startX = -totalW / 2 + merlonW / 2;
  for (let i = 0; i < 5; i++) {
    addMesh(g, new THREE.BoxGeometry(merlonW, merlonH, wallThick), stoneMat, startX + i * (merlonW + gapW), wallH + merlonH / 2, 0);
  }
  // 石纹装饰（侧面深色条纹）
  for (let i = 0; i < 3; i++) {
    addMesh(g, new THREE.BoxGeometry(wallLen, 0.06, wallThick + 0.02), darkMat, 0, 0.6 + i * 0.7, 0);
  }
  return g;
}

// 兼容 main.js 等核心代码对 SG.MODELS.buildWallBldg 的直接调用
SG.MODELS.buildWallBldg = buildWallBldg;

SG.BUILDING_MODELS.register({
  id: 'wall',
  name: '城墙',
  category: '建筑设施',
  description: '石质城墙，可横向/纵向建造',
  use: '全部关卡 · 防御工事',
  flat: false,
  fn: function(opts) {
    opts = opts || {};
    return buildWallBldg(opts.lv || 1);
  }
});
