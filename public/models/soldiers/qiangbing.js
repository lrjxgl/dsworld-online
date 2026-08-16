/**
 * 枪兵 — 近战列阵兵种
 * 持长枪，攻击距离略远，克制骑兵
 */
(function () {
  window.SG = window.SG || {};

  SG.SOLDIER_MODELS.register({
    id: 'qiangbing',
    name: '枪兵',
    icon: '🔱',
    desc: '持长枪，近战攻击兵种，列阵拒马克骑兵',
    stats: {
      hp: 120,
      atk: 15,
      def: 6,
      atkRange: 3.5,
      atkArea: 1.5,
      moveSpeed: 3.5
    },
    fn: function (opts) {
      opts = opts || {};
      opts.unitClass = 'qiangbing';
      opts.color = opts.color || 0x6a6a3a;
      return SG.MODELS.buildHumanoid(opts);
    }
  });
})();
