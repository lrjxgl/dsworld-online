/**
 * ============================================================
 *  士兵素材加载器 — 自动加载 js/models/soldiers/ 目录下的士兵文件
 * ============================================================
 *
 *  士兵接口标准：
 *
 *    SG.SOLDIER_MODELS.register({
 *      id: 'dunbing',              // 唯一英文 ID（与 config.trainUnits 的 key 一致）
 *      name: '步兵',                // 中文显示名
 *      icon: '🛡️',                 // 图标
 *      desc: '持矛+盾牌，近战防御兵种',
 *      stats: {                    // 基础属性
 *        hp: 130,                  // 生命值
 *        atk: 13,                  // 攻击力
 *        def: 8,                   // 防御力
 *        atkRange: 2.5,            // 攻击距离（米）
 *        atkArea: 1,               // 攻击范围（米，1=单体）
 *        moveSpeed: 3.5            // 移动速度
 *      },
 *      fn: function(opts) { ... return THREE.Group; }  // 模型构建函数
 *    });
 *
 *  新增士兵步骤：
 *    1. 在 js/models/soldiers/ 目录新建士兵文件
 *    2. 在下方 FILES 清单中添加路径
 *    3. 刷新页面，士兵自动出现在素材面板中
 * ============================================================
 */
(function () {
  window.SG = window.SG || {};

  var registry = {
    _list: [],
    _map: {},
    ready: false,
    /** 注册一个士兵 */
    register: function (def) {
      if (!def || !def.id) {
        console.warn('[SoldierModels] 士兵缺少 id，已忽略：', def);
        return;
      }
      if (typeof def.fn !== 'function') {
        console.warn('[SoldierModels] 士兵缺少 fn 构建函数，已忽略：', def.id);
        return;
      }
      if (registry._map[def.id]) {
        console.warn('[SoldierModels] 士兵 ID 重复，已覆盖：', def.id);
        registry._list = registry._list.filter(function (d) { return d.id !== def.id; });
      }
      registry._map[def.id] = def;
      registry._list.push(def);
    },
    /** 获取全部士兵 */
    getList: function () { return registry._list.slice(); },
    /** 按 ID 获取士兵定义 */
    get: function (id) { return registry._map[id] || null; },
    /** 判断士兵是否存在 */
    has: function (id) { return !!registry._map[id]; }
  };
  SG.SOLDIER_MODELS = registry;

  // ===== 士兵素材目录（Electron 下自动检索该目录；浏览器打开时回退 FALLBACK 清单） =====
  var DIR = 'js/models/soldiers';

  // ===== 回退清单（浏览器环境使用；Electron 下无需维护，自动加载目录内所有 .js） =====
  var FALLBACK = [
    'js/models/soldiers/dunbing.js',
    'js/models/soldiers/gongbing.js',
    'js/models/soldiers/qibing.js',
    'js/models/soldiers/qiangbing.js',
    'js/models/soldiers/paobing.js',
    'js/models/soldiers/bandit.js',
    'js/models/soldiers/farmer.js'
  ];

  function loadFiles(list) {
    var remaining = list.length;
    function checkDone() {
      remaining--;
      if (remaining <= 0) {
        registry.ready = true;
        if (typeof window.onSoldierModelsReady === 'function') window.onSoldierModelsReady();
      }
    }

    list.forEach(function (path) {
      var s = document.createElement('script');
      s.src = path;
      s.async = false;
      s.onload = checkDone;
      s.onerror = function () { console.warn('[SoldierModels] 加载失败，已跳过：' + path); checkDone(); };
      document.head.appendChild(s);
    });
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
