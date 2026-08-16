window.SG = window.SG || {};

// 共享底层工具（来自 js/models.js，见 SG.MODELS）
var addMesh = SG.MODELS.addMesh;

// ============================================================
//  农屋建筑构建（原 models.js 的 buildCottageBldg，已内联至此，真正独立）
// ============================================================
/** 农屋：茅草屋顶小屋，每级增大并增加附属小屋 */
function buildCottageBldg(lv) {
  const g = new THREE.Group();
  const s = 1 + (lv || 0) * 0.12;
  const wallMat = new THREE.MeshLambertMaterial({ color: 0xd4c4a0 });
  const roofMat = new THREE.MeshLambertMaterial({ color: 0x8a5a2a, side: THREE.DoubleSide });
  const woodMat = new THREE.MeshLambertMaterial({ color: 0x6b4a2a });
  const doorMat = new THREE.MeshBasicMaterial({ color: 0x3a2a18 });
  // 主屋（墙体 + 茅草锥顶）
  addMesh(g, new THREE.BoxGeometry(1.6 * s, 1.2 * s, 1.4 * s), wallMat, 0, 0.6 * s, 0);
  addMesh(g, new THREE.ConeGeometry(1.3 * s, 0.9 * s, 4), roofMat, 0, 1.65 * s, 0, 0, Math.PI / 4, 0);
  // 门
  addMesh(g, new THREE.PlaneGeometry(0.4, 0.7), doorMat, 0, 0.45 * s, 0.71 * s);
  // 窗户
  addMesh(g, new THREE.PlaneGeometry(0.25, 0.25), new THREE.MeshBasicMaterial({ color: 0x4a3a1a }), -0.45 * s, 0.7 * s, 0.71 * s);
  addMesh(g, new THREE.PlaneGeometry(0.25, 0.25), new THREE.MeshBasicMaterial({ color: 0x4a3a1a }), 0.45 * s, 0.7 * s, 0.71 * s);
  // 烟囱
  addMesh(g, new THREE.BoxGeometry(0.2, 0.5, 0.2), new THREE.MeshLambertMaterial({ color: 0x888888 }), 0.5 * s, 1.7 * s, -0.3 * s);
  // 附属小屋（随等级增加，Lv2 起出现）
  const extra = Math.min((lv || 1) - 1, 3);
  for (let i = 0; i < extra; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 4;
    const r = 1.8 * s;
    const ex = Math.cos(a) * r, ez = Math.sin(a) * r;
    addMesh(g, new THREE.BoxGeometry(0.9 * s, 0.8 * s, 0.8 * s), wallMat, ex, 0.4 * s, ez);
    addMesh(g, new THREE.ConeGeometry(0.75 * s, 0.55 * s, 4), roofMat, ex, 0.95 * s, ez, 0, Math.PI / 4, 0);
  }
  return g;
}

// 兼容 main.js 等核心代码对 SG.MODELS.buildCottageBldg 的直接调用
SG.MODELS.buildCottageBldg = buildCottageBldg;

SG.BUILDING_MODELS.register({
  id: 'cottage',
  name: '农屋',
  category: '建筑设施',
  description: '茅草屋顶小屋，每级+6农民',
  use: '全部关卡 · 增加农民人口上限',
  flat: false,
  fn: function(opts) {
    opts = opts || {};
    return buildCottageBldg(opts.lv || 1);
  }
});
