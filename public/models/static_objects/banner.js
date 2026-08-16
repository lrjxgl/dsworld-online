window.SG = window.SG || {};
SG.STATIC_OBJECT_MODELS.register({
  id: 'banner',
  name: '旌旗',
  category: '遗迹建筑',
  description: '旗杆+旗布动画，营地点缀',
  use: '3关×8（联军各色旌旗）· 城关顶部',
  flat: false,
  fn: function(opts) {
    opts = opts || {};
    return SG.MODELS.buildBanner(opts.color || 0xd43d3d, '');
  }
});