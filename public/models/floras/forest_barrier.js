window.SG = window.SG || {};
SG.FLORA_MODELS.register({
  id: 'forest_barrier',
  name: '密林屏障',
  category: '植被森林',
  description: '圆形密集树林 + 碰撞体，阻挡单位通行',
  use: '1关×3 · 4关×2 · 5关×3（不可通行）',
  flat: false,
  fn: function(opts) {
    var g = new THREE.Group();
    for (var i = 0; i < 18; i++) {
      var a = (i / 18) * Math.PI * 2;
      var r = Math.sqrt(Math.random()) * 6;
      var tree = SG.MODELS.buildTree();
      tree.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
      tree.rotation.y = Math.random() * Math.PI;
      g.add(tree);
    }
    return g;
  }
});