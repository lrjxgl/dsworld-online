window.SG = window.SG || {};

// 共享底层工具（来自 js/models.js，见 SG.MODELS）
var addMesh = SG.MODELS.addMesh;

// ============================================================
//  阵法建筑构建（原 models.js 的 buildFormationBldg，已内联至此，真正独立）
// ============================================================
function buildFormationBldg(lv, formType) {
  const g = new THREE.Group();
  const stoneMat = new THREE.MeshLambertMaterial({ color: 0x5a4a3a });
  var typeColors = { tiangang: 0xff6a3a, dishai: 0x3a6aff, bagua: 0x9a3aff, qixing: 0x3aff7a };
  var glowColor = formType ? (typeColors[formType] || 0xaaaaaa) : 0x777777;
  var glowOpacity = formType ? 0.55 : 0.18;
  var glowMat = new THREE.MeshBasicMaterial({ color: glowColor, transparent: true, opacity: glowOpacity });
  var runeMat = new THREE.MeshBasicMaterial({ color: glowColor, transparent: true, opacity: formType ? 0.8 : 0.25 });
  // 石质底座（八边形）
  addMesh(g, new THREE.CylinderGeometry(2.5, 2.8, 0.5, 8), stoneMat, 0, 0.25, 0);
  // 法阵内圈（发光圆盘）
  addMesh(g, new THREE.CircleGeometry(2.0, 32), glowMat, 0, 0.52, 0, -Math.PI / 2, 0, 0);
  // 旋转符文环
  var ring = addMesh(g, new THREE.RingGeometry(1.6, 2.2, 32), runeMat, 0, 0.53, 0, -Math.PI / 2, 0, 0);
  ring.userData.isFormationRing = true;
  // 内层符文环（反向旋转）
  var ring2 = addMesh(g, new THREE.RingGeometry(1.0, 1.4, 24), runeMat, 0, 0.54, 0, -Math.PI / 2, 0, 0);
  ring2.userData.isFormationRing2 = true;
  // 四角符文柱
  for (var i = 0; i < 4; i++) {
    var a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    var px = Math.cos(a) * 2.3, pz = Math.sin(a) * 2.3;
    addMesh(g, new THREE.BoxGeometry(0.3, 1.5, 0.3), stoneMat, px, 0.75, pz);
    addMesh(g, new THREE.OctahedronGeometry(0.2), glowMat, px, 1.65, pz);
  }
  // 中央水晶柱（高度随等级增加）
  var ch = 1.5 + (lv || 0) * 0.15;
  addMesh(g, new THREE.CylinderGeometry(0.08, 0.15, ch, 6), stoneMat, 0, ch / 2, 0);
  addMesh(g, new THREE.OctahedronGeometry(0.35), glowMat, 0, ch, 0);
  // 光柱（半透明，仅激活时显示）
  if (formType) {
    addMesh(g, new THREE.CylinderGeometry(0.12, 0.25, ch + 1.5, 8), new THREE.MeshBasicMaterial({ color: glowColor, transparent: true, opacity: 0.2 }), 0, (ch + 1.5) / 2, 0);
  }
  return g;
}

// 兼容 main.js 等核心代码对 SG.MODELS.buildFormationBldg 的直接调用
SG.MODELS.buildFormationBldg = buildFormationBldg;

SG.BUILDING_MODELS.register({
  id: 'formation',
  name: '阵法建筑',
  category: '建筑设施',
  description: '天罡/地煞/八卦/七星阵法台',
  use: '全部关卡 · 4种阵法加成',
  flat: false,
  fn: function(opts) {
    opts = opts || {};
    return buildFormationBldg(opts.lv || 1, opts.formType || 'tiangang');
  }
});
