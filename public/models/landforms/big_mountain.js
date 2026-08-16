window.SG = window.SG || {};
SG.LANDFORM_MODELS.register({
  id: 'big_mountain',
  name: '大山',
  category: '地形地貌',
  description: '大半径 + 整体放大 2.2/2.6 倍，多峰巨山',
  use: '1关×3（面积大、高度高）',
  flat: false,
  fn: function(opts) {
    opts = opts || {};
    var g = SG.MODELS.buildMountain(opts.r || 55);
    g.scale.set(2.2, 2.6, 2.2);
    return g;
  }
});