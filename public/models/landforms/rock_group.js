window.SG = window.SG || {};
SG.LANDFORM_MODELS.register({
  id: 'rock_group',
  name: '石头 / 巨石阵',
  category: '地形地貌',
  description: '灰色岩石点缀；巨石阵为 3~5 块聚集',
  use: '全部关卡 · 散石×90 + 巨石阵×35组',
  flat: false,
  fn: function(opts) {
    opts = opts || {};
    var g = new THREE.Group();
    var n = opts.count || 5;
    for (var i = 0; i < n; i++) {
      var rk = SG.MODELS.buildRock();
      rk.position.set((Math.random() - 0.5) * 4, 0, (Math.random() - 0.5) * 4);
      rk.rotation.y = Math.random() * Math.PI;
      g.add(rk);
    }
    return g;
  }
});