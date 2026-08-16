window.SG = window.SG || {};
SG.STATIC_OBJECT_MODELS.register({
  id: 'ruined_wall',
  name: '残垣断壁',
  category: '遗迹建筑',
  description: '烧毁村庄的残墙，焦土关专属',
  use: '2关×8',
  flat: false,
  fn: function(opts) {
    var g = new THREE.Group();
    var m1 = new THREE.MeshLambertMaterial({ color: 0x3a3230 });
    var m2 = new THREE.MeshLambertMaterial({ color: 0x241d1a });
    for (var i = 0; i < 6; i++) {
      var h = 1 + Math.random() * 2.5;
      var w = 1.5 + Math.random() * 1.5;
      var wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.8), i % 2 ? m1 : m2);
      wall.position.set((i - 2.5) * 2, h / 2, (Math.random() - 0.5) * 2);
      wall.rotation.y = (Math.random() - 0.5) * 0.4;
      g.add(wall);
    }
    return g;
  }
});