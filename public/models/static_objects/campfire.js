window.SG = window.SG || {};

// 共享底层工具（来自 js/models.js，见 SG.MODELS）
var addMesh = SG.MODELS.addMesh;

// ============================================================
//  篝火构建（原 models.js 的 buildCampfire，已内联至此，真正独立）
// ============================================================
function buildCampfire() {
  const g = new THREE.Group();
  const stoneMat = new THREE.MeshLambertMaterial({ color: 0x777777 });
  const woodMat = new THREE.MeshLambertMaterial({ color: 0x5a3c22 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    addMesh(g, new THREE.DodecahedronGeometry(0.22), stoneMat,
      Math.cos(a) * 0.55, 0.1, Math.sin(a) * 0.55);
  }
  addMesh(g, new THREE.CylinderGeometry(0.09, 0.09, 0.35, 5), woodMat, -0.12, 0.17, 0, 0, 0, Math.PI / 5);
  addMesh(g, new THREE.CylinderGeometry(0.09, 0.09, 0.35, 5), woodMat, 0.12, 0.17, 0, 0, 0, -Math.PI / 5);
  const light = new THREE.PointLight(0xff7a22, 0.9, 10, 2);
  light.position.set(0, 1, 0);
  g.add(light);
  return g;
}

// 兼容 main.js 等核心代码对 SG.MODELS.buildCampfire 的直接调用
SG.MODELS.buildCampfire = buildCampfire;

SG.STATIC_OBJECT_MODELS.register({
  id: 'campfire',
  name: '篝火',
  category: '遗迹建筑',
  description: '石圈+柴堆+火光点光源',
  use: '营地装饰',
  flat: false,
  fn: function(opts) {
    return buildCampfire();
  }
});
