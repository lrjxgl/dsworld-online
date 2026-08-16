window.SG = window.SG || {};

SG.FLORA_MODELS.register({
  id: 'cherry_tree',
  name: '樱花树',
  category: '植被森林',
  description: '高性能写实樱花树，显式树干 + 垂悬花簇 + V缺花瓣 + 宽伞冠 + 樱吹雪',
  use: '樱花林场景 · 装饰树',
  flat: false,

  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();

    // =========================================================
    //  1. 材质
    // =========================================================
    var barkMat = new THREE.MeshStandardMaterial({
      color: 0x4a3728, roughness: 0.85, flatShading: true
    });
    var blossomLightMat = new THREE.MeshLambertMaterial({
      color: 0xfce4ec, flatShading: true, transparent: true, opacity: 0.92
    });
    var blossomMidMat = new THREE.MeshLambertMaterial({
      color: 0xf8bbd0, flatShading: true, transparent: true, opacity: 0.92
    });
    var calyxMat = new THREE.MeshLambertMaterial({
      color: 0x8aad6e, flatShading: true
    });
    var petalMat = new THREE.PointsMaterial({
      color: 0xfce4ec, size: 0.10, transparent: true, opacity: 0.75,
      sizeAttenuation: true, depthWrite: false
    });
    var leafMat = new THREE.MeshLambertMaterial({
      color: 0x6b9e4a, flatShading: true, side: THREE.DoubleSide
    });

    // =========================================================
    //  2. 辅助变量
    // =========================================================
    var _v3a = new THREE.Vector3();
    var _v3b = new THREE.Vector3();
    var _quat = new THREE.Quaternion();
    var _up = new THREE.Vector3(0, 1, 0);
    var _dummy = new THREE.Object3D();

    // =========================================================
    //  ★ 3. 显式树干（独立于递归系统，保证可见）★
    // =========================================================
    var trunkHeight = 2.8 + Math.random() * 1.0;   // 明确高度范围
    var trunkRadiusBottom = 0.35 + Math.random() * 0.12;
    var trunkRadiusTop = trunkRadiusBottom * (0.45 + Math.random() * 0.15);

    // 树干用多段Cylinder拼接，带轻微弯曲和锥度变化，避免"电线杆"感
    var trunkSegments = 4;
    var trunkPositions = [], trunkNormals = [], trunkIndices = [];
    var trunkVertOffset = 0;
    var trunkRadialSegs = 6;

    // 生成树干中心线控制点（微弯）
    var trunkCtrlPts = [];
    var bendX = (Math.random() - 0.5) * 0.3;
    var bendZ = (Math.random() - 0.5) * 0.3;
    for (var ts = 0; ts <= trunkSegments; ts++) {
      var t = ts / trunkSegments;
      trunkCtrlPts.push(new THREE.Vector3(
        bendX * t * t,           // 二次弯曲，底部直顶部偏
        t * trunkHeight,
        bendZ * t * t
      ));
    }

    // 沿控制点插值生成环形顶点
    for (var ring = 0; ring <= trunkSegments; ring++) {
      var t = ring / trunkSegments;
      var center = trunkCtrlPts[ring];
      var radius = trunkRadiusBottom + (trunkRadiusTop - trunkRadiusBottom) * t;

      // 计算该环的法向平面
      var tangent;
      if (ring < trunkSegments) {
        tangent = _v3a.subVectors(trunkCtrlPts[ring + 1], center).normalize();
      } else {
        tangent = _v3a.subVectors(center, trunkCtrlPts[ring - 1]).normalize();
      }
      var ringQuat = _quat.setFromUnitVectors(_up, tangent);

      for (var s = 0; s < trunkRadialSegs; s++) {
        var angle = (s / trunkRadialSegs) * Math.PI * 2;
        var lx = Math.cos(angle) * radius;
        var lz = Math.sin(angle) * radius;

        _v3b.set(lx, 0, lz).applyQuaternion(ringQuat).add(center);
        trunkPositions.push(_v3b.x, _v3b.y, _v3b.z);

        // 法线：径向向外
        _v3b.set(lx, 0, lz).applyQuaternion(ringQuat).normalize();
        trunkNormals.push(_v3b.x, _v3b.y, _v3b.z);
      }
    }

    // 连接相邻环的三角形
    for (var ring = 0; ring < trunkSegments; ring++) {
      for (var s = 0; s < trunkRadialSegs; s++) {
        var nextS = (s + 1) % trunkRadialSegs;
        var a = ring * trunkRadialSegs + s;
        var b = ring * trunkRadialSegs + nextS;
        var c = (ring + 1) * trunkRadialSegs + s;
        var d = (ring + 1) * trunkRadialSegs + nextS;
        trunkIndices.push(a, c, b, b, c, d);
      }
    }

    var trunkGeo = new THREE.BufferGeometry();
    trunkGeo.setAttribute('position', new THREE.Float32BufferAttribute(trunkPositions, 3));
    trunkGeo.setAttribute('normal', new THREE.Float32BufferAttribute(trunkNormals, 3));
    trunkGeo.setIndex(trunkIndices);
    g.add(new THREE.Mesh(trunkGeo, barkMat));

    // 树干顶端位置 → 作为递归分支的起点
    var trunkTopPos = trunkCtrlPts[trunkSegments].clone();

    // =========================================================
    //  4. 递归分支收集（从树干顶端开始，不再包含主干）
    // =========================================================
    var branchData = [];
    var endpoints = [];

    function collectBranch(origin, dir, length, radius, depth, maxDepth) {
      var segLen = length * (0.82 + Math.random() * 0.36);
      var endRadius = radius * (depth < maxDepth - 1 ? 0.55 : 0.2);
      var endPos = _v3a.copy(origin).add(
        _v3b.copy(dir).normalize().multiplyScalar(segLen)
      ).clone();

      branchData.push({
        start: origin.clone(), end: endPos.clone(),
        r0: radius, r1: endRadius
      });

      if (depth >= maxDepth) {
        endpoints.push(endPos.clone());
        return;
      }

      var quat = _quat.setFromUnitVectors(_up, dir.clone().normalize());
      var forks, spreadMin, spreadMax, yBias;

      if (depth === 0) {
        // 第一层大枝：从树干顶端水平展开
        forks = 3 + Math.floor(Math.random() * 2);
        spreadMin = Math.PI / 2.5;
        spreadMax = Math.PI / 1.8;
        yBias = 0.05;
      } else if (depth === 1) {
        forks = 3 + Math.floor(Math.random() * 1);
        spreadMin = Math.PI / 3;
        spreadMax = Math.PI / 2.2;
        yBias = -0.02;
      } else {
        forks = 2 + Math.floor(Math.random() * 2);
        spreadMin = Math.PI / 4;
        spreadMax = Math.PI / 2.8;
        yBias = -0.08 - Math.random() * 0.12;
      }

      for (var f = 0; f < forks; f++) {
        var spread = spreadMin + Math.random() * (spreadMax - spreadMin);
        var twist = (f / forks) * Math.PI * 2 + (Math.random() - 0.5) * 0.6;
        var perp = _v3b.set(Math.cos(twist), 0, Math.sin(twist))
          .applyQuaternion(quat).normalize();

        var newDir = dir.clone().normalize()
          .applyAxisAngle(perp, spread)
          .add(_v3b.set(
            (Math.random() - 0.5) * 0.2,
            yBias + Math.random() * 0.08,
            (Math.random() - 0.5) * 0.2
          )).normalize();

        collectBranch(
          endPos, newDir,
          length * (depth === 0 ? 0.72 : 0.62 + Math.random() * 0.15),
          endRadius * (0.6 + Math.random() * 0.2),
          depth + 1, maxDepth
        );
      }
    }

    // ★ 从树干顶端开始递归，初始半径=树干顶半径 ★
    var firstBranchLen = trunkHeight * 0.55 + Math.random() * 0.3;
    collectBranch(
      trunkTopPos,
      new THREE.Vector3(0, 1, 0), // 初始方向向上，由spread决定实际展开
      firstBranchLen,
      trunkRadiusTop,
      0, 4  // maxDepth=4（主干已独立，分支少一层即可）
    );

    // =========================================================
    //  5. 合并枝条几何体（1 Draw Call）
    // =========================================================
    var positions = [], normals = [], indices = [];
    var vertOffset = 0;
    var cylT = new THREE.CylinderGeometry(1, 1, 1, 5, 1);
    var tP = cylT.attributes.position;
    var tN = cylT.attributes.normal;
    var tI = cylT.index;

    branchData.forEach(function (b) {
      var dir = _v3a.subVectors(b.end, b.start);
      var len = dir.length();
      dir.normalize();
      var q = _quat.setFromUnitVectors(_up, dir);
      var mid = _v3b.addVectors(b.start, b.end).multiplyScalar(0.5);

      for (var i = 0; i < tP.count; i++) {
        var x = tP.getX(i), y = tP.getY(i), z = tP.getZ(i);
        var t = y + 0.5;
        var r = b.r0 + (b.r1 - b.r0) * t;
        _v3a.set(x * r, y * len, z * r).applyQuaternion(q).add(mid);
        positions.push(_v3a.x, _v3a.y, _v3a.z);
        _v3a.set(tN.getX(i), tN.getY(i), tN.getZ(i)).applyQuaternion(q);
        normals.push(_v3a.x, _v3a.y, _v3a.z);
      }
      for (var j = 0; j < tI.count; j++) {
        indices.push(tI.getX(j) + vertOffset);
      }
      vertOffset += tP.count;
    });

    var branchGeo = new THREE.BufferGeometry();
    branchGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    branchGeo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    branchGeo.setIndex(indices);
    g.add(new THREE.Mesh(branchGeo, barkMat));
    cylT.dispose();

    // =========================================================
    //  6-9. 花朵/花萼/飘落/地面（与之前完全相同，此处省略重复代码）
    //       下方保留完整结构以确保可直接替换使用
    // =========================================================

    // --- 樱花花瓣几何体 ---
    function createSakuraPetalGeo() {
      var verts = [];
      var segments = 6, petalW = 0.06, petalH = 0.10, notchDepth = 0.025;
      for (var i = 0; i < segments; i++) {
        var a0 = (i / segments) * Math.PI * 2;
        var a1 = ((i + 1) / segments) * Math.PI * 2;
        function petalPoint(a) {
          var ex = Math.cos(a) * petalW;
          var ey = Math.sin(a) * petalH;
          var nf = Math.max(0, 1 - Math.abs(a - Math.PI / 2) * 3);
          ey -= notchDepth * nf;
          return [ex, ey, 0];
        }
        var p0 = petalPoint(a0), p1 = petalPoint(a1);
        verts.push(0, 0, 0, p0[0], p0[1], p0[2], p1[0], p1[1], p1[2]);
      }
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
      geo.computeVertexNormals();
      return geo;
    }

    function createSakuraFlowerGeo() {
      var singlePetal = createSakuraPetalGeo();
      var sP = singlePetal.attributes.position;
      var allVerts = [];
      for (var p = 0; p < 5; p++) {
        var angle = (p / 5) * Math.PI * 2;
        var cos = Math.cos(angle), sin = Math.sin(angle);
        for (var v = 0; v < sP.count; v++) {
          var vx = sP.getX(v), vy = sP.getY(v), vz = sP.getZ(v);
          allVerts.push(vx * cos - vy * sin, vx * sin + vy * cos, vz);
        }
      }
      singlePetal.dispose();
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(allVerts, 3));
      geo.computeVertexNormals();
      return geo;
    }

    var sakuraFlowerGeo = createSakuraFlowerGeo();
    var flowerTransforms = [];
    var blossomMats = [blossomLightMat, blossomMidMat];

    endpoints.forEach(function (pos) {
      var count = 15 + Math.floor(Math.random() * 14);
      for (var f = 0; f < count; f++) {
        var theta = Math.random() * Math.PI * 2;
        var phi = Math.acos(2 * Math.random() - 1);
        var r = 0.12 + Math.random() * 0.3;
        var offsetY = -Math.abs(r * Math.sin(phi)) * 0.4;
        flowerTransforms.push({
          px: pos.x + r * Math.sin(phi) * Math.cos(theta),
          py: pos.y + r * Math.sin(phi) * Math.sin(theta) + offsetY,
          pz: pos.z + r * Math.cos(phi),
          sx: 0.8 + Math.random() * 0.4,
          rx: Math.random() * Math.PI,
          ry: Math.random() * Math.PI,
          rz: Math.random() * Math.PI,
          matIdx: Math.random() > 0.4 ? 0 : 1
        });
      }
    });

    var groups = [[], []];
    flowerTransforms.forEach(function (ft) { groups[ft.matIdx].push(ft); });
    groups.forEach(function (grp, gi) {
      if (grp.length === 0) return;
      var inst = new THREE.InstancedMesh(sakuraFlowerGeo, blossomMats[gi], grp.length);
      grp.forEach(function (ft, i) {
        _dummy.position.set(ft.px, ft.py, ft.pz);
        _dummy.rotation.set(ft.rx, ft.ry, ft.rz);
        _dummy.scale.setScalar(ft.sx);
        _dummy.updateMatrix();
        inst.setMatrixAt(i, _dummy.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
      g.add(inst);
    });

    // --- 花萼 ---
    var calyxGeo = new THREE.ConeGeometry(0.02, 0.06, 4);
    var calyxInst = new THREE.InstancedMesh(calyxGeo, calyxMat, flowerTransforms.length);
    flowerTransforms.forEach(function (ft, i) {
      _dummy.position.set(ft.px, ft.py + 0.03, ft.pz);
      _dummy.rotation.set(Math.PI, 0, 0);
      _dummy.scale.setScalar(0.8 + Math.random() * 0.3);
      _dummy.updateMatrix();
      calyxInst.setMatrixAt(i, _dummy.matrix);
    });
    calyxInst.instanceMatrix.needsUpdate = true;
    g.add(calyxInst);

    // --- 樱吹雪粒子 ---
    var petalCount = 250;
    var pPos = new Float32Array(petalCount * 3);
    var pMeta = [];
    for (var p = 0; p < petalCount; p++) {
      pPos[p * 3]     = (Math.random() - 0.5) * 7;
      pPos[p * 3 + 1] = 0.5 + Math.random() * 6;
      pPos[p * 3 + 2] = (Math.random() - 0.5) * 7;
      pMeta.push({
        fallSpeed: 0.08 + Math.random() * 0.2,
        swayAmp: 0.8 + Math.random() * 1.2,
        swayFreq: 0.5 + Math.random() * 1.0,
        phase: Math.random() * Math.PI * 2,
        baseX: pPos[p * 3],
        resetY: 6 + Math.random() * 2.5
      });
    }
    var petalGeo = new THREE.BufferGeometry();
    petalGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    var petalPoints = new THREE.Points(petalGeo, petalMat);
    g.add(petalPoints);
    g.userData.petalPoints = petalPoints;
    g.userData.petalMeta = pMeta;

    // --- 地面落花 ---
    var gndCount = 80;
    var gndPos = new Float32Array(gndCount * 3);
    for (var gi = 0; gi < gndCount; gi++) {
      gndPos[gi * 3]     = (Math.random() - 0.5) * 5.5;
      gndPos[gi * 3 + 1] = 0.015;
      gndPos[gi * 3 + 2] = (Math.random() - 0.5) * 5.5;
    }
    var gndGeo = new THREE.BufferGeometry();
    gndGeo.setAttribute('position', new THREE.BufferAttribute(gndPos, 3));
    var gndPtsMat = new THREE.PointsMaterial({
      color: 0xfce4ec, size: 0.09, transparent: true, opacity: 0.55,
      sizeAttenuation: true, depthWrite: false
    });
    g.add(new THREE.Points(gndGeo, gndPtsMat));

    return g;
  }
});

// =============================================================
//  ★ 樱吹雪动画（零GC）★
// =============================================================
SG.FLORA_MODELS.animateCherryTree = function (model, deltaTime, elapsed) {
  if (!model || !model.userData || !model.userData.petalPoints) return;
  var pts = model.userData.petalPoints;
  var meta = model.userData.petalMeta;
  var arr = pts.geometry.attributes.position.array;
  for (var i = 0, len = meta.length; i < len; i++) {
    var m = meta[i];
    var idx = i * 3;
    arr[idx + 1] -= m.fallSpeed * deltaTime;
    arr[idx] = m.baseX
      + Math.sin(elapsed * m.swayFreq + m.phase) * m.swayAmp
      + Math.sin(elapsed * m.swayFreq * 2.3 + m.phase * 1.7) * m.swayAmp * 0.3;
    if (arr[idx + 1] < 0.02) {
      arr[idx + 1] = m.resetY;
      m.baseX = (Math.random() - 0.5) * 7;
      arr[idx + 2] = (Math.random() - 0.5) * 7;
      m.phase = Math.random() * Math.PI * 2;
    }
  }
  pts.geometry.attributes.position.needsUpdate = true;
};