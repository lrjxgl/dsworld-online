window.SG = window.SG || {};

// 共享底层工具（来自 js/models.js，见 SG.MODELS）
var addMesh = SG.MODELS.addMesh;

// ============================================================
//  召唤塔建筑构建（原 models.js 的 buildSummonTowerBldg，已内联至此，真正独立）
// ============================================================
/** 召唤塔：石柱 + 水晶球 + 符文光环（召唤/复活主将） */
function buildSummonTowerBldg(lv) {
  const g = new THREE.Group();
  const stone = new THREE.MeshLambertMaterial({ color: 0x6a5a8a });
  const dark = new THREE.MeshLambertMaterial({ color: 0x3a2a5a });
  const crystal = new THREE.MeshLambertMaterial({ color: 0x4fc3ff, transparent: true, opacity: 0.75, emissive: 0x2a6a9a });
  const gold = new THREE.MeshLambertMaterial({ color: 0xd4af5a });
  const s = 1 + (lv || 0) * 0.15;
  // 八边形石基
  addMesh(g, new THREE.CylinderGeometry(1.5 * s, 1.8 * s, 0.5 * s, 8), stone, 0, 0.25 * s, 0);
  // 石柱（收分）
  addMesh(g, new THREE.CylinderGeometry(0.7 * s, 1.0 * s, 2.8 * s, 8), dark, 0, 1.9 * s, 0);
  // 石柱顶环
  addMesh(g, new THREE.CylinderGeometry(1.0 * s, 0.8 * s, 0.3 * s, 8), gold, 0, 3.4 * s, 0);
  // 水晶球（发光）
  const orb = addMesh(g, new THREE.SphereGeometry(0.6 * s, 10, 8), crystal, 0, 4.0 * s, 0);
  orb.userData.animated = true;
  orb.userData.phase = 0;
  g.userData.orb = orb;
  // 符文光环（3 个旋转环）
  for (let i = 0; i < 3; i++) {
    const ring = addMesh(g, new THREE.TorusGeometry(0.9 * s, 0.04, 6, 16), gold, 0, 3.4 * s, 0);
    ring.rotation.x = (i * Math.PI) / 3;
    ring.userData.animated = true;
    ring.userData.phase = i * 2;
    ring.userData.isRuneRing = true;
  }
  // 4 根角柱
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    addMesh(g, new THREE.CylinderGeometry(0.12, 0.14, 3.2 * s, 5), stone, Math.cos(a) * 1.3 * s, 1.8 * s, Math.sin(a) * 1.3 * s);
  }
  // 点光源
  const light = new THREE.PointLight(0x4fc3ff, 0.8, 12, 2);
  light.position.set(0, 4, 0);
  g.add(light);
  return g;
}

// 兼容 main.js 等核心代码对 SG.MODELS.buildSummonTowerBldg 的直接调用
SG.MODELS.buildSummonTowerBldg = buildSummonTowerBldg;

SG.BUILDING_MODELS.register({
  id: 'summon_tower',
  name: '召唤塔',
  category: '建筑设施',
  description: '神秘法阵塔，复活英雄',
  use: '全部关卡 · 召唤/复活主将',
  flat: false,
  fn: function(opts) {
    opts = opts || {};
    return buildSummonTowerBldg(opts.lv || 1);
  }
});

// 与 single 版本一致的建筑 key：'summon'（召唤塔）
SG.BUILDING_MODELS.register({
  id: 'summon',
  name: '召唤塔',
  category: '建筑设施',
  description: '神秘法阵塔，复活英雄',
  flat: false,
  fn: function(opts) {
    opts = opts || {};
    return buildSummonTowerBldg(opts.lv || 1);
  }
});
