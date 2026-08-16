/**
 * ============================================================
 *  英雄素材加载器 — 自动加载 js/models/heroes/ 目录下的英雄素材文件
 * ============================================================
 *
 *  英雄不分敌我，统一素材，通过阵营环颜色区分归属。
 *  素材接口标准：
 *
 *    SG.HERO_MODELS.register({
 *      id: 'caocao',
 *      name: '曹操',
 *      category: '英雄',
 *      description: '乱世枭雄 · 谋略爆发型',
 *      use: '魏国主公',
 *      fn: function(opts) { ... return THREE.Group; }
 *    });
 *
 *  新增英雄步骤：
 *    1. 在 js/models/heroes/ 目录新建英雄素材文件
 *    2. 在下方 FILES 清单中添加路径
 *    3. 刷新页面，英雄自动出现在地图编辑器的英雄选择弹框中
 *
 *  加载安全性：每个文件用 onerror 捕获加载失败，不影响其他英雄。
 * ============================================================
 */
(function () {
  window.SG = window.SG || {};

  var registry = {
    _list: [],
    _map: {},
    /** 注册一个英雄素材 */
    register: function (def) {
      if (!def || typeof def.fn !== 'function') {
        console.warn('[HeroModels] 英雄素材缺少 fn 构建函数，已忽略：', def);
        return;
      }
      if (!def.id) {
        console.warn('[HeroModels] 英雄素材缺少 id，已忽略：', def);
        return;
      }
      if (registry._map[def.id]) {
        console.warn('[HeroModels] 英雄素材 ID 重复，已覆盖：', def.id);
      }
      registry._map[def.id] = def;
      registry._list.push(def);
    },
    /** 获取全部英雄素材 */
    getList: function () { return registry._list.slice(); },
    /** 按 ID 获取英雄素材定义（不存在返回 null） */
    get: function (id) { return registry._map[id] || null; },
    /** 判断英雄素材是否存在 */
    has: function (id) { return !!registry._map[id]; }
  };
  SG.HERO_MODELS = registry;

  // ===== 英雄素材目录（Electron 下自动检索该目录；浏览器打开时回退 FALLBACK 清单） =====
  var DIR = 'js/models/heroes';

  // ===== 回退清单（浏览器环境使用；Electron 下无需维护，自动加载目录内所有 .js） =====
  var FALLBACK = [
    'js/models/heroes/default.js',
    'js/models/heroes/caimao.js',
    'js/models/heroes/caocao.js',
    'js/models/heroes/caohong.js',
    'js/models/heroes/caopi.js',
    'js/models/heroes/caoren.js',
    'js/models/heroes/caozhi.js',
    'js/models/heroes/chendeng.js',
    'js/models/heroes/chengong.js',
    'js/models/heroes/chengpu.js',
    'js/models/heroes/chengyu.js',
    'js/models/heroes/daqiao.js',
    'js/models/heroes/dengai.js',
    'js/models/heroes/dianwei.js',
    'js/models/heroes/diaochan.js',
    'js/models/heroes/dongyun.js',
    'js/models/heroes/dongzhuo.js',
    'js/models/heroes/fazheng.js',
    'js/models/heroes/feiyi.js',
    'js/models/heroes/ganning.js',
    'js/models/heroes/gongsunzan.js',
    'js/models/heroes/guanyu.js',
    'js/models/heroes/guojia.js',
    'js/models/heroes/guosi.js',
    'js/models/heroes/guotu.js',
    'js/models/heroes/handang.js',
    'js/models/heroes/hansui.js',
    'js/models/heroes/huanggai.js',
    'js/models/heroes/huangzhong.js',
    'js/models/heroes/huangzu.js',
    'js/models/heroes/huatuo.js',
    'js/models/heroes/huaxiong.js',
    'js/models/heroes/jiangwan.js',
    'js/models/heroes/jiangwei.js',
    'js/models/heroes/jiaxu.js',
    'js/models/heroes/jiling.js',
    'js/models/heroes/jushou.js',
    'js/models/heroes/liaohua.js',
    'js/models/heroes/lijue.js',
    'js/models/heroes/lingtong.js',
    'js/models/heroes/liubei.js',
    'js/models/heroes/liubiao.js',
    'js/models/heroes/liuzhang.js',
    'js/models/heroes/lumeng.js',
    'js/models/heroes/lusu.js',
    'js/models/heroes/luxun.js',
    'js/models/heroes/lvbu.js',
    'js/models/heroes/machao.js',
    'js/models/heroes/madai.js',
    'js/models/heroes/masu.js',
    'js/models/heroes/mateng.js',
    'js/models/heroes/menghuo.js',
    'js/models/heroes/miheng.js',
    'js/models/heroes/pangde.js',
    'js/models/heroes/pangtong.js',
    'js/models/heroes/shenpei.js',
    'js/models/heroes/simashi.js',
    'js/models/heroes/simayi.js',
    'js/models/heroes/simazhao.js',
    'js/models/heroes/sunce.js',
    'js/models/heroes/sunquan.js',
    'js/models/heroes/sunshangxiang.js',
    'js/models/heroes/taishici.js',
    'js/models/heroes/tianfeng.js',
    'js/models/heroes/wangping.js',
    'js/models/heroes/wangyun.js',
    'js/models/heroes/weiyan.js',
    'js/models/heroes/wenchou.js',
    'js/models/heroes/wenyang.js',
    'js/models/heroes/xiahoudun.js',
    'js/models/heroes/xiahouyuan.js',
    'js/models/heroes/xiaoqiao.js',
    'js/models/heroes/xuchu.js',
    'js/models/heroes/xuhuang.js',
    'js/models/heroes/xunyou.js',
    'js/models/heroes/xunyu.js',
    'js/models/heroes/xushu.js',
    'js/models/heroes/xuyou.js',
    'js/models/heroes/yanliang.js',
    'js/models/heroes/yanyan.js',
    'js/models/heroes/yuanshao.js',
    'js/models/heroes/yuanshu.js',
    'js/models/heroes/yuejin.js',
    'js/models/heroes/yujin.js',
    'js/models/heroes/zhangfei.js',
    'js/models/heroes/zhanghe.js',
    'js/models/heroes/zhangliao.js',
    'js/models/heroes/zhanglu.js',
    'js/models/heroes/zhangren.js',
    'js/models/heroes/zhangxiu.js',
    'js/models/heroes/zhangyun.js',
    'js/models/heroes/zhangzhao.js',
    'js/models/heroes/zhaoyun.js',
    'js/models/heroes/zhenmi.js',
    'js/models/heroes/zhonghui.js',
    'js/models/heroes/zhoutai.js',
    'js/models/heroes/zhouyu.js',
    'js/models/heroes/zhugejin.js',
    'js/models/heroes/zhugeliang.js',
    'js/models/heroes/zhurong.js',
    'js/models/heroes/zuoci.js'
  ];

  function loadFiles(list) {
    var remaining = list.length;
    function checkDone() {
      remaining--;
      if (remaining <= 0) {
        if (typeof window.onHeroModelsReady === 'function') window.onHeroModelsReady();
      }
    }

    // 逐个加载，onerror 时跳过（文件不存在不影响其他英雄）
    list.forEach(function (path) {
      var s = document.createElement('script');
      s.src = path;
      s.async = false;
      s.onload = checkDone;
      s.onerror = function () { console.warn('[HeroModels] 加载失败，已跳过：' + path); checkDone(); };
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
