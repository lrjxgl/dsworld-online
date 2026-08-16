/**
 * 弓兵 — 远程攻击兵种
 * 持弓+背后箭袋，高攻击低防御，克制枪兵
 */
(function () {
  window.SG = window.SG || {};

  SG.SOLDIER_MODELS.register({
    id: 'gongbing',
    name: '弓兵',
    icon: '🏹',
    desc: '持弓+背后箭袋，远程攻击兵种',
    stats: {
      hp: 100,
      atk: 16,
      def: 2,
      atkRange: 18,
      atkArea: 1,
      moveSpeed: 3.2
    },
    fn: function (opts) {
      opts = opts || {};
      opts.unitClass = 'gongbing';
      opts.color = opts.color || 0x3a7a8a;
      return SG.MODELS.buildHumanoid(opts);
    }
  });
})();
