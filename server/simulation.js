/**
 * ============================================================
 *  三国·烽烟 联机版 — 无头 RTS 模拟器（服务器权威）
 *  仅含游戏逻辑与状态，不含任何渲染/DOM 依赖。
 * ============================================================
 */
'use strict';

var GAME = require('../public/js/gamedata.js');

var _uid = 1;
function nextId(prefix) { return prefix + (_uid++); }

// 基地防守参数：靠近本方主城视为“基地附近”，警戒视野与受袭联动范围更大
var BASE_DEF_RADIUS = 36;    // 基地防守半径（距本方主城）
var BASE_SIGHT = 22;         // 基地附近待命单位的警戒视野
var FIELD_SIGHT = 10;        // 远离基地（出击/野外）待命单位的警戒视野
var BASE_ALERT_RADIUS = 30;  // 基地附近任意单位受袭时，附近友军聚集反击的范围
var FIELD_ALERT_RADIUS = 9;  // 远离基地单位受袭时，友军聚集反击的范围

/* ============ 主模拟器 ============ */
function Simulation(room) {
  this.room = room;
  this.mapSize = GAME.mapSizeFor(room ? room.maxPlayers : 8);   // 按房间最大人数决定地图大小
  this.tick = 0;
  this.players = [];            // { id, name, colorIdx, gold, food, wood, alive, ready, eliminated }
  this.entities = {};           // id -> entity
  this.projectiles = {};        // id -> projectile
  this.resources = [];          // resource 实体（也存于 entities）
  this.events = [];             // 本 tick 事件
  this.removed = [];            // 本 tick 移除的实体 id（也用于增量同步）
  this.maxRev = 0;
  this.over = false;
  this.winner = null;
  this.running = false;

  this._genMap();
}

Simulation.prototype = {
  /* ---------- 工具 ---------- */
  emit: function (ev) { this.events.push(ev); },
  addEntity: function (e) {
    e.rev = ++this.maxRev;
    if (e.kind === 'building') this._pfGrid = null;   // 建筑变化 → 寻路网格失效，下次用时重建
    this.entities[e.id] = e;
    return e;
  },
  removeEntity: function (id) {
    var e = this.entities[id];
    if (!e) return;
    if (e.kind === 'building') {
      this._pfGrid = null;   // 建筑变化 → 寻路网格失效
      if (e.type === 'townhall' && this._baseCache) delete this._baseCache[e.owner];
    }
    delete this.entities[id];
    e.rev = ++this.maxRev;
    this.removed.push(id);
    this.emit({ type: 'die', id: id, kind: e.kind });
  },
  touch: function (e) { e.rev = ++this.maxRev; },
  dist: function (ax, az, bx, bz) { return Math.hypot(ax - bx, az - bz); },
  // 单位定义：农民在 GAME.FARMER，其余在 GAME.UNITS
  _unitDef: function (type) { return type === 'farmer' ? GAME.FARMER : GAME.UNITS[type]; },
  playerById: function (id) {
    for (var i = 0; i < this.players.length; i++) if (this.players[i].id === id) return this.players[i];
    return null;
  },
  isEnemy: function (aOwner, bOwner) {
    // 玩家 id 为字符串（如 'Pm3x8k'）；资源无 owner（undefined）。仅当对方有明确阵营归属且不同阵营时为敌方
    return aOwner !== bOwner && bOwner !== undefined && bOwner !== null;
  },

  /* ---------- 地图生成 ---------- */
  // 资源生成在主城附近（树/矿产离出生点不要太远，方便农民采集）
  _genMap: function () {
    var M = GAME.MAPGEN, S = this.mapSize;
    var self = this;
    var spots = [];
    var tFoot = GAME.BUILDINGS.townhall.foot;

    // 各玩家出生点（与 addPlayer 中 spawnAt(i, i+1) 保持一致）
    var n = (this.room && this.room.players) ? this.room.players.length : 2;
    var centers = [];
    for (var pi = 0; pi < n; pi++) {
      var sp = GAME.spawnAt(pi, pi + 1, this.mapSize);
      centers.push({ x: sp.x, z: sp.z });
    }

    // 围绕出生点生成：距离主城 foot+8 ~ foot+26，保证可到达且不遮挡建筑
    function randSpot(minD, near) {
      for (var k = 0; k < 80; k++) {
        var x, z;
        if (near) {
          var a = Math.random() * Math.PI * 2;
          var d = (tFoot + 8) + Math.random() * 18;
          x = near.x + Math.cos(a) * d;
          z = near.z + Math.sin(a) * d;
        } else {
          x = (Math.random() * 2 - 1) * S * 0.82;
          z = (Math.random() * 2 - 1) * S * 0.82;
          if (Math.hypot(x, z) < M.safeRadius) continue;
        }
        if (Math.hypot(x, z) > S - 6) continue;
        var ok = true;
        for (var j = 0; j < spots.length; j++) {
          if (Math.hypot(x - spots[j][0], z - spots[j][1]) < minD) { ok = false; break; }
        }
        if (ok) { spots.push([x, z]); return { x: x, z: z }; }
      }
      return { x: near ? near.x + tFoot + 12 : 0, z: near ? near.z + tFoot + 12 : 0 };
    }

    // 每个出生点附近：1 座金矿、1 片森林（多棵树）、1 处粮田
    centers.forEach(function (c) {
      var p = randSpot(30, c);
      self._addResource('gold', p.x, p.z);
    });
    centers.forEach(function (c) {
      var pc = randSpot(26, c);
      for (var t = 0; t < M.treesPerCluster; t++) {
        var a = Math.random() * Math.PI * 2, r = Math.random() * M.forestClusterRadius;
        self._addResource('forest', pc.x + Math.cos(a) * r, pc.z + Math.sin(a) * r);
      }
      // 主城附近再多一片森林，方便开局采集
      var pc2 = randSpot(20, c);
      for (var t2 = 0; t2 < M.treesPerCluster; t2++) {
        var a2 = Math.random() * Math.PI * 2, r2 = Math.random() * M.forestClusterRadius;
        self._addResource('forest', pc2.x + Math.cos(a2) * r2, pc2.z + Math.sin(a2) * r2);
      }
    });
    centers.forEach(function (c) {
      var pg = randSpot(28, c);
      self._addResource('grain', pg.x, pg.z);
    });

    // 全图额外资源：金矿/森林/粮田 均匀随机散布，数量随地图边长增加
    var mapEdge = this.mapSize * 2;                        // 地图边长（米）
    function scatter(count, minD, add) {
      for (var i = 0; i < count; i++) {
        var p = randSpot(minD, null);
        add(p.x, p.z);
      }
    }
    scatter(Math.round(mapEdge * M.extraGoldPerMapSize), 34, function (x, z) { self._addResource('gold', x, z); });
    scatter(Math.round(mapEdge * M.extraForestPerMapSize), 30, function (x, z) {
      for (var ft = 0; ft < M.treesPerCluster; ft++) {
        var fa = Math.random() * Math.PI * 2, fr = Math.random() * M.forestClusterRadius;
        self._addResource('forest', x + Math.cos(fa) * fr, z + Math.sin(fa) * fr);
      }
    });
    scatter(Math.round(mapEdge * M.extraGrainPerMapSize), 30, function (x, z) { self._addResource('grain', x, z); });

    // 全图野怪：数量随地图面积增长，远离出生点
    this._genMonsters();
  },
  // 生成野怪：按地图面积（边长²）计算数量，随机散布且远离出生点
  _genMonsters: function () {
    var M = GAME.MAPGEN, S = this.mapSize;
    var self = this;
    var count = Math.max(3, Math.round(M.monsterDensity * S * S / 600));
    var n = (this.room && this.room.players) ? this.room.players.length : 2;
    var spots = [];
    for (var i = 0; i < count; i++) {
      var x, z, ok = false;
      for (var k = 0; k < 80; k++) {
        x = (Math.random() * 2 - 1) * S * 0.82;
        z = (Math.random() * 2 - 1) * S * 0.82;
        if (Math.hypot(x, z) > S - 8) continue;
        // 远离出生点（开局不会被野怪堵门）
        var nearSpawn = false;
        for (var pi = 0; pi < n; pi++) {
          var sp = GAME.spawnAt(pi, pi + 1, S);
          if (Math.hypot(x - sp.x, z - sp.z) < M.monsterSafeRadius) { nearSpawn = true; break; }
        }
        if (nearSpawn) continue;
        ok = true;
        for (var j = 0; j < spots.length; j++) {
          if (Math.hypot(x - spots[j][0], z - spots[j][1]) < 10) { ok = false; break; }
        }
        if (ok) break;
      }
      if (!ok) continue;
      spots.push([x, z]);
      var type = GAME.MONSTER_TYPES[Math.floor(Math.random() * GAME.MONSTER_TYPES.length)];
      this._addMonster(type, x, z);
    }
  },
  _addMonster: function (type, x, z) {
    var def = GAME.MONSTERS[type];
    var m = {
      id: nextId('m'), kind: 'monster', type: type, owner: -1,   // owner=-1 表示中立敌对
      x: x, z: z, rotY: Math.random() * Math.PI * 2,
      hp: def.hp, maxHp: def.hp,
      state: 'idle', tx: x, tz: z, targetId: null,
      atkCd: 0,
      homeX: x, homeZ: z
    };
    this.addEntity(m);
    return m;
  },
  _addResource: function (type, x, z) {
    var def = GAME.RESOURCES[type];
    var r = {
      id: nextId('rs'), kind: 'resource', type: type,
      x: x, z: z, rotY: Math.random() * Math.PI * 2,
      amount: def.amount, maxAmount: def.amount
    };
    this.addEntity(r);
    this.resources.push(r);   // 维护资源列表：供就近寻找同类资源 / 建造碰撞检测使用
  },
  // 移除资源（采空后树/矿产消失），同时从 entities 和 resources 列表移除
  _removeResource: function (r) {
    this.removeEntity(r.id);
    var idx = this.resources.indexOf(r);
    if (idx >= 0) this.resources.splice(idx, 1);
  },
  // 找离 (x,z) 最近的同类资源（树→树 / 矿→矿 / 粮田→粮田），供农民自动换资源采集
  _findResourceNear: function (x, z, type, maxDist) {
    var best = null, bd = maxDist || 99999, self = this;
    this.resources.forEach(function (r) {
      if (r.type !== type || r.amount <= 0) return;
      var d = self.dist(x, z, r.x, r.z);
      if (d < bd) { bd = d; best = r; }
    });
    return best;
  },
  // 空闲农民自动分配采集：按 采矿:伐木≈2:1 的目标比例补齐，就近选对应资源（加随机扰动避免挤向同一资源）
  _autoAssignGather: function (u) {
    var self = this;
    // 统计本方当前正在采金/伐木的农民数
    var cGold = 0, cWood = 0;
    Object.keys(this.entities).forEach(function (id) {
      var e = self.entities[id];
      if (!e || e.kind !== 'unit' || e.type !== 'farmer' || e.owner !== u.owner) return;
      if (e.task && e.task.type === 'gather') {
        var r = self.entities[e.task.rid];
        if (r && r.type === 'gold') cGold++;
        else if (r && r.type === 'forest') cWood++;
      }
    });
    // 期望约 2/3 的农民采矿（采矿人数约为伐木的 2 倍），优先补缺口的资源类型
    var total = cGold + cWood;
    var wantGold = ((total + 1) * 2 / 3) > cGold;
    var prefType = wantGold ? 'gold' : 'forest';

    var best = null, bd = 1e9;
    this.resources.forEach(function (r) {
      if (r.amount <= 0) return;
      if (r.type !== prefType) return;
      var d = self.dist(u.x, u.z, r.x, r.z) + Math.random() * 30;
      if (d < bd) { bd = d; best = r; }
    });
    // 偏好类型已无可采资源时，回退到另一种类型
    if (!best) {
      this.resources.forEach(function (r) {
        if (r.amount <= 0) return;
        if (r.type === prefType || (r.type !== 'gold' && r.type !== 'forest')) return;
        var d = self.dist(u.x, u.z, r.x, r.z) + Math.random() * 30;
        if (d < bd) { bd = d; best = r; }
      });
    }
    if (!best) return;
    u.task = { type: 'gather', rid: best.id, rtype: best.type };
    u.state = 'toRes';
    u.idleT = 0;
    this.touch(u);
  },
  // 空闲农民自动参与建造：就近找本方处于建造中的建筑并派过去，确保建筑能被建完
  _autoAssignBuild: function (u) {
    var self = this, best = null, bd = 1e9;
    Object.keys(this.entities).forEach(function (id) {
      var b = self.entities[id];
      if (!b || b.kind !== 'building' || b.owner !== u.owner || b.state !== 'construct') return;
      var d = self.dist(u.x, u.z, b.x, b.z);
      if (d < bd) { bd = d; best = b; }
    });
    if (!best) return false;
    u.task = { type: 'build', bid: best.id };
    u.state = 'toBuild'; u.tx = best.x; u.tz = best.z;
    u.idleT = 0;
    this.touch(u);
    return true;
  },
  // 各玩家出生点（主城位置），供客户端避开在出生点附近放置装饰树
  spawnPoints: function () {
    var n = this.players.length;
    var pts = [];
    for (var i = 0; i < n; i++) pts.push(GAME.spawnAt(i, i + 1, this.mapSize));
    return pts;
  },

  /* ---------- 玩家/初始 ---------- */
  addPlayer: function (id, name, colorIdx) {
    var p = {
      id: id, name: name, colorIdx: colorIdx % GAME.COLORS.length,
      gold: GAME.PLAYER.startGold, food: GAME.PLAYER.startFood, wood: GAME.PLAYER.startWood,
      alive: true, ready: false, eliminated: false, kills: 0
    };
    this.players.push(p);
    var sp = GAME.spawnAt(this.players.length - 1, this.players.length, this.mapSize);
    var th = this._spawnTownhall(p, sp.x, sp.z);
    var tFoot = GAME.BUILDINGS.townhall.foot;
    // 初始兵营：主城旁找空位放置（先放兵营，后续单位出生会自动避开其碰撞）
    var bFoot = GAME.BUILDINGS.barracks.foot;
    var bp = this._findBuildSpotNear(sp.x, sp.z, tFoot + bFoot + 1.5, tFoot + bFoot + 6);
    this._spawnBarracks(p, bp.x, bp.z);
    // 初始农民：环状分布在主城边缘外，且避开建筑碰撞（含兵营）避免出生即卡死
    for (var i = 0; i < GAME.PLAYER.farmerStart; i++) {
      var s = this._findSpawnSpotNear(sp.x, sp.z, tFoot + 2, tFoot + 5);
      var fu = this._spawnUnit(p, 'farmer', s.x, s.z, Math.random() * Math.PI * 2);
      this._autoAssignGather(fu);   // 初始农民自动去挖矿/伐木
    }
    // 初始部队：1 英雄 + 3 士兵，环绕主城生成（自动避开建筑碰撞）
    this._spawnNearBuilding(th, 'hero');
    for (var si = 0; si < 3; si++) this._spawnNearBuilding(th, 'dunbing');
    return p;
  },

  _spawnTownhall: function (p, x, z) {
    var def = GAME.BUILDINGS.townhall;
    var b = {
      id: nextId('b'), kind: 'building', type: 'townhall', owner: p.id,
      x: x, z: z, rotY: Math.random() * Math.PI * 2,
      hp: def.hp, maxHp: def.hp, lv: 1,
      state: 'built', buildProgress: 100, upgradeT: -1,
      queue: [], curTrain: null
    };
    this.addEntity(b);
    return b;
  },

  _spawnUnit: function (p, type, x, z, rotY) {
    var def = this._unitDef(type);
    var u = {
      id: nextId('u'), kind: 'unit', type: type, owner: p.id,
      x: x, z: z, rotY: rotY || 0,
      hp: def.hp, maxHp: def.hp,
      state: 'idle', tx: x, tz: z, targetId: null,
      atkCd: 0,
      carry: 0, gatherT: 0, task: null, idleT: 0,
      leashX: x, leashZ: z
    };
    if (type === 'hero') {
      // 英雄法力值 + 技能（2 个默认 + 4 个随机搭配）+ 冷却表
      u.maxMp = def.maxMp || 100; u.mp = u.maxMp;
      u.skills = this._randomHeroSkills();
      u.skillCd = {};
      u.skills.forEach(function (k) { u.skillCd[k] = 0; });
    }
    this.addEntity(u);
    return u;
  },
  // 随机搭配英雄技能：回城/集结固定 + 从技能池随机挑 4 个
  _randomHeroSkills: function () {
    var def = GAME.UNITS.hero;
    var pool = (def.skillPool || []).slice();
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = pool[i]; pool[i] = pool[j]; pool[j] = t;
    }
    return (def.defaultSkills || []).concat(pool.slice(0, def.randSkillCount || 4));
  },
  // 在建筑碰撞半径外找空闲点生成单位（避免出生即卡死）
  _spawnNearBuilding: function (b, type) {
    var foot = GAME.BUILDINGS[b.type] ? GAME.BUILDINGS[b.type].foot : 4;
    var p = this.playerById(b.owner);
    var s = this._findSpawnSpotNear(b.x, b.z, foot + 2.5, foot + 5.5);
    var u = this._spawnUnit(p, type, s.x, s.z, Math.random() * Math.PI * 2);
    // 主城产出的农民：自动派去挖矿/伐木
    if (type === 'farmer') this._autoAssignGather(u);
    return u;
  },
  // 在 (x,z) 附近 minD~maxD 距离环内找非碰撞点（供单位出生使用）
  _findSpawnSpotNear: function (x, z, minD, maxD) {
    var self = this;
    for (var i = 0; i < 40; i++) {
      var a = Math.random() * Math.PI * 2;
      var d = minD + Math.random() * (maxD - minD);
      var nx = x + Math.cos(a) * d;
      var nz = z + Math.sin(a) * d;
      if (!this._blocked(nx, nz)) return { x: nx, z: nz };
    }
    return { x: x + minD + 1, z: z + minD + 1 };
  },
  // 在 (x,z) 附近找可放置建筑的空位（避开建筑与资源）
  _findBuildSpotNear: function (x, z, minD, maxD) {
    var self = this;
    for (var i = 0; i < 60; i++) {
      var a = Math.random() * Math.PI * 2;
      var d = minD + Math.random() * (maxD - minD);
      var nx = x + Math.cos(a) * d;
      var nz = z + Math.sin(a) * d;
      if (this._blocked(nx, nz)) continue;
      var hitR = this.resources.some(function (r) { return self.dist(nx, nz, r.x, r.z) < 3; });
      if (hitR) continue;
      return { x: nx, z: nz };
    }
    return { x: x + minD + 2, z: z + minD + 2 };
  },
  // 初始兵营（已建好状态）
  _spawnBarracks: function (p, x, z) {
    var def = GAME.BUILDINGS.barracks;
    var b = {
      id: nextId('b'), kind: 'building', type: 'barracks', owner: p.id,
      x: x, z: z, rotY: Math.random() * Math.PI * 2,
      hp: def.hp, maxHp: def.hp, lv: 1,
      state: 'built', buildProgress: 100, upgradeT: -1,
      queue: [], curTrain: null, rally: 'base'
    };
    this.addEntity(b);
    return b;
  },

  /* ---------- 碰撞 ---------- */
  _blocked: function (x, z, mover) {
    var ids = Object.keys(this.entities);
    for (var i = 0; i < ids.length; i++) {
      var e = this.entities[ids[i]];
      if (e.kind !== 'building') continue;
      // 主城对农民不构成障碍：农民可自由穿越主城
      if (e.type === 'townhall' && mover && mover.type === 'farmer') continue;
      var def = GAME.BUILDINGS[e.type];
      if (!def) { var r = 2; if (this.dist(x, z, e.x, e.z) < r + 0.4) return true; continue; }
      if (def.rect) {
        // 矩形碰撞（城墙/城门）：旋转到建筑局部坐标后做 AABB 检测
        var hw = def.hitW / 2, hd = def.hitD / 2;
        var dx = x - e.x, dz = z - e.z;
        var c = Math.cos(-e.rotY), s = Math.sin(-e.rotY);
        var lx = dx * c - dz * s, lz = dx * s + dz * c;
        if (Math.abs(lx) < hw + 0.15 && Math.abs(lz) < hd + 0.15) return true;
      } else {
        var r = def.hitR || def.foot;
        if (this.dist(x, z, e.x, e.z) < r + 0.15) return true;
      }
    }
    var M = this.mapSize;
    if (x < -M || x > M || z < -M || z > M) return true;
    return false;
  },
  // 建造/修理停止距离：需略大于碰撞范围（圆形 hitR+0.15；矩形取外接半径）使农民能贴到建筑旁
  _bStopDist: function (b) {
    var def = GAME.BUILDINGS[b.type];
    if (!def) return 2.6;
    if (def.rect) return Math.max(def.hitW, def.hitD) / 2 + 0.2;
    return (def.hitR || def.foot) + 0.2;
  },
  _tryMove: function (u, nx, nz) {
    if (!this._blocked(nx, nz, u)) { u.x = nx; u.z = nz; return true; }
    if (!this._blocked(nx, u.z, u)) { u.x = nx; return true; }
    if (!this._blocked(u.x, nz, u)) { u.z = nz; return true; }
    return false;
  },
  _moveToward: function (u, tx, tz, speed, dt, stopDist) {
    stopDist = stopDist || 0.4;
    var dx = tx - u.x, dz = tz - u.z, d = Math.hypot(dx, dz);
    if (d <= stopDist) { this._clearPf(u); u.state = 'idle'; return true; }
    var step = speed * dt;
    if (step >= d) {
      u.x = tx; u.z = tz;
      u.rotY = Math.atan2(dx, dz);
      this._clearPf(u);
      u.state = 'idle';
      return true;
    }
    var nx = u.x + dx / d * step, nz = u.z + dz / d * step;
    u.rotY = Math.atan2(dx, dz);
    if (this._tryMove(u, nx, nz)) return false;

    // 直线被挡（撞到建筑等）→ 用网格寻路绕行，避免原地滑蹭/卡死
    if (!u.pfPath || u.pfGoalX !== tx || u.pfGoalZ !== tz) {
      // 目标变化立即重算；相同目标被反复卡住时按 0.5s 冷却重算，避免对移动中的追击目标频繁寻路
      if (u.pfGoalX !== tx || u.pfGoalZ !== tz || u.pfCd <= 0) {
        this._pfRoute(u, tx, tz);
        u.pfCd = 10;
      }
    }
    if (u.pfPath && u.pfIdx < u.pfPath.length) {
      var wp = u.pfPath[u.pfIdx], tries = 0;
      // 跳过被新建筑挡住/已不可达的路径点
      while (wp && this._blocked(wp.x, wp.z, u)) { u.pfIdx++; wp = u.pfPath[u.pfIdx]; if (++tries > 4) break; }
      if (wp) {
        var wdx = wp.x - u.x, wdz = wp.z - u.z, wd = Math.hypot(wdx, wdz);
        if (wd > 0.05) {
          var wstep = Math.min(step, wd);
          u.rotY = Math.atan2(wdx, wdz);
          if (this._tryMove(u, u.x + wdx / wd * wstep, u.z + wdz / wd * wstep)) {
            if (wd <= step * 1.5) u.pfIdx++;
            return false;
          }
        }
        // 路径点本身被挡 → 路径失效，重算
        this._clearPf(u);
        this._pfRoute(u, tx, tz);
        return false;
      }
      this._clearPf(u);
    }

    // 兜底：无有效路径时保留原滑动绕行逻辑
    var px = -dz / d, pz = dx / d;
    if (this._tryMove(u, u.x + px * step, u.z + pz * step)) return false;
    if (this._tryMove(u, u.x - px * step, u.z - pz * step)) return false;
    // 两侧均被挡：尝试斜向前进一格，贴障碍滑过拐角
    if (this._tryMove(u, u.x + dx / d * step * 0.5 + px * step, u.z + dz / d * step * 0.5 + pz * step)) return false;
    if (this._tryMove(u, u.x + dx / d * step * 0.5 - px * step, u.z + dz / d * step * 0.5 - pz * step)) return false;
    // 实在走不动：保持原地但继续尝试（不把“到达”误报给调用方）
    return false;
  },

  /* ---------- 网格寻路（绕开建筑，防卡死/原地滑蹭） ---------- */
  // 寻路网格边长（米）；越小路径越细但越费计算
  _pfCell: 2.5,
  _pfGrid: null,      // 缓存网格
  _pfBudget: 16,      // 每 tick 寻路次数预算
  // 清空单位寻路状态
  _clearPf: function (u) {
    u.pfPath = null;
    u.pfIdx = 0;
    u.pfGoalX = null; u.pfGoalZ = null;
    u.pfCd = 0;
  },
  // 为当前被卡单位计算到目标点的绕行路径（失败则保持无路径，退回滑动）
  _pfRoute: function (u, tx, tz) {
    if (this._pfBudget <= 0) return;   // 本 tick 寻路预算耗尽 → 退回滑动绕行，下 tick 再寻路
    this._pfBudget--;
    this._clearPf(u);
    var path = this._pfFind(u.x, u.z, tx, tz);
    if (path && path.length) {
      u.pfPath = this._pfSmooth(u, path);
      u.pfIdx = 0;
      u.pfGoalX = tx; u.pfGoalZ = tz;
    }
  },
  // 构建建筑占据网格（懒构建 + 缓存；建筑增删时由 addEntity/removeEntity 置空）
  _buildGrid: function () {
    var cell = this._pfCell, M = this.mapSize;
    var w = Math.ceil((M * 2) / cell) + 2, h = w;
    var ox = -M - cell, oz = -M - cell;   // 外扩一格，地图边缘天然成为障碍
    var blocked = new Uint8Array(w * h);
    var self = this;
    var pad = 0.7;   // 碰撞半径膨胀，防止贴墙卡死
    Object.keys(this.entities).forEach(function (id) {
      var e = self.entities[id];
      if (!e || e.kind !== 'building') return;
      var def = GAME.BUILDINGS[e.type];
      if (!def) return;
      var r = def.rect ? Math.max(def.hitW, def.hitD) / 2 + pad
                       : (def.hitR !== undefined ? def.hitR : def.foot) + pad;
      var cx = Math.floor((e.x - ox) / cell), cz = Math.floor((e.z - oz) / cell);
      var rad = Math.ceil(r / cell);
      for (var gx = cx - rad; gx <= cx + rad; gx++) {
        for (var gz = cz - rad; gz <= cz + rad; gz++) {
          if (gx < 0 || gx >= w || gz < 0 || gz >= h) continue;
          var wx = ox + (gx + 0.5) * cell, wz = oz + (gz + 0.5) * cell;
          if (self._blocked(wx, wz)) blocked[gz * w + gx] = 1;   // 与真实碰撞口径一致
        }
      }
    });
    this._pfGrid = { w: w, h: h, ox: ox, oz: oz, cell: cell, blocked: blocked };
  },
  // 目标格子被建筑占据时，找最近的可行格子
  _pfNearestFree: function (gx, gz, g) {
    var w = g.w, h = g.h, best = null, bd = 1e9;
    for (var r = 1; r <= 8 && !best; r++) {
      for (var dx = -r; dx <= r && !best; dx++) {
        for (var dz = -r; dz <= r; dz++) {
          if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
          var x = gx + dx, z = gz + dz;
          if (x < 0 || x >= w || z < 0 || z >= h || g.blocked[z * w + x]) continue;
          var d = dx * dx + dz * dz;
          if (d < bd) { bd = d; best = { x: x, z: z }; }
        }
      }
    }
    return best;
  },
  // A* 寻路：返回世界坐标路径点数组（不含起点），失败返回 null
  _pfFind: function (ux, uz, tx, tz) {
    if (!this._pfGrid) this._buildGrid();
    var g = this._pfGrid, w = g.w, h = g.h, cell = g.cell, blocked = g.blocked;
    var sx = Math.floor((ux - g.ox) / cell), sz = Math.floor((uz - g.oz) / cell);
    var gx = Math.floor((tx - g.ox) / cell), gz = Math.floor((tz - g.oz) / cell);
    sx = Math.max(0, Math.min(w - 1, sx)); sz = Math.max(0, Math.min(h - 1, sz));
    gx = Math.max(0, Math.min(w - 1, gx)); gz = Math.max(0, Math.min(h - 1, gz));
    var start = sz * w + sx, goal = gz * w + gx;
    if (blocked[start]) return null;
    if (blocked[goal]) {
      var near = this._pfNearestFree(gx, gz, g);
      if (!near) return null;
      goal = near.z * w + near.x;
    }
    if (start === goal) return [];
    var size = w * h, INF = 1e9;
    // 复用暂存缓冲，避免每次 A* 重复分配大数组造成 GC 压力（网格尺寸随地图固定）
    if (!this._pfBuf || this._pfBufSize !== size) {
      this._pfBuf = { gScore: new Float64Array(size), parent: new Int32Array(size), closed: new Uint8Array(size) };
      this._pfBufSize = size;
    }
    var gScore = this._pfBuf.gScore, parent = this._pfBuf.parent, closed = this._pfBuf.closed;
    gScore.fill(INF); parent.fill(-1); closed.fill(0);
    // 二叉最小堆
    var heap = [];
    var push = function (v) {
      heap.push(v);
      var i = heap.length - 1;
      while (i > 0) {
        var p = (i - 1) >> 1;
        if (heap[p].f <= v.f) break;
        heap[i] = heap[p]; i = p;
      }
      heap[i] = v;
    };
    var pop = function () {
      if (!heap.length) return null;
      var top = heap[0], last = heap.pop();
      if (heap.length) {
        var i = 0, n = heap.length;
        for (;;) {
          var l = i * 2 + 1, r = l + 1, m = i;
          if (l < n && heap[l].f < heap[m].f) m = l;
          if (r < n && heap[r].f < heap[m].f) m = r;
          if (m === i) break;
          heap[i] = heap[m]; i = m;
        }
        heap[i] = last;
      }
      return top;
    };
    gScore[start] = 0;
    push({ i: start, f: Math.abs(sx - gx) + Math.abs(sz - gz) });
    var dirs = [[1,0],[0,1],[-1,0],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
    var costs = [1,1,1,1,1.4142,1.4142,1.4142,1.4142];
    var exp = 0, maxExp = 9000;
    while (heap.length && exp < maxExp) {
      var cur = pop();
      if (!cur) break;
      exp++;
      var ci = cur.i, cg = gScore[ci];
      if (closed[ci]) continue;   // 丢弃堆中残留的过期条目
      closed[ci] = 1;
      if (ci === goal) {
        var path = [], n = ci;
        while (n !== start && n !== -1) { path.push(n); n = parent[n]; }
        path.reverse();
        return path.map(function (idx) {
          var x = idx % w, z = (idx / w) | 0;
          return { x: g.ox + (x + 0.5) * cell, z: g.oz + (z + 0.5) * cell };
        });
      }
      var cx = ci % w, cz = (ci / w) | 0;
      for (var d = 0; d < 8; d++) {
        var nx = cx + dirs[d][0], nz = cz + dirs[d][1];
        if (nx < 0 || nx >= w || nz < 0 || nz >= h) continue;
        var ni = nz * w + nx;
        if (blocked[ni]) continue;
        var ng = cg + costs[d];
        if (ng < gScore[ni]) {
          gScore[ni] = ng; parent[ni] = ci;
          push({ i: ni, f: ng + Math.abs(nx - gx) + Math.abs(nz - gz) });
        }
      }
    }
    return null;
  },
  // 拉绳平滑：沿路径尽量直线穿过可通行区，减少折线
  _pfSmooth: function (u, path) {
    var pts = [{ x: u.x, z: u.z }].concat(path);
    var out = [], i = 0;
    while (i < pts.length - 1) {
      var j = pts.length - 1;
      while (j > i && !this._pfClearLine(pts[i].x, pts[i].z, pts[j].x, pts[j].z, u)) j--;
      // 相邻点直线也不通（贴墙角/被新建筑卡住）时强制前进，否则 i=j 永不推进 → 死循环卡死服务器
      if (j === i) j = i + 1;
      out.push(pts[j]);
      i = j;
    }
    return out;
  },
  _pfClearLine: function (x0, z0, x1, z1, u) {
    var d = Math.hypot(x1 - x0, z1 - z0);
    var steps = Math.max(1, Math.ceil(d / 0.8));
    for (var i = 1; i < steps; i++) {
      var t = i / steps;
      if (this._blocked(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, u)) return false;
    }
    return true;
  },

  /* ---------- 指令处理 ---------- */
  handleCommand: function (pid, cmd) {
    var p = this.playerById(pid);
    if (!p || !p.alive) return;
    var self = this;
    var type = cmd.type;

    function ownUnits() {
      return (cmd.unitIds || []).map(function (id) { return self.entities[id]; })
        .filter(function (u) { return u && u.kind === 'unit' && u.owner === pid; });
    }

    switch (type) {
      case 'move': {
        var us = ownUnits();
        us.forEach(function (u) { u.tx = cmd.x; u.tz = cmd.z; u.task = null; u.state = 'move'; u.aimX = u.aimZ = u.aimId = null; self._clearPf(u); self.touch(u); });
        break;
      }
      case 'attackMove': {
        ownUnits().forEach(function (u) {
          u.tx = cmd.x; u.tz = cmd.z; u.task = null; u.state = 'attackMove'; u.aimX = u.aimZ = u.aimId = null; self._clearPf(u); self.touch(u);
        });
        break;
      }
      case 'attack': {
        var t = this.entities[cmd.targetId];
        if (!t || !this.isEnemy(pid, t.owner)) break;
        ownUnits().forEach(function (u) {
          u.targetId = cmd.targetId; u.task = null; u.state = 'attack';
          u.aimId = cmd.targetId;     // 主攻击目标：沿途临时转火野怪/敌人时不改变主目标点
          u.aimX = t.x; u.aimZ = t.z; // 记录攻击目标点：清完沿途敌人后继续进发
          self._clearPf(u);
          self.touch(u);
        });
        break;
      }
      case 'skill': {
        this._cmdSkill(p, cmd);
        break;
      }
      case 'gather': {
        var r = this.entities[cmd.resourceId];
        if (!r || r.kind !== 'resource' || r.amount <= 0) break;
        var farmers = ownUnits().filter(function (u) { return u.type === 'farmer'; });
        farmers.forEach(function (u) { u.task = { type: 'gather', rid: cmd.resourceId }; u.state = 'toRes'; u.tx = r.x; u.tz = r.z; self._clearPf(u); self.touch(u); });
        break;
      }
      case 'build': {
        this._cmdBuild(p, cmd);
        break;
      }
      case 'train': {
        this._cmdTrain(p, cmd);
        break;
      }
      case 'trainFarmer': {
        this._cmdTrainFarmer(p, cmd);
        break;
      }
      case 'setRally': {
        var rb = this.entities[cmd.buildingId];
        if (!rb || rb.kind !== 'building' || rb.owner !== pid || rb.type !== 'barracks') break;
        rb.rally = cmd.target === 'hero' ? 'hero' : 'base';
        this.touch(rb);
        break;
      }
      case 'upgrade': {
        this._cmdUpgrade(p, cmd);
        break;
      }
      case 'repair': {
        var b = this.entities[cmd.buildingId];
        if (!b || b.kind !== 'building' || b.owner !== pid) break;
        if (b.hp >= b.maxHp) break;
        ownUnits().forEach(function (u) {
          if (u.type !== 'farmer') return;
          u.task = { type: 'repair', bid: cmd.buildingId };
          u.state = 'toRepair'; u.tx = b.x; u.tz = b.z;
          self.touch(u);
        });
        break;
      }
      case 'demolish': {
        var db = this.entities[cmd.buildingId];
        if (!db || db.kind !== 'building' || db.owner !== pid) break;
        if (db.type === 'townhall') break;   // 主城不可拆除
        var dp = this.playerById(pid);
        if (dp) {
          var dcost = GAME.BUILDINGS[db.type].costs || {};
          dp.gold += Math.floor((dcost.gold || 0) * 0.5);
          dp.wood += Math.floor((dcost.wood || 0) * 0.5);
        }
        this.removeEntity(db.id);
        // 清空指向该建筑的建造/修理任务，避免农民走向已拆除的建筑
        Object.keys(this.entities).forEach(function (id) {
          var e = self.entities[id];
          if (e && e.kind === 'unit' && e.task && e.task.bid === db.id) {
            e.task = null; e.targetId = null; e.state = 'idle'; self.touch(e);
          }
        });
        this.emit({ type: 'system', text: '🧱 ' + (dp ? dp.name : '') + ' 拆除了「' + GAME.BUILDINGS[db.type].name + '」', to: db.owner });
        break;
      }
      case 'stop': {
        ownUnits().forEach(function (u) { u.task = null; u.targetId = null; u.state = 'idle'; self.touch(u); });
        break;
      }
      default: break;
    }
  },

  _canAfford: function (p, cost) {
    return p.gold >= cost.gold && p.food >= (cost.food || 0) && p.wood >= (cost.wood || 0);
  },
  // 返回缺失的资源名（'金币'/'粮草'/'木材'）；资源足够返回 null
  _missingRes: function (p, cost) {
    if (p.gold < (cost.gold || 0)) return '金币';
    if (p.food < (cost.food || 0)) return '粮草';
    if (p.wood < (cost.wood || 0)) return '木材';
    return null;
  },
  _pay: function (p, cost) {
    p.gold -= cost.gold || 0; p.food -= cost.food || 0; p.wood -= cost.wood || 0;
  },

  _cmdBuild: function (p, cmd) {
    var key = cmd.key;
    var def = GAME.BUILDINGS[key];
    if (!def || def.buildTime === undefined || def.buildTime <= 0) return;
    var x = cmd.x, z = cmd.z;
    if (Math.hypot(x, z) > this.mapSize - 4) return;
    // 撞到其他建筑（按可视占地 hitR / 矩形 hitW,hitD 判定）
    var self = this;
    var nd = GAME.BUILDINGS[key];
    var nr = nd.hitR !== undefined ? nd.hitR : nd.foot;
    var hit = Object.keys(this.entities).some(function (id) {
      var e = self.entities[id];
      if (e.kind !== 'building') return false;
      var ed = GAME.BUILDINGS[e.type];
      if (!ed) return false;
      var er = ed.hitR !== undefined ? ed.hitR : ed.foot;
      return self.dist(x, z, e.x, e.z) < er + nr;
    });
    if (hit) return;
    // 撞到资源
    var hitRes = this.resources.some(function (r) { return self.dist(x, z, r.x, r.z) < nr + 1.2; });
    if (hitRes) return;
    if (!this._canAfford(p, def.costs)) return;
    this._pay(p, def.costs);

    var b = {
      id: nextId('b'), kind: 'building', type: key, owner: p.id,
      x: x, z: z, rotY: Math.random() * Math.PI * 2,
      hp: def.hp * 0.1, maxHp: def.hp, lv: 1,
      state: 'construct', buildProgress: 0, upgradeT: -1,
      queue: [], curTrain: null, rally: key === 'barracks' ? 'base' : undefined
    };
    this.addEntity(b);
    this.emit({ type: 'system', text: '🏗️ ' + p.name + ' 开始建造「' + def.name + '」', to: p.id });
    // 只分配玩家选中的农民去建造（若未指定则分配最近的1个农民，必要时从中途任务中拽过来）
    this._assignBuilders(b, cmd.unitIds);
  },

  _assignBuilders: function (b, unitIds) {
    var p = this.playerById(b.owner);
    if (!p || !p.alive) return;
    var self = this;
    var farmers = [];
    if (unitIds && unitIds.length) {
      // 只分配明确选中的农民
      unitIds.forEach(function (id) {
        var u = self.entities[id];
        if (u && u.kind === 'unit' && u.owner === b.owner && u.type === 'farmer') farmers.push(u);
      });
    } else {
      // 未选中农民：找最近的1个农民（优先拽正在采集/空闲的，避免把正在建别的建筑的农民拽走）
      Object.keys(this.entities).forEach(function (id) {
        var u = self.entities[id];
        if (u && u.kind === 'unit' && u.owner === b.owner && u.type === 'farmer') farmers.push(u);
      });
      farmers.sort(function (a, c) {
        var ap = (a.task && a.task.type === 'build') ? 100000 : 0;
        var cp = (c.task && c.task.type === 'build') ? 100000 : 0;
        return (self.dist(a.x, a.z, b.x, b.z) + ap) - (self.dist(c.x, c.z, b.x, b.z) + cp);
      });
      farmers = farmers.slice(0, 1);
    }
    farmers.forEach(function (u) {
      u.task = { type: 'build', bid: b.id };
      u.state = 'toBuild'; u.tx = b.x; u.tz = b.z;
      self.touch(u);
    });
  },

  _cmdTrain: function (p, cmd) {
    var b = this.entities[cmd.buildingId];
    if (!b || b.kind !== 'building' || b.owner !== p.id) return;
    var type = cmd.typeKey;
    var t = GAME.TRAIN[type];
    if (!t || b.type !== t.from) return;
    if (b.lv < t.reqLv) { this.emit({ type: 'system', text: '⚠️ 需要兵营 Lv.' + t.reqLv, to: p.id }); return; }
    if (b.state === 'construct' || b.state === 'upgrading') return;
    if (this._armyCommitted(p) + 1 > this._armyCap(p)) { this.emit({ type: 'system', text: '⚠️ 兵力已达上限', to: p.id }); return; }
    var miss = this._missingRes(p, t.cost);
    if (miss) {
      this.emit({ type: 'system', text: miss === '粮草' ? '⚠️ 粮草不足，请新建粮田(🌾)或采集麦田' : '⚠️ ' + miss + '不足', to: p.id });
      return;
    }
    this._pay(p, t.cost);
    b.queue.push({ type: type, remaining: t.time, total: t.time });
    this.touch(b);
  },

  _cmdTrainFarmer: function (p, cmd) {
    var b = this.entities[cmd.buildingId];
    if (!b || b.kind !== 'building' || b.owner !== p.id || b.type !== 'townhall') return;
    if (b.state !== 'built') return;
    if (this._farmerCommitted(p) + 1 > this._farmerCap(p)) { this.emit({ type: 'system', text: '⚠️ 农民已达上限', to: p.id }); return; }
    var cost = GAME.FARMER.trainCost;
    var miss = this._missingRes(p, cost);
    if (miss) {
      this.emit({ type: 'system', text: miss === '粮草' ? '⚠️ 粮草不足，请新建粮田(🌾)或采集麦田' : '⚠️ ' + miss + '不足', to: p.id });
      return;
    }
    this._pay(p, cost);
    b.queue.push({ type: 'farmer', remaining: GAME.FARMER.trainTime, total: GAME.FARMER.trainTime });
    this.touch(b);
  },

  _cmdUpgrade: function (p, cmd) {
    var b = this.entities[cmd.buildingId];
    if (!b || b.kind !== 'building' || b.owner !== p.id) return;
    var def = GAME.BUILDINGS[b.type];
    if (!def.canUpgrade || b.state === 'construct' || b.state === 'upgrading') return;
    if (b.lv >= def.maxLv) { this.emit({ type: 'system', text: '⚠️ 已满级', to: p.id }); return; }
    var cost = this._upgradeCost(b);
    if (!this._canAfford(p, cost)) return;
    this._pay(p, cost);
    b.state = 'upgrading';
    b.upgradeT = this._upgradeTime(b);
    this.touch(b);
  },
  _upgradeCost: function (b) {
    var lv = b.lv;
    if (b.type === 'townhall') return { gold: 350 * lv, wood: 120 * lv, food: 0 };
    if (b.type === 'tower') return { gold: 150 * lv, wood: 60 * lv, food: 0 };
    if (b.type === 'farmfield') return { gold: 130 * lv, wood: 50 * lv, food: 0 };
    return { gold: 200 * lv, wood: 80 * lv, food: 0 };
  },
  _upgradeTime: function (b) {
    if (b.type === 'townhall') return 18;
    if (b.type === 'tower') return 8;
    return 6;
  },

  /* ---------- 英雄技能 ---------- */
  // 直接施法：点击技能即以英雄自身为中心施放（无需选择目标）
  _cmdSkill: function (p, cmd) {
    var caster = this.entities[cmd.unitIds && cmd.unitIds[0]];
    if (!caster || caster.kind !== 'unit' || caster.type !== 'hero' || caster.owner !== p.id) return;
    var key = cmd.skillKey;
    if (!caster.skills || caster.skills.indexOf(key) < 0) return;    // 仅能使用已分配技能
    var skill = GAME.SKILLS[key];
    if (!skill) return;
    if (caster.skillCd[key] > 0) return;                             // 冷却中
    if (caster.mp < (skill.mpCost || 0)) return;                     // 法力不足
    caster.mp -= skill.mpCost || 0;
    caster.skillCd[key] = skill.cd || 1;
    this.touch(caster);
    var x = caster.x, z = caster.z;
    // 技能效果分派
    if (key === 'recall') {
      this._skillRecall(caster);
    } else if (key === 'rally') {
      this._skillRally(caster);
    } else {
      if (skill.dmg) this._skillAreaDamage(caster, x, z, skill.radius, skill.dmg);
      if (skill.heal) this._skillAreaHeal(caster, x, z, skill.radius, skill.heal);
      if (skill.atkBuff) { caster.atkBuff = (caster.atkBuff || 0) + skill.atkBuff; caster.atkBuffT = skill.dur; }
      if (skill.shield) { caster.shield = (caster.shield || 0) + skill.shield; caster.shieldT = skill.dur; }
      if (skill.speed) { caster.speedMul = skill.speed; caster.speedT = skill.dur; }
      this.touch(caster);
    }
    this.emit({ type: 'skill', heroId: caster.id, skill: key, x: r2(x), z: r2(z) });
  },
  // 回城：传送回本方主城旁
  _skillRecall: function (caster) {
    var th = null, self = this;
    Object.keys(this.entities).forEach(function (id) {
      var e = self.entities[id];
      if (e && e.kind === 'building' && e.type === 'townhall' && e.owner === caster.owner) th = e;
    });
    if (!th) { this.emit({ type: 'system', text: '⚠️ 本方主城已不存在，无法回城', to: caster.owner }); return; }
    var foot = GAME.BUILDINGS.townhall.foot;
    var s = this._findSpawnSpotNear(th.x, th.z, foot + 2.5, foot + 5);
    caster.x = s.x; caster.z = s.z;
    caster.tx = s.x; caster.tz = s.z;
    caster.state = 'idle'; caster.targetId = null; caster.task = null;
    this.touch(caster);
    this.emit({ type: 'system', text: '🏠 ' + this.playerById(caster.owner).name + ' 的英雄已回城！', to: caster.owner });
  },
  // 集结：召集本方所有战斗单位移动向英雄
  _skillRally: function (caster) {
    var n = 0, self = this;
    Object.keys(this.entities).forEach(function (id) {
      var e = self.entities[id];
      if (!e || e.kind !== 'unit' || e.owner !== caster.owner || e.id === caster.id || e.type === 'farmer') return;
      e.task = null; e.state = 'move'; e.tx = caster.x; e.tz = caster.z;
      self.touch(e); n++;
    });
    this.emit({ type: 'system', text: '🚩 集结号令：' + n + ' 名友军赶来集结！', to: caster.owner });
  },
  // 范围伤害：对区域内敌方单位/已建成建筑造成伤害
  _skillAreaDamage: function (caster, x, z, radius, dmg) {
    var self = this;
    Object.keys(this.entities).forEach(function (id) {
      var e = self.entities[id];
      if (!e || e.owner === caster.owner || e.owner === undefined || e.kind === 'resource') return;
      if (e.kind === 'building' && e.state === 'construct') return;
      if (self.dist(x, z, e.x, e.z) <= radius) self._applyDamage(caster, e, dmg, 0, 0.4);
    });
  },
  // 范围治疗：治疗自身与区域内友方单位
  _skillAreaHeal: function (caster, x, z, radius, amount) {
    var self = this;
    Object.keys(this.entities).forEach(function (id) {
      var e = self.entities[id];
      if (!e || e.owner !== caster.owner) return;
      if (e.kind !== 'unit' && e.kind !== 'building') return;
      if (e.hp >= e.maxHp) return;
      if (self.dist(x, z, e.x, e.z) <= radius) {
        e.hp = Math.min(e.maxHp, e.hp + amount);
        self.emit({ type: 'dmg', id: e.id, amount: amount });
        self.touch(e);
      }
    });
  },

  /* ---------- 统计 ---------- */
  _farmerCount: function (p) {
    var self = this, n = 0;
    Object.keys(this.entities).forEach(function (id) {
      var u = self.entities[id];
      if (u && u.kind === 'unit' && u.owner === p.id && u.type === 'farmer') n++;
    });
    return n;
  },
  _armyCount: function (p) {
    var self = this, n = 0;
    Object.keys(this.entities).forEach(function (id) {
      var u = self.entities[id];
      if (u && u.kind === 'unit' && u.owner === p.id && u.type !== 'farmer') n++;
    });
    return n;
  },
  // 已投入农民 = 已生成的农民 + 主城训练队列中的农民（上限按"投入数"精确校验，防止队列绕过上限）
  _farmerCommitted: function (p) {
    var self = this, n = 0;
    Object.keys(this.entities).forEach(function (id) {
      var e = self.entities[id];
      if (!e) return;
      if (e.kind === 'unit' && e.owner === p.id && e.type === 'farmer') n++;
      else if (e.kind === 'building' && e.owner === p.id && e.type === 'townhall' && e.queue) {
        e.queue.forEach(function (q) { if (q.type === 'farmer') n++; });
      }
    });
    return n;
  },
  // 已投入兵力 = 已生成的战斗单位 + 兵营训练队列中的战斗单位
  _armyCommitted: function (p) {
    var self = this, n = 0;
    Object.keys(this.entities).forEach(function (id) {
      var e = self.entities[id];
      if (!e) return;
      if (e.kind === 'unit' && e.owner === p.id && e.type !== 'farmer') n++;
      else if (e.kind === 'building' && e.owner === p.id && e.type === 'barracks' && e.queue) {
        e.queue.forEach(function (q) { if (q.type !== 'farmer') n++; });
      }
    });
    return n;
  },
  _farmerCap: function (p) {
    var th = 0, cot = 0, self = this;
    Object.keys(this.entities).forEach(function (id) {
      var b = self.entities[id];
      if (b && b.kind === 'building' && b.owner === p.id && b.state !== 'construct') {
        if (b.type === 'townhall') th++;
        if (b.type === 'cottage') cot++;
      }
    });
    return th * GAME.FARMER.capPerTownhall + cot * GAME.FARMER.capPerCottage;
  },
  _armyCap: function (p) {
    var th = 0, tent = 0, self = this;
    Object.keys(this.entities).forEach(function (id) {
      var b = self.entities[id];
      if (b && b.kind === 'building' && b.owner === p.id && b.state !== 'construct') {
        if (b.type === 'townhall') th++;
        if (b.type === 'tent') tent++;
      }
    });
    return th * GAME.ARMY.capPerTownhall + tent * GAME.ARMY.capPerTent;
  },

  /* ---------- 主循环 ---------- */
  update: function (dt) {
    this.tick++;
    this._pfBudget = 16;   // 每 tick 寻路预算：防大量单位同时卡死时一次性 A* 造成掉帧
    var self = this;
    var ids = Object.keys(this.entities);

    // 建筑：生产/升级/训练/防御塔（仅建筑实体）
    ids.forEach(function (id) {
      var e = self.entities[id];
      if (e && e.kind === 'building') self._updateBuilding(e, dt);
    });
    // 单位
    ids.forEach(function (id) {
      var u = self.entities[id];
      if (u && u.kind === 'unit') self._updateUnit(u, dt);
    });
    // 野怪
    ids.forEach(function (id) {
      var m = self.entities[id];
      if (m && m.kind === 'monster') self._updateMonster(m, dt);
    });
    // 单位防重叠：聚集/待命时互相推开，避免完全重叠
    this._separateUnits();
    var pids = Object.keys(this.projectiles);
    pids.forEach(function (id) { self._updateProjectile(self.projectiles[id], dt); });
    // 胜负
    this._checkWin();
  },

  // 单位相互分离：对过近的同阵营单位沿连线推开（保持阵型不重叠）
  _separateUnits: function () {
    var self = this;
    var ids = Object.keys(this.entities);
    var units = [];
    for (var i = 0; i < ids.length; i++) {
      var u = this.entities[ids[i]];
      if (u && u.kind === 'unit' && u.hp > 0) units.push(u);
    }
    var MIN = 0.55;      // 最小间距（米），略大于单位体型
    for (var a = 0; a < units.length; a++) {
      var ua = units[a];
      for (var b = a + 1; b < units.length; b++) {
        var ub = units[b];
        // 不同阵营单位也可推开（战斗时保持身位），但建筑不参与
        var dx = ub.x - ua.x, dz = ub.z - ua.z;
        var d2 = dx * dx + dz * dz;
        if (d2 >= MIN * MIN || d2 < 1e-9) continue;
        var d = Math.sqrt(d2);
        var push = (MIN - d) * 0.5;
        var nx = dx / d * push, nz = dz / d * push;
        // 逐分量尝试移动，避免被建筑挡住时完全卡死
        var uaMoved = this._tryMove(ua, ua.x - nx, ua.z - nz);
        var ubMoved = this._tryMove(ub, ub.x + nx, ub.z + nz);
        if (uaMoved || ubMoved) { this.touch(ua); this.touch(ub); }
      }
    }
  },

  /* ---------- 建筑更新 ---------- */
  _updateBuilding: function (b, dt) {
    if (b.state === 'construct') {
      if (b.buildProgress >= 100) {
        b.state = 'built'; b.hp = b.maxHp;
        this.emit({ type: 'system', text: '✅ ' + this.playerById(b.owner).name + ' 建成了「' + GAME.BUILDINGS[b.type].name + '」', to: b.owner });
      } else {
        b.hp = Math.max(b.hp, b.maxHp * (b.buildProgress / 100));
      }
      this.touch(b);
      return;
    }
    if (b.state === 'upgrading') {
      b.upgradeT -= dt;
      if (b.upgradeT <= 0) {
        b.state = 'built'; b.lv++;
        b.maxHp += (GAME.BUILDINGS[b.type].hpPerLv || 0);
        b.hp = b.maxHp;
        this.emit({ type: 'system', text: '⬆️ ' + this.playerById(b.owner).name + ' 的「' + GAME.BUILDINGS[b.type].name + '」升到 Lv.' + b.lv, to: b.owner });
      }
      this.touch(b);
      return;
    }
    // 粮田产粮
    if (b.type === 'farmfield') {
      var p = this.playerById(b.owner);
      if (p && p.alive) { p.food += (GAME.BUILDINGS.farmfield.foodRate * b.lv) * dt; this.touch(b); }
    }
    // 训练队列
    if (b.queue.length) {
      if (!b.curTrain) {
        b.curTrain = b.queue.shift();
        b.curTrain.remaining = b.curTrain.total;
        this.touch(b);
      }
      if (b.curTrain) {
        b.curTrain.remaining -= dt;
        if (b.curTrain.remaining <= 0) {
          var type = b.curTrain.type;
          b.curTrain = null;
          var nu = this._spawnNearBuilding(b, type);
          // 兵营出兵去向：设为「英雄」时，新训练的战斗单位自动前往本方英雄处
          if (b.rally === 'hero' && nu && nu.kind === 'unit' && nu.type !== 'farmer' && nu.type !== 'hero') {
            var hero = this._ownerHero(b.owner);
            if (hero) {
              nu.task = { type: 'toHero', hid: hero.id };
              nu.state = 'toHero';
              nu.tx = hero.x; nu.tz = hero.z;
              this.touch(nu);
            }
          }
          this.touch(b);
        } else this.touch(b);
      }
    }
    // 防御塔开火
    if (b.type === 'tower' && b.state === 'built') {
      this._updateTower(b, dt);
    }
  },
  _updateTower: function (b, dt) {
    b.atkCd = (b.atkCd || 0) - dt;
    var def = GAME.BUILDINGS.tower;
    var range = def.atkRange + (b.lv - 1) * def.rangePerLv;
    var self = this;
    var target = null, tmin = range;
    Object.keys(this.entities).forEach(function (id) {
      var e = self.entities[id];
      if (!e || e.owner === b.owner || e.owner < 0) return;
      var d = self.dist(b.x, b.z, e.x, e.z);
      if (d < tmin) { tmin = d; target = e; }
    });
    b.targetId = target ? target.id : null;
    if (target && b.atkCd <= 0) {
      var dmg = def.dmg + (b.lv - 1) * def.dmgPerLv;
      this._fireProjectile(b, target, dmg, 0, 1.0);
      b.atkCd = def.atkCd;
    }
    if (b.targetId !== b._lastTarget) { b._lastTarget = b.targetId; this.touch(b); }
  },

  /* ---------- 单位更新 ---------- */
  _updateUnit: function (u, dt) {
    var self = this;
    u.atkCd = (u.atkCd || 0) - dt;
    var def = this._unitDef(u.type);

    // 英雄：法力回复 + 技能冷却
    if (u.type === 'hero') {
      if (u.maxMp) u.mp = Math.min(u.maxMp, u.mp + (GAME.UNITS.hero.mpRegen || 0) * dt);
      for (var sk in u.skillCd) if (u.skillCd[sk] > 0) u.skillCd[sk] = Math.max(0, u.skillCd[sk] - dt);
      // 增益状态倒计时（狂暴/护盾/疾行）
      if (u.atkBuffT !== undefined) { u.atkBuffT -= dt; if (u.atkBuffT <= 0) { u.atkBuff = 0; u.atkBuffT = 0; } }
      if (u.shieldT !== undefined) { u.shieldT -= dt; if (u.shieldT <= 0) { u.shield = 0; u.shieldT = 0; } }
      if (u.speedT !== undefined) { u.speedT -= dt; if (u.speedT <= 0) { u.speedMul = 1; u.speedT = 0; } }
      this.touch(u);   // 每 tick 同步英雄法力/冷却（英雄数量少，开销可接受）
    }

    // 农民任务
    if (u.type === 'farmer') this._updateFarmer(u, dt);

    // 出兵去向=英雄：持续跟随本方英雄（英雄阵亡或下达其他指令后清除）
    if (u.task && u.task.type === 'toHero' && u.type !== 'farmer') {
      var hero = this.entities[u.task.hid];
      if (!hero || hero.hp <= 0 || hero.owner !== u.owner) {
        u.task = null; u.state = 'idle';
        this.touch(u);
      } else {
        var hd = this.dist(u.x, u.z, hero.x, hero.z);
        if (hd > 3.0) {
          // 距离较远 → 追向英雄
          this._moveToward(u, hero.x, hero.z, def.speed * (u.speedMul || 1), dt, 2.2);
          u.state = 'toHero';
          this.touch(u);
          return;
        } else if (u.state === 'toHero') {
          u.state = 'idle';   // 已到英雄身边 → 待命（仍可自动索敌）
          this.touch(u);
        }
      }
    }

    // 攻击目标处理
    if (u.state === 'attack') {
      var t = this.entities[u.targetId];
      if (!t || t.hp <= 0 || !this.isEnemy(u.owner, t.owner)) {
        u.targetId = null;
        if (u.aimX !== undefined && u.aimX !== null) {
          // 当前攻击目标已消灭：继续向原目标点攻击移动，沿途遇敌再战
          u.state = 'attackMove'; u.tx = u.aimX; u.tz = u.aimZ;
        } else {
          u.state = (u.tx !== u.x || u.tz !== u.z) ? 'move' : 'idle';
        }
        this.touch(u);
        return;
      }
      // 记录主攻击目标实时位置（目标消失后据此继续推进）；沿途临时转火的野怪/敌人不覆盖主目标点
      if (u.aimX !== undefined && u.aimX !== null && u.targetId === u.aimId) { u.aimX = t.x; u.aimZ = t.z; }
      var tDef = (t.kind === 'building') ? GAME.BUILDINGS[t.type] : null;
      var tRadius = tDef ? (tDef.hitR || tDef.foot) : 0.7;
      var d = this.dist(u.x, u.z, t.x, t.z) - tRadius;
      if (d <= def.range + 0.3) {
        // 面朝目标
        u.rotY = Math.atan2(t.x - u.x, t.z - u.z);
        if (u.atkCd <= 0) {
          var dmg = def.atk + (u.atkBuff || 0);   // 狂暴加成
          if (def.range > 5) this._fireProjectile(u, t, dmg, def.area || 0, def.siege || 1);
          else this._applyDamage(u, t, dmg, def.area || 0, def.siege || 1);
          u.atkCd = def.atkCd || 1.5;
        }
        this.touch(u);
      } else {
        // 追击过程中检查沿途敌方单位，优先攻击更近的敌人；
        // 不重复转火当前目标（否则会卡在攻击范围外原地不动，部队集结在敌方基地外不进攻）
        if (u.type !== 'farmer') {
          var closer = this._nearestEnemy(u, def.range + 8);
          if (closer && closer.id !== u.targetId) { u.targetId = closer.id; u.state = 'attack'; this.touch(u); return; }
        }
        this._moveToward(u, t.x, t.z, def.speed * (u.speedMul || 1), dt, 0.2);
        this.touch(u);
      }
      return;
    }

    // 主动索敌（战斗单位）：待命/攻击移动时自动警戒，发现敌方单位 → 攻击（攻击移动=边走边打，到点也不干站）
    if (u.type !== 'farmer' && u.state !== 'move') {
      var enemy = this._nearestEnemy(u, this._sightRange(u));
      if (enemy) { u.targetId = enemy.id; u.state = 'attack'; this.touch(u); return; }
    }
    if (u.state === 'attackMove') {
      if (u.type !== 'farmer') {
        var e2 = this._nearestEnemy(u, Math.max(def.range, 2) + 4);
        if (e2) { u.targetId = e2.id; u.state = 'attack'; this.touch(u); return; }
      }
      if (this._moveToward(u, u.tx, u.tz, def.speed * (u.speedMul || 1), dt)) u.state = 'idle';
      this.touch(u);
      return;
    }
    if (u.state === 'move') {
      this._moveToward(u, u.tx, u.tz, def.speed * (u.speedMul || 1), dt);
      this.touch(u);
      return;
    }
    // 待命（静止不动，轻微抖动避免完全静止）
    if (u.state === 'idle' && (u.x !== u.leashX || u.z !== u.leashZ)) {
      // 保持原地
    }
  },
  // 本方主城坐标缓存（基地中心）；主城被摧毁时由 removeEntity 失效
  _basePos: function (pid) {
    if (!this._baseCache) this._baseCache = {};
    if (this._baseCache[pid]) return this._baseCache[pid];
    var self = this, th = null;
    Object.keys(this.entities).forEach(function (id) {
      var b = self.entities[id];
      if (b && b.kind === 'building' && b.type === 'townhall' && b.owner === pid) th = b;
    });
    if (th) this._baseCache[pid] = { x: th.x, z: th.z };
    return this._baseCache[pid] || null;
  },
  // 本方英雄（主人存活时返回英雄实体）
  _ownerHero: function (pid) {
    var self = this, hero = null;
    Object.keys(this.entities).forEach(function (id) {
      var u = self.entities[id];
      if (u && u.kind === 'unit' && u.type === 'hero' && u.owner === pid) hero = u;
    });
    return hero;
  },
  // 是否处于基地附近（距本方主城在防守半径内）
  _nearBase: function (u) {
    var bp = this._basePos(u.owner);
    return !!bp && this.dist(u.x, u.z, bp.x, bp.z) <= BASE_DEF_RADIUS;
  },
  // 战斗单位警戒视野：基地附近（防守）范围更大，远离基地（出击/野外）范围更小
  _sightRange: function (u) {
    var def = this._unitDef(u.type);
    var base = (def.range || 2) + 4;
    return this._nearBase(u) ? Math.max(base, BASE_SIGHT) : Math.max(base, FIELD_SIGHT);
  },
  _nearestEnemy: function (u, range) {
    var self = this, best = null, bd = range;
    Object.keys(this.entities).forEach(function (id) {
      var e = self.entities[id];
      if (!e || e.kind === 'resource' || e.kind === 'projectile') return;
      if (e.owner === u.owner) return;                       // 同阵营不敌（野怪 owner=-1 相互不敌）
      if (e.owner === undefined || e.owner === null) return;
      if (e.kind === 'building' && e.state === 'construct') return;
      var d = self.dist(u.x, u.z, e.x, e.z);
      if (d < bd) { bd = d; best = e; }
    });
    return best;
  },
  // 野怪索敌：只攻击玩家单位（不拆建筑，避免野怪摧毁基地）
  _nearestEnemyUnit: function (m, range) {
    var self = this, best = null, bd = range;
    Object.keys(this.entities).forEach(function (id) {
      var e = self.entities[id];
      if (!e || e.kind !== 'unit' || e.owner === m.owner) return;
      if (e.owner === undefined || e.owner === null) return;
      var d = self.dist(m.x, m.z, e.x, e.z);
      if (d < bd) { bd = d; best = e; }
    });
    return best;
  },
  /* ---------- 野怪逻辑 ---------- */
  // 中立野怪：待命 → 发现附近玩家单位即追击攻击（只打单位不打建筑）
  _updateMonster: function (m, dt) {
    var def = GAME.MONSTERS[m.type];
    if (!def) return;
    m.atkCd = (m.atkCd || 0) - dt;
    if (m.state !== 'attack') {
      var enemy = this._nearestEnemyUnit(m, def.sight);
      if (enemy) { m.targetId = enemy.id; m.state = 'attack'; this.touch(m); }
      return;   // 待命不动，无需每帧同步
    }
    var t = this.entities[m.targetId];
    if (!t || t.hp <= 0 || t.kind !== 'unit' || t.owner === m.owner) {
      m.targetId = null; m.state = 'idle'; this.touch(m); return;
    }
    var d = this.dist(m.x, m.z, t.x, t.z);
    if (d <= def.range + 0.5) {
      m.rotY = Math.atan2(t.x - m.x, t.z - m.z);
      if (m.atkCd <= 0) {
        this._applyDamage(m, t, def.atk, 0, 1);
        m.atkCd = def.atkCd;
      }
      this.touch(m);
    } else {
      // 追击；到达攻击距离时保持攻击状态（避免 _moveToward 内部置 idle 造成状态抖动）
      if (this._moveToward(m, t.x, t.z, def.speed, dt, Math.max(0.2, def.range))) m.state = 'attack';
      this.touch(m);
    }
  },

  /* ---------- 农民逻辑 ---------- */
  _updateFarmer: function (u, dt) {
    var def = GAME.FARMER;
    if (u.task) u.idleT = 0;   // 有任务即非空闲，清空空闲计时
    if (u.task && u.task.type === 'gather') {
      var r = this.entities[u.task.rid];
      // 记录资源类型：资源采空被移除后，仍在回城路上的农民也能正确交付
      if (r && u.task.rtype === undefined) u.task.rtype = r.type;
      var resType = u.task.rtype === 'forest' ? 'wood' : u.task.rtype;
      // 回城路上：先把手中资源交付完再换资源，不能中途丢弃
      if (u.state === 'return') {
        if (this._moveToward(u, u.tx, u.tz, def.speed, dt, 1.4)) {
          var p = this.playerById(u.owner);
          if (resType === 'gold') p.gold += u.carry * (1 + this._goldBonus(u.owner));
          else if (resType === 'wood') p.wood += u.carry * (1 + this._woodBonus(u.owner));
          else p.food += u.carry;
          u.carry = 0;
          u.state = 'toRes';   // 交付完成 → 下方统一逻辑：续采或自动换同类资源
        }
        this.touch(u); return;
      }
      // 指定资源采空/消失 → 自动就近找同类资源（树→另一棵树 / 矿→另一座矿）继续采集
      if (!r || r.amount <= 0) {
        var nr = this._findResourceNear(u.x, u.z, u.task.rtype, 240);
        if (nr) { u.task.rid = nr.id; u.state = 'toRes'; }
        else { u.task = null; u.state = 'idle'; }
        this.touch(u); return;
      }
      if (u.state === 'toRes') {
        if (this._moveToward(u, r.x, r.z, def.speed, dt, 1.0)) { u.state = 'gather'; u.gatherT = def.gatherInterval; }
      } else if (u.state === 'gather') {
        u.gatherT -= dt;
        if (u.gatherT <= 0) {
          var take = Math.min(def.carry, r.amount);
          r.amount -= take; u.carry = take;
          this.touch(r);
          if (r.amount <= 0) this._removeResource(r);   // 树/矿产采空即消失
          // 找卸货点
          var drop = this._dropPoint(u, resType);
          if (drop) { u.tx = drop.x; u.tz = drop.z; u.state = 'return'; }
          else { u.carry = 0; u.state = 'idle'; }
        }
      }
      this.touch(u);
      return;
    }
    if (u.task && u.task.type === 'build') {
      var b = this.entities[u.task.bid];
      if (!b || b.state !== 'construct') { u.task = null; u.state = 'idle'; this.touch(u); return; }
      // 停止距离需大于碰撞半径，否则农民永远走不到建造点
      var stopD = this._bStopDist(b);
      var d = this.dist(u.x, u.z, b.x, b.z);
      if (d > stopD + 0.1) {
        this._moveToward(u, b.x, b.z, def.speed, dt, stopD);
        u.state = 'toBuild';
        this.touch(u);
      } else {
        u.state = 'build';
        b.buildProgress += def.buildRate * dt;
        this.touch(b);
        this.touch(u);
      }
      return;
    }
    if (u.task && u.task.type === 'repair') {
      var b2 = this.entities[u.task.bid];
      if (!b2 || b2.hp >= b2.maxHp) { u.task = null; u.state = 'idle'; this.touch(u); return; }
      var stopR = this._bStopDist(b2);
      var dR = this.dist(u.x, u.z, b2.x, b2.z);
      if (dR > stopR + 0.1) {
        this._moveToward(u, b2.x, b2.z, def.speed, dt, stopR);
        u.state = 'toRepair';
        this.touch(u);
      } else {
        u.state = 'repair';
        var p2 = this.playerById(u.owner);
        var cost = 1.5 * dt;
        if (p2.gold >= cost) {
          p2.gold -= cost;
          b2.hp = Math.min(b2.maxHp, b2.hp + def.buildRate * 1.2 * dt);
        }
        this.touch(b2);
        this.touch(u);
      }
      return;
    }
    // 空闲农民自动处理：先参与本方未建成的建造，其次自动去挖矿/伐木（有移动指令时不触发）
    if (u.state === 'idle' && !u.task) {
      u.idleT += dt;
      if (u.idleT >= 2.0) {
        if (!this._autoAssignBuild(u)) this._autoAssignGather(u);
        u.idleT = 0;
      }
    }
  },
  _dropPoint: function (u, type) {
    var self = this;
    var cand = [];
    Object.keys(this.entities).forEach(function (id) {
      var b = self.entities[id];
      if (!b || b.kind !== 'building' || b.owner !== u.owner || b.state !== 'built') return;
      if (type === 'wood' && b.type === 'lumbermill') cand.push(b);
      else if (type !== 'wood' && (b.type === 'townhall' || b.type === 'granary')) cand.push(b);
      else if (type === 'wood' && b.type === 'townhall') cand.push(b);
    });
    if (!cand.length) return null;
    cand.sort(function (a, c) { return self.dist(u.x, u.z, a.x, a.z) - self.dist(u.x, u.z, c.x, c.z); });
    return cand[0];
  },
  _goldBonus: function (pid) {
    var self = this, n = 0;
    Object.keys(this.entities).forEach(function (id) {
      var b = self.entities[id];
      if (b && b.kind === 'building' && b.owner === pid && b.type === 'granary' && b.state === 'built') n++;
    });
    return n * GAME.BUILDINGS.granary.goldBonus * 0.1;
  },
  _woodBonus: function (pid) {
    var self = this, n = 0;
    Object.keys(this.entities).forEach(function (id) {
      var b = self.entities[id];
      if (b && b.kind === 'building' && b.owner === pid && b.type === 'lumbermill' && b.state === 'built') n++;
    });
    return n * GAME.BUILDINGS.lumbermill.woodBonus * 0.1;
  },

  /* ---------- 抛射物 ---------- */
  _fireProjectile: function (attacker, target, dmg, area, siege) {
    var p = {
      id: nextId('p'), kind: 'projectile',
      owner: attacker.owner, attackerId: attacker.id, targetId: target.id,
      x: attacker.x, z: attacker.z,
      dmg: dmg, area: area, siege: siege,
      speed: 26, life: 2.5
    };
    this.projectiles[p.id] = p;
    this.addEntity(p);
    this.emit({ type: 'fire', id: p.id, from: { x: attacker.x, z: attacker.z }, tid: target.id, owner: attacker.owner });
  },
  _removeProjectile: function (id) {
    var p = this.projectiles[id];
    if (!p) return;
    delete this.projectiles[id];
    this.removeEntity(id);
  },
  _updateProjectile: function (p, dt) {
    p.life -= dt;
    var t = this.entities[p.targetId];
    if ((!t || t.hp <= 0) && p.life > 0.4) { this._removeProjectile(p.id); return; }
    var tx = t ? t.x : p.x, tz = t ? t.z : p.z;
    var d = this.dist(p.x, p.z, tx, tz);
    if (d < 1.2 || p.life <= 0) {
      if (t && t.hp > 0) this._applyDamage(this.entities[p.attackerId] || { owner: p.owner }, t, p.dmg, p.area, p.siege);
      this._removeProjectile(p.id);
      return;
    }
    var step = p.speed * dt;
    p.x += (tx - p.x) / d * step;
    p.z += (tz - p.z) / d * step;
    this.touch(p);
  },

  /* ---------- 伤害 ---------- */
  _applyDamage: function (attacker, target, dmg, area, siege) {
    var def = target.kind === 'building' ? GAME.BUILDINGS[target.type] : this._unitDef(target.type);
    var armor = def ? (def.def || 0) : 0;
    if (target.kind === 'building' && siege) dmg *= siege;
    var final = Math.max(1, Math.round(dmg - armor * 0.5));
    // 护盾吸收
    if (target.shield > 0) {
      var absorbed = Math.min(target.shield, final);
      target.shield -= absorbed;
      final -= absorbed;
    }
    if (final > 0) {
      target.hp -= final;
      this.emit({ type: 'dmg', id: target.id, amount: final });
    } else {
      this.emit({ type: 'dmg', id: target.id, amount: 0 });   // 被护盾完全吸收，显示 0
    }
    this.touch(target);

    // 自动反击：战斗单位被攻击且无玩家指挥（待命）时，自动反击攻击者
    // 基地附近任意单位（含农民）受袭 → 附近待命士兵/英雄朝攻击者聚集反击；基地外范围更小
    if (target.kind === 'unit' &&
        attacker && attacker.id !== undefined &&
        attacker.owner !== undefined && this.isEnemy(target.owner, attacker.owner)) {
      if (target.type !== 'farmer' && target.state === 'idle') {
        target.targetId = attacker.id;
        target.state = 'attack';
        this.touch(target);
      }
      this._alertAlliesAround(target, attacker,
        this._nearBase(target) ? BASE_ALERT_RADIUS : FIELD_ALERT_RADIUS);
    }

    // 溅射
    if (area > 0) {
      var self = this;
      Object.keys(this.entities).forEach(function (id) {
        var e = self.entities[id];
        if (!e || e === target || e.owner === attacker.owner || e.kind === 'resource') return;
        if (e.kind === 'building' && e.state === 'construct') return;
        if (self.dist(target.x, target.z, e.x, e.z) < area) {
          var d2 = Math.max(1, Math.round(final * 0.6));
          e.hp -= d2;
          self.emit({ type: 'dmg', id: e.id, amount: d2 });
          self.touch(e);
          if (e.hp <= 0) self._killEntity(e, attacker);
        }
      });
    }
    if (target.hp <= 0) this._killEntity(target, attacker);
  },
  // 友军受袭警报：附近待命（无玩家操作）的友方战斗单位朝攻击者聚集并反击
  _alertAlliesAround: function (attacked, attacker, radius) {
    var self = this;
    Object.keys(this.entities).forEach(function (id) {
      var e = self.entities[id];
      if (!e || e.kind !== 'unit' || e.type === 'farmer') return;
      if (e.owner !== attacked.owner || e.id === attacked.id) return;
      if (e.state !== 'idle') return;   // 只响应无玩家操作的待命单位
      if (self.dist(attacked.x, attacked.z, e.x, e.z) > radius) return;
      e.targetId = attacker.id;
      e.state = 'attack';
      self.touch(e);
    });
  },
  // 击杀敌方单位/建筑的金钱奖励（按造价比例折算，拆主城重赏）
  _killBounty: function (e) {
    if (e.kind === 'unit') {
      if (e.type === 'hero') return 100;
      if (e.type === 'farmer') return Math.max(15, Math.floor((GAME.FARMER.trainCost.gold || 0) * 0.5));
      var tr = GAME.TRAIN[e.type];
      if (tr && tr.cost && tr.cost.gold) return Math.max(15, Math.floor(tr.cost.gold * 0.5));
      return 20;
    }
    if (e.kind === 'building') {
      if (e.type === 'townhall') return 250;
      var bdef = GAME.BUILDINGS[e.type];
      if (bdef && bdef.costs && bdef.costs.gold) return Math.max(15, Math.floor(bdef.costs.gold * 0.4));
      return 15;
    }
    return 0;
  },
  _killEntity: function (e, attacker) {
    if (e.kind === 'resource') return;
    if (attacker && attacker.owner !== undefined) {
      var p = this.playerById(attacker.owner);
      if (p) {
        p.kills++;
        // 击杀敌方单位/建筑 → 金钱奖励（同阵营误伤/野怪击杀不在此列）
        if (e.owner !== undefined && e.owner !== attacker.owner) {
          var bounty = this._killBounty(e);
          if (bounty > 0) {
            p.gold += bounty;
            var nm = e.kind === 'unit'
              ? ((this._unitDef(e.type) || {}).name || e.type)
              : ((GAME.BUILDINGS[e.type] || {}).name || e.type);
            this.emit({ type: 'system', text: '⚔️ 击杀敌方「' + nm + '」，获得 ' + bounty + '💰', to: attacker.owner });
          }
        }
        // 击杀野怪掉落资源
        if (e.kind === 'monster') {
          var mdef = GAME.MONSTERS[e.type];
          if (mdef) {
            p.gold += mdef.gold || 0;
            p.wood += mdef.wood || 0;
            p.food += mdef.food || 0;
            this.emit({ type: 'system', text: '🎯 击杀了「' + mdef.name + '」，获得 ' + (mdef.gold || 0) + '💰 ' + (mdef.wood || 0) + '🪵 ' + (mdef.food || 0) + '🌾', to: attacker.owner });
          }
        }
      }
    }
    this.removeEntity(e.id);
    // 主城被摧毁 → 该玩家战败，其所有单位从地图清除
    if (e.kind === 'building' && e.type === 'townhall' && e.owner !== undefined) {
      this._eliminateTownhallOwner(e.owner);
    }
  },

  /* ---------- 胜负 ---------- */
  // 主城被摧毁：该玩家失败，清除其所有单位
  _eliminateTownhallOwner: function (pid) {
    var p = this.playerById(pid);
    if (!p || !p.alive) return;
    var self = this;
    Object.keys(this.entities).forEach(function (id) {
      var e = self.entities[id];
      if (e && e.kind === 'unit' && e.owner === pid) self.removeEntity(id);
    });
    p.alive = false; p.eliminated = true;
    this.emit({ type: 'system', text: '☠️ ' + p.name + ' 的主城被摧毁，已覆灭！' });
    this._checkWin();
  },

  _checkWin: function () {
    if (this.over) return;
    var alive = this.players.filter(function (p) { return p.alive; });
    if (alive.length <= 1 && this.players.length > 1) {
      this.over = true;
      this.winner = alive.length ? alive[0].id : null;
      this.emit({ type: 'gameover', winner: this.winner });
    }
  },

  /* ---------- 玩家中途退出 ---------- */
  eliminatePlayer: function (pid) {
    var p = this.playerById(pid);
    if (!p || !p.alive) return;
    var self = this;
    Object.keys(this.entities).forEach(function (id) {
      var e = self.entities[id];
      if (e.owner === pid) self.removeEntity(e.id);
    });
    Object.keys(this.projectiles).forEach(function (id) {
      var pr = self.projectiles[id];
      if (pr.owner === pid) self._removeProjectile(pr.id);
    });
    p.alive = false; p.eliminated = true;
    this.emit({ type: 'system', text: '📵 ' + p.name + ' 断开连接，已被判定覆灭！' });
    this._checkWin();
  },

  /* ---------- 同步 ---------- */
  compileEntity: function (e) {
    if (e.kind === 'unit') {
      var u = { id: e.id, k: 1, t: e.type, o: e.owner, x: r2(e.x), z: r2(e.z), r: r2(e.rotY), hp: r0(e.hp), m: r0(e.maxHp), s: e.state };
      // 英雄：同步法力值与技能冷却，供客户端技能栏显示
      if (e.type === 'hero' && e.mp !== undefined) u.mp = r0(e.mp);
      if (e.type === 'hero' && e.skillCd) u.scd = e.skillCd;
      if (e.type === 'hero' && e.skills) u.sk = e.skills;
      return u;
    }
    if (e.kind === 'building') {
      return {
        id: e.id, k: 2, t: e.type, o: e.owner, x: r2(e.x), z: r2(e.z), r: r2(e.rotY),
        hp: r0(e.hp), m: r0(e.maxHp), lv: e.lv, s: e.state, bp: r0(e.buildProgress),
        qt: e.queue ? e.queue.length : 0, ct: e.curTrain ? r1(e.curTrain.remaining) : 0,
        rly: e.rally || 'base'
      };
    }
    if (e.kind === 'resource') {
      return { id: e.id, k: 3, t: e.type, x: r2(e.x), z: r2(e.z), a: r0(e.amount), m: r0(e.maxAmount), g: e.amount > 0 ? 1 : 0 };
    }
    if (e.kind === 'monster') {
      return { id: e.id, k: 5, t: e.type, x: r2(e.x), z: r2(e.z), r: r2(e.rotY), hp: r0(e.hp), m: r0(e.maxHp), s: e.state };
    }
    if (e.kind === 'projectile') {
      return { id: e.id, k: 4, o: e.owner, x: r2(e.x), z: r2(e.z), ti: e.targetId };
    }
    return null;
  },
  getChanged: function (lastRev) {
    var self = this, changed = [];
    Object.keys(this.entities).forEach(function (id) {
      var e = self.entities[id];
      if (e.rev > lastRev) changed.push(self.compileEntity(e));
    });
    return { changed: changed, removed: this.removed.slice(), events: this.events.slice(), maxRev: this.maxRev };
  },
  clearFrame: function () {
    this.removed.length = 0;
    this.events.length = 0;
  },
  getFullState: function () {
    var self = this;
    var ents = Object.keys(this.entities).map(function (id) { return self.compileEntity(self.entities[id]); });
    return {
      tick: this.tick,
      players: this.players.map(function (p) {
        return { id: p.id, name: p.name, c: p.colorIdx, gold: r0(p.gold), food: r0(p.food), wood: r0(p.wood), alive: p.alive ? 1 : 0 };
      }),
      entities: ents,
      maxRev: this.maxRev,
      over: this.over, winner: this.winner
    };
  },
  playerStats: function () {
    return this.players.map(function (p) {
      return { id: p.id, name: p.name, c: p.colorIdx, gold: r0(p.gold), food: r0(p.food), wood: r0(p.wood), alive: p.alive ? 1 : 0 };
    });
  }
};

function r0(n) { return Math.round(n); }
function r1(n) { return Math.round(n * 10) / 10; }
function r2(n) { return Math.round(n * 100) / 100; }

module.exports = Simulation;
