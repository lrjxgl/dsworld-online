window.SG = window.SG || {};
SG.STATIC_OBJECT_MODELS.register({
  id: 'wheat_field',
  name: '麦田',
  category: '遗迹建筑',
  description: '金黄麦田，绿野关专属',
  use: '1关×5片',
  flat: true,
  fn: function(opts) {
    var g = new THREE.Group();
    var ground = new THREE.Mesh(new THREE.PlaneGeometry(10, 8),
      new THREE.MeshLambertMaterial({ color: 0x4c7a3a }));
    ground.rotation.x = -Math.PI / 2; g.add(ground);
    var wheatMat = new THREE.MeshLambertMaterial({ color: 0xd9b44a });
    for (var i = 0; i < 50; i++) {
      var blade = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5 + Math.random() * 0.3, 0.05), wheatMat);
      blade.position.set((Math.random() - 0.5) * 8, 0.3, (Math.random() - 0.5) * 6);
      blade.rotation.y = Math.random() * Math.PI;
      g.add(blade);
    }
    return g;
  }
});