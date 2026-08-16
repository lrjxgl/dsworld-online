/**
 * 骑兵 — 高速冲锋兵种
 * 骑马持矛，高生命高攻击，克制弓兵
 */
(function () {
  window.SG = window.SG || {};

  SG.SOLDIER_MODELS.register({
    id: 'qibing',
    name: '骑兵',
    icon: '🐎',
    desc: '骑马持矛，高速冲锋兵种',
    stats: {
      hp: 160,
      atk: 18,
      def: 5,
      atkRange: 3,
      atkArea: 1,
      moveSpeed: 5.0
    },
    fn: function (opts) {
      opts = opts || {};
      opts.unitClass = 'qibing';
      opts.color = opts.color || 0x5a3a8a;
      return SG.MODELS.buildHumanoid(opts);
    }
  });
})();
