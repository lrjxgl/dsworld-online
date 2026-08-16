/**
 * ============================================================
 *  动物素材加载器 — 自动加载 js/models/animals/ 目录下的素材文件
 * ============================================================
 *
 *  用于存放「动物」分类下的独立素材（狼、熊、虎、狮、象、鹿、马等常见动物）。
 *  素材接口标准与其他素材一致：
 *
 *    SG.ANIMAL_MODELS.register({
 *      id: 'wolf',
 *      name: '狼',
 *      category: '动物',
 *      description: '...',
 *      use: '...',
 *      flat: false,
 *      fn: function(opts) { ... return THREE.Group; }
 *    });
 *
 *  新增素材步骤：
 *    1. 在 js/models/animals/ 目录新建素材文件
 *    2. 在下方 FALLBACK 清单中添加路径（Electron 下自动检索目录，无需维护）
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
    /** 注册一个动物素材 */
    register: function (def) {
      if (!def || typeof def.fn !== 'function') {
        console.warn('[Animals] 素材缺少 fn 构建函数，已忽略：', def);
        return;
      }
      if (!def.id) {
        console.warn('[Animals] 素材缺少 id，已忽略：', def);
        return;
      }
      if (registry._map[def.id]) {
        console.warn('[Animals] 素材 ID 重复，已覆盖：', def.id);
      }
      registry._map[def.id] = def;
      registry._list.push(def);
    },
    /** 获取全部动物素材 */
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
  SG.ANIMAL_MODELS = registry;

  // ===== 素材目录（Electron 下自动检索该目录；浏览器打开时回退 FALLBACK 清单） =====
  var DIR = 'js/models/animals';

  // ===== 回退清单（浏览器环境使用；Electron 下无需维护，自动加载目录内所有 .js） =====
  var FALLBACK = [
    'js/models/animals/wolf.js',
    'js/models/animals/bear.js',
    'js/models/animals/tiger.js',
    'js/models/animals/lion.js',
    'js/models/animals/leopard.js',
    'js/models/animals/elephant.js',
    'js/models/animals/deer.js',
    'js/models/animals/horse.js',
    'js/models/animals/cow.js',
    'js/models/animals/sheep.js',
    'js/models/animals/pig.js',
    'js/models/animals/rabbit.js',
    'js/models/animals/fox.js',
    'js/models/animals/monkey.js',
    'js/models/animals/giraffe.js',
    'js/models/animals/zebra.js',
    'js/models/animals/rhino.js',
    'js/models/animals/hippo.js',
    'js/models/animals/camel.js',
    'js/models/animals/kangaroo.js',
    'js/models/animals/squirrel.js',
    'js/models/animals/hedgehog.js',
    'js/models/animals/raccoon.js',
    'js/models/animals/boar.js',
    'js/models/animals/goat.js',
    'js/models/animals/donkey.js',
    'js/models/animals/dog.js',
    'js/models/animals/cat.js',
    'js/models/animals/chicken.js',
    'js/models/animals/duck.js',
    'js/models/animals/azure_dragon.js',
    'js/models/animals/white_tiger.js',
    'js/models/animals/vermilion_bird.js',
    'js/models/animals/black_tortoise.js',
    'js/models/animals/spider.js',
    'js/models/animals/carp.js'
  ];

  function loadFiles(list) {
    var remaining = list.length;
    function checkDone() {
      remaining--;
      if (remaining <= 0) {
        registry._ready = true;
        if (typeof window.onAnimalModelsReady === 'function') window.onAnimalModelsReady();
      }
    }

    // 逐个加载，onerror 时跳过（文件不存在不影响其他素材）
    list.forEach(function (path) {
      var s = document.createElement('script');
      s.src = path;
      s.onload = function () {
        console.log('[Animals] 已加载：' + path);
        checkDone();
      };
      s.onerror = function () {
        console.warn('[Animals] 素材文件不存在，已跳过：' + path);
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
