window.SG = window.SG || {};

// 粮田：复用 js/models.js 中的 buildFarmFieldBldg（田埂 + 稻穗垄）
SG.BUILDING_MODELS.register({
  id: 'farmfield',
  name: '粮田',
  category: '建筑设施',
  description: '田埂底座 + 分垄稻穗，可持续产粮，等级越高稻穗越多',
  use: '联机对局 · 粮食产出建筑',
  flat: true,
  fn: function (opts) {
    opts = opts || {};
    return SG.MODELS.buildFarmFieldBldg(opts.lv || 1);
  }
});
