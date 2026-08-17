/**
 * ============================================================
 *  三国·烽烟 联机版 — 共享游戏数据
 *  服务器（Node）与客户端（浏览器）共用：单位/建筑/资源/数值
 * ============================================================
 *  用法：
 *    Node 端：const GAME = require('./gamedata.js');
 *    浏览器端：<script src="js/gamedata.js"></script> → window.GAMEDATA
 * ============================================================
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    root.GAMEDATA = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  return {

    TICK_RATE: 20,          // 服务器模拟频率（次/秒）
    MAP_SIZE: 300,          // 世界范围：[-MAP_SIZE, MAP_SIZE] 米（8 人房默认值）
    SNAP_INTERVAL: 60,      // 每 N tick 全量快照一次（容错/重连）

    // 按房间最大人数确定地图大小（正方形地图：人数翻倍则面积翻倍，边长乘√2）
    mapSizeFor: function (maxPlayers) {
      var n = maxPlayers || 8;
      if (n <= 2) return 150;
      if (n <= 4) return 212;
      if (n <= 8) return 300;
      if (n <= 16) return 424;
      return 600;   // 32 人
    },

    // ===== 资源 =====
    RES: {
      gold: { name: '金币', icon: '💰' },
      food: { name: '粮草', icon: '🌾' },
      wood: { name: '木材', icon: '🪵' }
    },

    // ===== 玩家初始 =====
    PLAYER: {
      startGold: 500,
      startFood: 250,
      startWood: 180,
      farmerStart: 4
    },

    // ===== 阵营颜色 =====
    COLORS: [
      0x2e6fd8,   // 蓝
      0xd8402e,   // 红
      0x2e9e4f,   // 绿
      0x9a6fd8,   // 紫
      0xe09a2e,   // 橙
      0x2ea8a8,   // 青
      0xd8c13a,   // 黄
      0xd866a8,   // 粉
      0x8a6a4a,   // 棕
      0x4a9ad8,   // 天蓝
      0x9e4a3a,   // 砖红
      0x6a9e2e,   // 黄绿
      0x5a6ad8,   // 靛蓝
      0xd85a8a,   // 玫红
      0x4aa88a,   // 薄荷
      0xa85a2e    // 赭石
    ],

    // ===== 农民 =====
    FARMER: {
      name: '农民', hp: 110, atk: 4, def: 0, range: 1.5, speed: 4.3,
      carry: 15,                 // 单次采集携带量
      gatherInterval: 2.0,       // 每次采集间隔（秒）
      goldRate: 8,               // 每次采金量
      woodRate: 12,              // 每次伐木量
      buildRate: 9,              // 每秒建造进度
      trainCost: { gold: 40, food: 10, wood: 5 },
      trainTime: 5,
      capPerTownhall: 6,         // 每座主城 +6 农民上限
      capPerCottage: 6           // 每座农屋 +6 农民上限
    },

    // ===== 战斗单位 =====
    UNITS: {
      dunbing:   { name: '步兵', icon: '🛡️', hp: 130, atk: 13, def: 8,  range: 2.5, speed: 3.5, atkCd: 1.5, area: 0 },
      gongbing:  { name: '弓兵', icon: '🏹', hp: 100, atk: 16, def: 2,  range: 11,  speed: 3.2, atkCd: 1.8, area: 0 },
      qiangbing: { name: '枪兵', icon: '🔱', hp: 120, atk: 15, def: 6,  range: 3.2, speed: 3.5, atkCd: 1.5, area: 0.6 },
      qibing:    { name: '骑兵', icon: '🐎', hp: 160, atk: 18, def: 5,  range: 3.0, speed: 5.0, atkCd: 1.4, area: 0 },
      paobing:   { name: '炮兵', icon: '💣', hp: 80,  atk: 30, def: 3,  range: 18,  speed: 2.8, atkCd: 2.6, area: 2.2, siege: 2.5 },
      hero:      {
        name: '主公', icon: '👑', hp: 750, atk: 55, def: 18, range: 3.2, speed: 5.2, atkCd: 1.1, area: 1.0, isHero: true,
        maxMp: 100, mpRegen: 3,       // 法力值 / 每秒回复
        defaultSkills: ['recall', 'rally'],   // 固定默认技能：回城 / 集结
        skillPool: [                  // 随机技能池（每位英雄随机挑 4 个搭配）
          'fire', 'heal', 'slam', 'lightning', 'berserk', 'shield', 'haste'
        ],
        randSkillCount: 4
      }
    },

    // ===== 英雄技能（key -> 定义）=====
    // 施法方式：点击技能直接以英雄自身为中心施放（无需选择目标）
    SKILLS: {
      recall:   { key: 'recall',   name: '回城', icon: '🏠', cd: 60, mpCost: 0,   color: 0x9ad0ff, desc: '传送回本方主城' },
      rally:    { key: 'rally',    name: '集结', icon: '🚩', cd: 30, mpCost: 0,   color: 0xffd76a, desc: '召集周围友军前来集结' },
      fire:     { key: 'fire',     name: '火攻', icon: '🔥', cd: 10, mpCost: 30, dmg: 80,  radius: 6,   color: 0xff7a30, desc: '对自身周围敌军造成灼烧伤害' },
      heal:     { key: 'heal',     name: '治疗', icon: '💚', cd: 8,  mpCost: 35, heal: 150, radius: 7,   color: 0x58c95f, desc: '治疗自身与周围友军' },
      slam:     { key: 'slam',     name: '震慑', icon: '💥', cd: 12, mpCost: 45, dmg: 170, radius: 3.5, color: 0x9a6fd8, desc: '对周围敌军造成高额伤害' },
      lightning:{ key: 'lightning', name: '雷击', icon: '⚡', cd: 15, mpCost: 40, dmg: 130, radius: 5,   color: 0x7fc9ff, desc: '召唤雷电轰击周围敌军' },
      berserk:  { key: 'berserk',  name: '狂暴', icon: '💪', cd: 25, mpCost: 30, atkBuff: 25, dur: 8,   color: 0xff5a5a, desc: '提升自身攻击力，持续 8 秒' },
      shield:   { key: 'shield',   name: '护盾', icon: '🛡️', cd: 20, mpCost: 30, shield: 250, dur: 10, color: 0x9ad0ff, desc: '为自身施加护盾吸收伤害' },
      haste:    { key: 'haste',    name: '疾行', icon: '💨', cd: 20, mpCost: 20, speed: 1.6, dur: 8,   color: 0x8fe3a0, desc: '大幅提升自身移动速度，持续 8 秒' }
    },

    // ===== 建筑 =====
    BUILDINGS: {
      townhall: {
        name: '主城', icon: '🏛️', hp: 1200, foot: 5, hitR: 2.2, buildTime: 0,
        canUpgrade: true, maxLv: 5,
        upgradeCostPerLv: { gold: 350, wood: 120 },
        upgradeTime: 18,            // 秒
        hpPerLv: 350,
        trainFarmer: true
      },
      barracks: {
        name: '兵营', icon: '⚔️', hp: 650, foot: 4, hitR: 2.0, buildTime: 12,
        costs: { gold: 200, wood: 80 }, maxLv: 3
      },
      tower: {
        name: '防御塔', icon: '🗼', hp: 550, foot: 2.5, hitR: 1.3, buildTime: 9,
        costs: { gold: 160, wood: 60 },
        atkRange: 14, dmg: 22, atkCd: 1.2, dmgPerLv: 12, rangePerLv: 1
      },
      wall: {
        name: '城墙', icon: '🧱', hp: 900, foot: 2.4, buildTime: 5,
        costs: { gold: 60, wood: 35 }, unlimited: true,
        rect: true, hitW: 4.4, hitD: 1.0
      },
      gate: {
        name: '城门', icon: '🚪', hp: 900, foot: 2.4, buildTime: 6,
        costs: { gold: 90, wood: 45 }, unlimited: true,
        rect: true, hitW: 5.2, hitD: 1.4
      },
      farmfield: {
        name: '粮田', icon: '🌾', hp: 320, foot: 2.2, hitR: 1.7, buildTime: 6,
        costs: { gold: 100, wood: 40 }, unlimited: true,
        foodRate: 2.2, foodPerLv: 1.2, maxLv: 5
      },
      granary: {
        name: '粮仓', icon: '🏚️', hp: 420, foot: 2.2, hitR: 2.0, buildTime: 5,
        costs: { gold: 80, wood: 50 }, unlimited: true,
        goldBonus: 1.0, foodBonus: 1.0
      },
      lumbermill: {
        name: '伐木场', icon: '🪓', hp: 420, foot: 2.2, hitR: 1.8, buildTime: 5,
        costs: { gold: 70, wood: 30 }, unlimited: true,
        woodBonus: 2.0
      },
      cottage: {
        name: '农屋', icon: '🏠', hp: 320, foot: 1.8, hitR: 1.8, buildTime: 5,
        costs: { gold: 90, wood: 30 }, unlimited: true
      },
      tent: {
        name: '帐篷', icon: '⛺', hp: 280, foot: 1.8, hitR: 1.8, buildTime: 4,
        costs: { gold: 60, wood: 20 }, unlimited: true,
        popPerTent: 6
      },
      shop: {
        name: '商城', icon: '🏪', hp: 480, foot: 2.2, hitR: 2.0, buildTime: 10,
        costs: { gold: 140, wood: 50 }
      },
      summon: {
        name: '召唤塔', icon: '🔮', hp: 520, foot: 2.2, hitR: 2.0, buildTime: 14,
        costs: { gold: 200, wood: 70 }
      },
      bridge: {
        name: '桥梁', icon: '🌉', hp: 500, foot: 4.5, hitR: 2.4, buildTime: 8,
        costs: { gold: 100, wood: 60 }
      },
      armory: {
        name: '武器库', icon: '⚒️', hp: 560, foot: 2.2, hitR: 2.0, buildTime: 16,
        costs: { gold: 200, wood: 80 }
      },
      formation: {
        name: '阵法', icon: '🌀', hp: 460, foot: 2.2, hitR: 2.0, buildTime: 12,
        costs: { gold: 180, wood: 70 }
      },
      zoo: {
        name: '动物园', icon: '🦁', hp: 520, foot: 2.5, hitR: 2.2, buildTime: 16,
        costs: { gold: 220, wood: 120 }
      },
      portal: {
        name: '传送阵', icon: '🌀', hp: 460, foot: 2.0, hitR: 1.8, buildTime: 12,
        costs: { gold: 160, wood: 60 }
      }
    },

    // ===== 兵营训练 =====
    TRAIN: {
      dunbing:   { from: 'barracks', reqLv: 1, cost: { gold: 40,  food: 15, wood: 10 }, time: 5 },
      gongbing:  { from: 'barracks', reqLv: 2, cost: { gold: 60,  food: 18, wood: 18 }, time: 7 },
      qiangbing: { from: 'barracks', reqLv: 2, cost: { gold: 50,  food: 15, wood: 15 }, time: 6 },
      qibing:    { from: 'barracks', reqLv: 3, cost: { gold: 70,  food: 20, wood: 20 }, time: 8 },
      paobing:   { from: 'barracks', reqLv: 3, cost: { gold: 90,  food: 25, wood: 40 }, time: 10 }
    },

    // ===== 军队人口 =====
    ARMY: {
      capPerTownhall: 6,         // 每座主城 +6 士兵上限
      capPerTent: 6              // 每座帐篷 +6 士兵上限
    },

    // ===== 资源点（世界资源） =====
    RESOURCES: {
      gold: { name: '金矿', icon: '⛏️', amount: 20000, gatherRate: 1 },
      forest: { name: '森林', icon: '🌲', amount: 160, gatherRate: 1 },
      grain: { name: '粮田(野生)', icon: '🌾', amount: 500, gatherRate: 1 }
    },

    // ===== 野怪（中立敌对单位，按地图大小随机生成） =====
    MONSTERS: {
      wolf:   { name: '野狼',   hp: 80,  atk: 8,  def: 2, speed: 5.5, atkCd: 1.2, range: 1.8, sight: 14, patrolRadius: 15, gold: 30, wood: 0, food: 15 },
      bear:   { name: '棕熊',   hp: 200, atk: 18, def: 6, speed: 3.5, atkCd: 1.8, range: 2.0, sight: 12, patrolRadius: 12, gold: 80, wood: 20, food: 30 },
      bandit: { name: '山贼',   hp: 100, atk: 10, def: 3, speed: 4.0, atkCd: 1.5, range: 2.2, sight: 16, patrolRadius: 18, gold: 50, wood: 0, food: 20 },
      bandit_chief: { name: '山贼头领', hp: 250, atk: 22, def: 8, speed: 4.5, atkCd: 1.4, range: 2.5, sight: 18, patrolRadius: 20, gold: 150, wood: 30, food: 60 }
    },
    MONSTER_TYPES: ['wolf', 'wolf', 'bandit', 'bandit', 'bear', 'bandit_chief'],

    // ===== 地图生成 =====
    MAPGEN: {
      goldMines: 10,
      forestClusters: 9,
      forestClusterRadius: 26,
      treesPerCluster: 9,
      grainFields: 8,
      safeRadius: 42,          // 玩家出生点附近不刷资源
      // 额外资源密度（按地图边长生成，均匀分布在地图各处）
      extraGoldPerMapSize: 0.02,
      extraForestPerMapSize: 0.03,
      extraGrainPerMapSize: 0.015,
      // 野怪密度
      monsterDensity: 0.04,    // 每单位边长野怪数量
      monsterSafeRadius: 55    // 野怪远离出生点的安全距离
    },

    // 出生点分布（最多 32 人）：以中心为圆心环状分布，按地图大小缩放半径
    spawnAt: function (index, total, mapSize) {
      var ang = (index / total) * Math.PI * 2 - Math.PI / 2;
      var R = (mapSize || this.MAP_SIZE) * 0.62;
      return { x: Math.cos(ang) * R, z: Math.sin(ang) * R };
    }
  };
});
