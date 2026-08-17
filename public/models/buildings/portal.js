window.SG = window.SG || {};

// 共享底层工具（来自 js/models.js，见 SG.MODELS）
var addMesh = SG.MODELS.addMesh;

// ============================================================
//  传送阵建筑构建（圆形法阵 + 发光传送门，供军队快速调动）
// ============================================================
function buildPortalBldg(lv) {
  const g = new THREE.Group();
  const stone = new THREE.MeshLambertMaterial({ color: 0x6a6a7a });
  const dark = new THREE.MeshLambertMaterial({ color: 0x4a4a5a });
  const rune = new THREE.MeshLambertMaterial({ color: 0x2a8ac8 });
  const glow = new THREE.MeshLambertMaterial({ color: 0x3fc3ff, transparent: true, opacity: 0.7, emissive: 0x1a6a9a });
  const s = 1 + (lv || 0) * 0.15;

  // 地面法阵石基（八边形）
  addMesh(g, new THREE.CylinderGeometry(2.1 * s, 2.4 * s, 0.3 * s, 8), stone, 0, 0.15 * s, 0);
  // 法阵符文环
  const ring = addMesh(g, new THREE.TorusGeometry(1.4 * s, 0.06 * s, 6, 20), rune, 0, 0.42 * s, 0);
  ring.rotation.x = Math.PI / 2;
  ring.userData.animated = true;
  ring.userData.phase = 0;
  // 内侧发光传送门（立式圆环 + 光幕）
  const portalTorus = addMesh(g, new THREE.TorusGeometry(1.1 * s, 0.14 * s, 8, 20), rune, 0, 1.6 * s, 0);
  portalTorus.userData.animated = true;
  portalTorus.userData.phase = 1;
  const veil = addMesh(g, new THREE.CircleGeometry(1.05 * s, 20), glow, 0, 1.55 * s, 0);
  veil.userData.animated = true;
  veil.userData.phase = 2;
  // 两根门柱
  for (const side of [-1.15 * s, 1.15 * s]) {
    addMesh(g, new THREE.CylinderGeometry(0.22 * s, 0.28 * s, 3.1 * s, 6), dark, side, 1.65 * s, 0);
  }
  // 顶部横梁
  addMesh(g, new THREE.BoxGeometry(2.7 * s, 0.3 * s, 0.5 * s), dark, 0, 3.25 * s, 0);
  // 四角符文石
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    addMesh(g, new THREE.BoxGeometry(0.3 * s, 0.5 * s, 0.3 * s), rune, Math.cos(a) * 1.8 * s, 0.35 * s, Math.sin(a) * 1.8 * s);
  }
  // 点光源（传送门幽蓝光）
  const light = new THREE.PointLight(0x3fc3ff, 0.9, 12, 2);
  light.position.set(0, 2.4, 0);
  g.add(light);
  return g;
}

// 兼容 main.js 等核心代码对 SG.MODELS.buildPortalBldg 的直接调用
SG.MODELS.buildPortalBldg = buildPortalBldg;

SG.BUILDING_MODELS.register({
  id: 'portal',
  name: '传送阵',
  category: '建筑设施',
  description: '圆形法阵 + 发光传送门，快速调动军队',
  flat: false,
  fn: function(opts) {
    opts = opts || {};
    return buildPortalBldg(opts.lv || 1);
  }
});
