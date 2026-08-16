window.SG = window.SG || {};

// 城门：复用 js/models.js 中的 buildGateBldg（石墩门柱 + 木质大门）
SG.BUILDING_MODELS.register({
  id: 'gate',
  name: '城门',
  category: '建筑设施',
  description: '双石墩 + 木质大门，可阻挡敌人行进',
  use: '联机对局 · 防御建筑',
  flat: false,
  fn: function (opts) {
    opts = opts || {};
    return SG.MODELS.buildGateBldg(opts.lv || 1);
  }
});
