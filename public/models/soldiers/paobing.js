/**
 * 炮兵 — 超远程攻城兵种
 * 推小炮+持火把，超高攻击超远射程，范围伤害，克建筑
 */
(function () {
  window.SG = window.SG || {};

  SG.SOLDIER_MODELS.register({
    id: 'paobing',
    name: '炮兵',
    icon: '💣',
    desc: '推小炮+持火把，远程范围攻击兵种（射程远超防御塔，攻城加成 2.5×）',
    stats: {
      hp: 80,
      atk: 30,
      def: 3,
      atkRange: 24,
      atkArea: 3,
      moveSpeed: 2.8,
      siegeBonus: 2.5
    },
    fn: function (opts) {
      opts = opts || {};
      opts.unitClass = 'paobing';
      opts.color = opts.color || 0x8a5a3a;
      return SG.MODELS.buildHumanoid(opts);
    }
  });
})();
