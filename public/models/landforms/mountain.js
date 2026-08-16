window.SG = window.SG || {};

// ============================================================
//  山脉构建（原 models.js 的 buildMountain，已内联至此，真正独立）
//  注意：landforms/big_mountain.js 与 main.js 仍通过 SG.MODELS.buildMountain 调用
// ============================================================
function buildMountain(dist) {
  const g = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color: 0x55684a });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.random() * 0.4;
    const r = dist * (0.85 + Math.random() * 0.3);
    const h = 12 + Math.random() * 14;
    const m = new THREE.Mesh(new THREE.ConeGeometry(10 + Math.random() * 8, h, 6), mat);
    m.position.set(Math.cos(a) * r, h / 2 - 2, Math.sin(a) * r);
    m.rotation.y = Math.random() * Math.PI;
    g.add(m);
  }
  return g;
}

// 兼容 main.js / big_mountain.js 等核心代码对 SG.MODELS.buildMountain 的直接调用
SG.MODELS.buildMountain = buildMountain;

SG.LANDFORM_MODELS.register({
  id: 'mountain',
  name: '山脉',
  category: '地形地貌',
  description: '褐岩山体，半径 r 控制大小',
  use: '3关×20 · 地图边界×12 · 山脉屏障',
  flat: false,
  fn: function(opts) {
    opts = opts || {};
    return buildMountain(opts.r || 18);
  }
});
