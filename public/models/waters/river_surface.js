window.SG = window.SG || {};
SG.WATER_MODELS.register({
  id: 'river_surface',
  name: '黄河水面',
  category: '水面战船',
  description: '半透明水面，背水决战背景',
  use: '4关（黄河渡口）',
  flat: true,
  fn: function(opts) {
    var g = new THREE.Group();
    var water = new THREE.Mesh(new THREE.PlaneGeometry(14, 10),
      new THREE.MeshLambertMaterial({ color: 0x2a5a7a, transparent: true, opacity: 0.8 }));
    water.rotation.x = -Math.PI / 2; g.add(water);
    return g;
  }
});