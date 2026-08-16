window.SG = window.SG || {};
SG.STATIC_OBJECT_MODELS.register({
  id: 'great_wall',
  name: '长城关墙',
  category: '遗迹建筑',
  description: '石质长城墙体，关卡专属装饰',
  use: '6关（敌阵后方）',
  flat: false,
  fn: function(opts) {
    var g = new THREE.Group();
    var stone = new THREE.MeshLambertMaterial({ color: 0x8a8f98 });
    var dark = new THREE.MeshLambertMaterial({ color: 0x5c6066 });
    var wall = new THREE.Mesh(new THREE.BoxGeometry(16, 5, 2), stone);
    wall.position.y = 2.5; g.add(wall);
    for (var i = -7; i <= 7; i += 2) {
      var c = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.8, 2.2), dark);
      c.position.set(i, 5.4, 0); g.add(c);
    }
    return g;
  }
});