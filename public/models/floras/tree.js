window.SG = window.SG || {};
SG.FLORA_MODELS.register({
  id: 'tree',
  name: '树木',
  category: '植被森林',
  description: '圆锥树冠针叶树，大小随机，1关森林不可通行',
  use: '全部关卡 · 大片森林8~10片 / 散林 / 伐木林',
  flat: false,
  fn: function(opts) {
    return SG.MODELS.buildTree();
  }
});