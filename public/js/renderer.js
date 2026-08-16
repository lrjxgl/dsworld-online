/**
 * ============================================================
 *  三国·烽烟 联机版 — 渲染器（Three.js 场景 / RTS 相机）
 * ============================================================
 */
window.Renderer = (function () {
  'use strict';

  var renderer, scene, camera, container;
  var camTarget = new THREE.Vector3(0, 0, 0);
  var zoom = 90;                 // 相机与目标的距离基准
  var camYaw = 0;                // 视角方位角（0 = 从 +Z 看向原点）
  var camPitch = 1.069;          // 俯仰角（atan2(1, 0.55) 与原有视角一致）
  var mapSize = 260;
  var keys = {};
  var keysHeld = { w: false, a: false, s: false, d: false };
  var edgePanning = false;
  var spawnPoints = [];        // 各玩家出生点（主城位置），装饰树需避开

  var GROUND_Y = 0;

  var MIN_ZOOM = 28, MAX_ZOOM = 300;

  function init(c) {
    container = c;
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x9db8d8);
    scene.fog = new THREE.Fog(0x9db8d8, 260, 900);

    camera = new THREE.PerspectiveCamera(55, container.clientWidth / container.clientHeight, 1, 1600);
    camera.position.set(0, zoom, zoom * 0.6);

    // 灯光
    var hemi = new THREE.HemisphereLight(0xdfe9ff, 0x5a6a4a, 0.9);
    scene.add(hemi);
    var sun = new THREE.DirectionalLight(0xfff2d8, 1.1);
    sun.position.set(120, 220, 80);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -260; sun.shadow.camera.right = 260;
    sun.shadow.camera.top = 260; sun.shadow.camera.bottom = -260;
    sun.shadow.camera.far = 600;
    scene.add(sun);
    scene.add(new THREE.AmbientLight(0xffffff, 0.25));

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('resize', onResize);
    renderer.domElement.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    return renderer;
  }

  function onResize() {
    if (!container) return;
    var w = container.clientWidth, h = container.clientHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function onKeyDown(e) {
    var k = e.key.toLowerCase();
    if (k === 'w' || k === 'a' || k === 's' || k === 'd') keysHeld[k] = true;
    keys[k] = true;
  }
  function onKeyUp(e) {
    var k = e.key.toLowerCase();
    if (k === 'w' || k === 'a' || k === 's' || k === 'd') keysHeld[k] = false;
    keys[k] = false;
  }
  function isKey(k) { return !!keys[k.toLowerCase()]; }
  function clearKeys() { keysHeld = { w: false, a: false, s: false, d: false }; keys = {}; }

  function setMapSize(s, spawns) {
    mapSize = s;
    spawnPoints = spawns || [];
    buildGround();
  }

  function buildGround() {
    // 移除旧地面
    var old = scene.getObjectByName('ground-root');
    if (old) scene.remove(old);
    var root = new THREE.Group();
    root.name = 'ground-root';

    var geo = new THREE.PlaneGeometry(mapSize * 2, mapSize * 2, 64, 64);
    // 轻微起伏（仅视觉）
    var pos = geo.attributes.position;
    for (var i = 0; i < pos.count; i++) {
      var x = pos.getX(i), y = pos.getY(i);
      pos.setZ(i, Math.sin(x * 0.02) * Math.cos(y * 0.02) * 1.2 + Math.sin(x * 0.05 + y * 0.04) * 0.6);
    }
    geo.computeVertexNormals();
    var mat = new THREE.MeshLambertMaterial({ color: 0x5f8a4a });
    var ground = new THREE.Mesh(geo, mat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = GROUND_Y;
    ground.receiveShadow = true;
    root.add(ground);

    // 边界线
    var lineMat = new THREE.LineBasicMaterial({ color: 0x2c3a2c });
    var b = mapSize;
    var pts = [new THREE.Vector3(-b, 0.06, -b), new THREE.Vector3(b, 0.06, -b), new THREE.Vector3(b, 0.06, b), new THREE.Vector3(-b, 0.06, b), new THREE.Vector3(-b, 0.06, -b)];
    var lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
    root.add(new THREE.Line(lineGeo, lineMat));

    // 装饰（纯视觉，不阻挡）
    scatterDecor(root);

    scene.add(root);
  }

  function scatterDecor(root) {
    var count = 120;
    var M = mapSize * 0.85;
    // 距任一出生点（主城）较近则判定为“主城附近”
    function nearSpawn(x, z) {
      for (var i = 0; i < spawnPoints.length; i++) {
        if (Math.hypot(x - spawnPoints[i].x, z - spawnPoints[i].z) < 55) return true;
      }
      return false;
    }
    for (var i = 0; i < count; i++) {
      var x = (Math.random() * 2 - 1) * M;
      var z = (Math.random() * 2 - 1) * M;
      var kind = Math.random();
      var mesh;
      if (kind < 0.55) {
        // 主城附近不放装饰树，只保留可采集的森林资源树
        if (nearSpawn(x, z)) continue;
        mesh = buildTree(1 + Math.random());
      } else if (kind < 0.8) {
        mesh = buildRock(0.4 + Math.random() * 0.8);
      } else {
        mesh = buildBush(1 + Math.random());
      }
      mesh.position.set(x, GROUND_Y, z);
      mesh.rotation.y = Math.random() * Math.PI * 2;
      root.add(mesh);
    }
  }

  function buildTree(s) {
    var g = new THREE.Group();
    var trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35 * s, 0.5 * s, 3 * s, 6), new THREE.MeshLambertMaterial({ color: 0x6b4a2a }));
    trunk.position.y = 1.5 * s;
    trunk.castShadow = true;
    g.add(trunk);
    var crown = new THREE.Mesh(new THREE.SphereGeometry(1.5 * s, 7, 6), new THREE.MeshLambertMaterial({ color: 0x3f7a35 }));
    crown.position.y = 3.6 * s;
    crown.castShadow = true;
    g.add(crown);
    return g;
  }
  function buildRock(s) {
    var g = new THREE.Group();
    for (var i = 0; i < 3; i++) {
      var m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5 * s * (0.7 + Math.random() * 0.6), 0), new THREE.MeshLambertMaterial({ color: 0x7a7a74 }));
      m.position.set((Math.random() - 0.5) * s, 0.3 * s, (Math.random() - 0.5) * s);
      m.rotation.set(Math.random(), Math.random(), Math.random());
      m.castShadow = true;
      g.add(m);
    }
    return g;
  }
  function buildBush(s) {
    var g = new THREE.Group();
    for (var i = 0; i < 3; i++) {
      var m = new THREE.Mesh(new THREE.SphereGeometry(0.45 * s * (0.6 + Math.random() * 0.5), 6, 5), new THREE.MeshLambertMaterial({ color: 0x4a8a3a }));
      m.position.set((Math.random() - 0.5) * s, 0.35 * s, (Math.random() - 0.5) * s);
      m.castShadow = true;
      g.add(m);
    }
    return g;
  }

  /* ---------- 相机控制 ---------- */
  function update(dt) {
    var speed = 90;
    var pan = new THREE.Vector2();
    if (keysHeld.w) pan.y += 1;
    if (keysHeld.s) pan.y -= 1;
    if (keysHeld.a) pan.x -= 1;
    if (keysHeld.d) pan.x += 1;
    // 屏幕边缘平移
    if (edgePanning) {
      var ex = 0, ey = 0;
      if (mouseX < 14) ex = -1; else if (mouseX > container.clientWidth - 14) ex = 1;
      if (mouseY < 14) ey = 1; else if (mouseY > container.clientHeight - 14) ey = -1;
      if (ex || ey) {
        // 边缘平移方向与相机朝向有关，简化为世界轴
        pan.x += ex; pan.y += ey;
      }
    }
    if (pan.lengthSq() > 0) {
      pan.normalize();
      camTarget.x += pan.x * speed * dt;
      camTarget.z -= pan.y * speed * dt;
    }
    clampTarget();

    // 相机跟随目标（球坐标轨道：yaw/pitch 控制朝向，zoom 控制距离）
    var dist = zoom * 1.1413;                 // 与旧版 (y=zoom, z=zoom*0.55) 等距
    var hor = Math.cos(camPitch) * dist;
    var y = Math.sin(camPitch) * dist;
    camera.position.x = camTarget.x + Math.sin(camYaw) * hor;
    camera.position.y = camTarget.y + y;
    camera.position.z = camTarget.z + Math.cos(camYaw) * hor;
    camera.lookAt(camTarget.x, camTarget.y, camTarget.z);
  }

  function clampTarget() {
    var M = mapSize * 0.85;
    camTarget.x = Math.max(-M, Math.min(M, camTarget.x));
    camTarget.z = Math.max(-M, Math.min(M, camTarget.z));
  }

  function zoomBy(delta) {
    zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom * delta));
  }

  function orbitBy(dx, dy) {
    camYaw += dx * 0.008;
    camPitch = Math.max(0.25, Math.min(1.2, camPitch + dy * 0.006));
  }

  function panBy(dx, dz) {
    camTarget.x -= dx;
    camTarget.z -= dz;
    clampTarget();
  }

  /* ---------- 射线拾取 ---------- */
  var raycaster = new THREE.Raycaster();
  var planeGeo = new THREE.Plane(new THREE.Vector3(0, 1, 0), -GROUND_Y);
  function screenToGround(clientX, clientY) {
    var rect = renderer.domElement.getBoundingClientRect();
    var nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    var ny = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(new THREE.Vector2(nx, ny), camera);
    var pt = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(planeGeo, pt)) return pt;
    return null;
  }

  function focus(x, z) {
    camTarget.set(x, 0, z);
    clampTarget();
  }

  // 当前视野中心在游戏地面上的位置（用于小地图标记）
  function getTarget() {
    return { x: camTarget.x, z: camTarget.z };
  }

  // 计算当前相机在游戏地面上的可见范围（用于小地图显示当前位置方框）
  function getViewBox() {
    var el = renderer.domElement;
    var r = el.getBoundingClientRect();
    var corners = [
      { x: r.left, y: r.top },
      { x: r.left + r.width, y: r.top },
      { x: r.left + r.width, y: r.top + r.height },
      { x: r.left, y: r.top + r.height }
    ];
    var minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    corners.forEach(function (c) {
      var g = screenToGround(c.x, c.y);
      if (g) {
        if (g.x < minX) minX = g.x;
        if (g.x > maxX) maxX = g.x;
        if (g.z < minZ) minZ = g.z;
        if (g.z > maxZ) maxZ = g.z;
      }
    });
    if (!isFinite(minX)) return null;
    return { minX: minX, maxX: maxX, minZ: minZ, maxZ: maxZ };
  }

  function render() {
    renderer.render(scene, camera);
  }
  function getScene() { return scene; }
  function getCamera() { return camera; }
  function getRenderer() { return renderer; }
  function setMouse(x, y) { mouseX = x; mouseY = y; }
  function setEdgePan(v) { edgePanning = v; }

  var mouseX = 0, mouseY = 0;

  return {
    init: init,
    start: function () { /* 由外部循环调用 render() */ },
    update: update,
    render: render,
    setMapSize: setMapSize,
    screenToGround: screenToGround,
    zoomBy: zoomBy,
    orbitBy: orbitBy,
    panBy: panBy,
    focus: focus,
    getTarget: getTarget,
    getViewBox: getViewBox,
    isKey: isKey,
    clearKeys: clearKeys,
    setMouse: setMouse,
    setEdgePan: setEdgePan,
    getScene: getScene,
    getCamera: getCamera,
    getRenderer: getRenderer
  };
})();
