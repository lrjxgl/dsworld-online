/**
 * ============================================================
 *  三国·烽烟 联机版 — 客户端模型加载器
 *  定义与 single 一致的 SG.xxx_MODELS 注册器，并加载所需素材文件
 *  （素材文件为纯 Three.js 几何构建函数，仅依赖 SG 全局命名空间）
 * ============================================================
 */
window.SG = window.SG || {};

(function () {
  'use strict';

  function makeRegistry(name) {
    var reg = {
      _list: [], _map: {}, ready: false,
      register: function (d) {
        if (!d || !d.id || typeof d.fn !== 'function') return;
        if (reg._map[d.id]) reg._list = reg._list.filter(function (x) { return x.id !== d.id; });
        reg._map[d.id] = d;
        reg._list.push(d);
      },
      getList: function () { return reg._list.slice(); },
      get: function (id) { return reg._map[id] || null; },
      has: function (id) { return !!reg._map[id]; }
    };
    window.SG[name] = reg;
    return reg;
  }

  ['HERO_MODELS', 'SOLDIER_MODELS', 'BUILDING_MODELS', 'FLORA_MODELS',
    'LANDFORM_MODELS', 'STATIC_OBJECT_MODELS', 'WATER_MODELS', 'ANIMAL_MODELS', 'SYS_MODELS'].forEach(makeRegistry);

  // 素材清单
  var FILES = [
    // 士兵
    'models/soldiers/farmer.js', 'models/soldiers/dunbing.js', 'models/soldiers/gongbing.js',
    'models/soldiers/qibing.js', 'models/soldiers/qiangbing.js', 'models/soldiers/paobing.js',
    'models/soldiers/bandit.js',
    // 野怪动物素材（狼/熊等中立生物）
    'models/animals/wolf.js', 'models/animals/bear.js', 'models/animals/boar.js', 'models/animals/spider.js', 'models/animals/tiger.js',
    // 建筑
    'models/buildings/townhall.js', 'models/buildings/barracks.js', 'models/buildings/tower.js',
    'models/buildings/wall.js', 'models/buildings/gate.js', 'models/buildings/farmfield.js',
    'models/buildings/granary.js', 'models/buildings/lumbermill.js', 'models/buildings/cottage.js',
    'models/buildings/tent.js', 'models/buildings/gold_mine.js',
    'models/buildings/shop.js', 'models/buildings/summon_tower.js', 'models/buildings/bridge.js',
    'models/buildings/armory.js', 'models/buildings/formation.js', 'models/buildings/zoo.js',
    'models/buildings/portal.js',
    // 植被（森林资源 + 装饰）
    'models/floras/tree.js', 'models/floras/banyan_tree.js', 'models/floras/cherry_tree.js',
    'models/floras/apple_tree.js', 'models/floras/peach_tree.js', 'models/floras/jungle_tree.js',
    // 地形装饰
    'models/landforms/mountain.js', 'models/landforms/hill.js', 'models/landforms/rock_group.js',
    'models/landforms/big_mountain.js',
    // 静态物件
    'models/static_objects/banner.js', 'models/static_objects/campfire.js', 'models/static_objects/road_tile.js',
    'models/static_objects/wheat_field.js',
    // 水域装饰
    'models/waters/river_surface.js', 'models/waters/small_stream.js',
    // 英雄（主将模型，供 hero 单位与主城守卫使用）
    'models/heroes/default.js', 'models/heroes/caocao.js', 'models/heroes/dianwei.js',
    'models/heroes/guanyu.js', 'models/heroes/huangzhong.js', 'models/heroes/liubei.js',
    'models/heroes/lvbu.js', 'models/heroes/machao.js', 'models/heroes/simayi.js',
    'models/heroes/sunquan.js', 'models/heroes/xiahoudun.js', 'models/heroes/xuchu.js',
    'models/heroes/zhangfei.js', 'models/heroes/zhaoyun.js', 'models/heroes/zhugeliang.js',
    'models/heroes/zhouyu.js'
  ];

  function loadScript(src) {
    return new Promise(function (resolve) {
      var s = document.createElement('script');
      s.src = src;
      s.async = false;
      s.onload = function () { resolve(); };
      s.onerror = function () { console.warn('[Models] 素材加载失败(已跳过): ' + src); resolve(); };
      document.head.appendChild(s);
    });
  }

  window.SG.loadModels = function () {
    return FILES.reduce(function (chain, f) {
      return chain.then(function () { return loadScript(f); });
    }, Promise.resolve()).then(function () {
      window.SG.HERO_MODELS.ready = true;
      window.SG.SOLDIER_MODELS.ready = true;
      window.SG.BUILDING_MODELS.ready = true;
      window.SG.FLORA_MODELS.ready = true;
      window.SG.LANDFORM_MODELS.ready = true;
      window.SG.STATIC_OBJECT_MODELS.ready = true;
      window.SG.WATER_MODELS.ready = true;
      window.SG.ANIMAL_MODELS.ready = true;
      window.SG.SYS_MODELS.ready = true;
    });
  };
})();
