/**
 * ============================================================
 *  植被森林素材加载器 — 自动加载 js/models/floras/ 目录下的素材文件
 * ============================================================
 *
 *  与 sysmodels/soldiers/landforms 并行，用于存放「植被森林」分类下的独立素材
 *  （树木、丛林树、丛林灌木、密林屏障、沙漠装饰等）。
 *  素材接口标准与其他素材一致：
 *
 *    SG.FLORA_MODELS.register({
 *      id: 'tree',
 *      name: '树木',
 *      category: '植被森林',
 *      description: '...',
 *      use: '...',
 *      flat: false,
 *      fn: function(opts) { ... return THREE.Group; }
 *    });
 *
 *  新增素材步骤：
 *    1. 在 js/models/floras/ 目录新建素材文件
 *    2. 在下方 FILES 清单中添加路径
 *    3. 刷新页面，素材自动出现在「素材设计」/「地图设计」面板中
 *
 *  加载安全性：每个文件用 onerror 捕获加载失败，不影响其他素材。
 * ============================================================
 */
(function () {
  window.SG = window.SG || {};

  var registry = {
    _list: [],
    _ready: false,
    _map: {},
    /** 注册一个植被森林素材 */
    register: function (def) {
      if (!def || typeof def.fn !== 'function') {
        console.warn('[Floras] 素材缺少 fn 构建函数，已忽略：', def);
        return;
      }
      if (!def.id) {
        console.warn('[Floras] 素材缺少 id，已忽略：', def);
        return;
      }
      if (registry._map[def.id]) {
        console.warn('[Floras] 素材 ID 重复，已覆盖：', def.id);
      }
      registry._map[def.id] = def;
      registry._list.push(def);
    },
    /** 获取全部植被森林素材 */
    getList: function () { return registry._list.slice(); },
    /** 按 ID 获取素材定义（不存在返回 null） */
    get: function (id) { return registry._map[id] || null; },
    /** 判断素材是否存在 */
    has: function (id) { return !!registry._map[id]; }
  };
  Object.defineProperty(registry, 'ready', {
    get: function () { return registry._ready; },
    enumerable: false
  });
  SG.FLORA_MODELS = registry;

  // ===== 素材目录（Electron 下自动检索该目录；浏览器打开时回退 FALLBACK 清单） =====
  var DIR = 'js/models/floras';

  // ===== 回退清单（浏览器环境使用；Electron 下无需维护，自动加载目录内所有 .js） =====
  var FALLBACK = [
    'js/models/floras/tree.js',
    'js/models/floras/jungle_tree.js',
    'js/models/floras/jungle_bush.js',
    'js/models/floras/forest_barrier.js',
    'js/models/floras/desert_decor.js',
    'js/models/floras/peach_tree.js',
    'js/models/floras/plum_tree.js',
    'js/models/floras/cherry_tree.js',
    'js/models/floras/red_maple.js',
    'js/models/floras/ginkgo_tree.js',
    'js/models/floras/willow_tree.js',
    'js/models/floras/apple_tree.js',
    'js/models/floras/crabapple_tree.js',
    'js/models/floras/coconut_tree.js',
    'js/models/floras/cactus.js',
    'js/models/floras/grapevine.js',
    'js/models/floras/banyan_tree.js',
    'js/models/floras/farm_field.js'
  ];

  function loadFiles(list) {
    var remaining = list.length;
    function checkDone() {
      remaining--;
      if (remaining <= 0) {
        registry._ready = true;
        if (typeof window.onFloraModelsReady === 'function') window.onFloraModelsReady();
      }
    }

    // 逐个加载，onerror 时跳过（文件不存在不影响其他素材）
    list.forEach(function (path) {
      var s = document.createElement('script');
      s.src = path;
      s.onload = function () {
        console.log('[Floras] 已加载：' + path);
        checkDone();
      };
      s.onerror = function () {
        console.warn('[Floras] 素材文件不存在，已跳过：' + path);
        checkDone();
      };
      document.head.appendChild(s);
    });
    if (list.length === 0) registry._ready = true;
  }

  // Electron：自动检索目录；浏览器：回退 FALLBACK 清单
  if (window.electronAPI && typeof window.electronAPI.listDir === 'function') {
    window.electronAPI.listDir(DIR).then(function (res) {
      if (res && res.success && res.files && res.files.length) loadFiles(res.files);
      else loadFiles(FALLBACK);
    }).catch(function () { loadFiles(FALLBACK); });
  } else {
    loadFiles(FALLBACK);
  }
})();