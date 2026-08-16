/**
 * 步兵（盾兵）— 近战防御兵种
 * 持矛+盾牌，高防御低攻击，克制弓兵
 */
(function () {
  window.SG = window.SG || {};

  SG.SOLDIER_MODELS.register({
    id: 'dunbing',
    name: '步兵',
    icon: '🛡️',
    desc: '持矛+盾牌，近战防御兵种（通过阵营环区分敌我）',
    stats: {
      hp: 130,
      atk: 13,
      def: 8,
      atkRange: 2.5,
      atkArea: 1,
      moveSpeed: 3.5
    },
    fn: function (opts) {
      opts = opts || {};
      opts.unitClass = 'dunbing';
      opts.color = opts.color || 0x3a6b4a;
      opts.elite = true;
      return SG.MODELS.buildHumanoid(opts);
    }
  });
})();
