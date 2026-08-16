window.SG = window.SG || {};

SG.FLORA_MODELS.register({
  id: 'apple_tree',
  name: '苹果树',
  category: '植被森林',
  description: '高性能写实苹果树，红果挂枝 + 浓密深绿叶冠 + 粗壮矮化树干',
  use: '果园/田园/秋季场景 · 装饰树',
  flat: false,

  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();

    // =========================================================
    //  1. 材质
    // =========================================================
    var barkMat = new THREE.MeshStandardMaterial({
      color: 0x5a4232, roughness: 0.92, flatShading: true
    });
    // 苹果：红色主体 + 高光模拟蜡质表皮
    var appleMat = new THREE.MeshStandardMaterial({
      color: 0xcc2222, roughness: 0.35, metalness: 0.05, flatShading: true
    });
    // 苹果顶部微黄（日照面）
    var appleHighlightMat = new THREE.MeshStandardMaterial({
      color: 0xe85535, roughness: 0.3, metalness: 0.05, flatShading: true
    });
    // 深绿叶片（苹果树叶色浓重）
    var leafMat = new THREE.MeshLambertMaterial({
      color: 0x3d7a2a, flatShading: true, side: THREE.DoubleSide
    });
    // 果梗
    var stemMat = new THREE.MeshLambertMaterial({
      color: 0x6b5030, flatShading: true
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
    //  ★ 3. 显式树干（粗壮矮化，苹果树特征）★
    // =========================================================
    var trunkHeight = 1.8 + Math.random() * 0.6;   // 苹果树偏矮
    var trunkRadiusBottom = 0.38 + Math.random() * 0.14;
    var trunkRadiusTop = trunkRadiusBottom * (0.5 + Math.random() * 0.12);

    var trunkSegments = 4;
    var trunkRadialSegs = 6;
    var trunkPositions = [], trunkNormals = [], trunkIndices = [];

    var bendX = (Math.random() - 0.5) * 0.2;
    var bendZ = (Math.random() - 0.5) * 0.2;
    var trunkCtrlPts = [];
    for (var ts = 0; ts <= trunkSegments; ts++) {
      var t = ts / trunkSegments;
      trunkCtrlPts.push(new THREE.Vector3(
        bendX * t * t,
        t * trunkHeight,
        bendZ * t * t
      ));
    }

    for (var ring = 0; ring <= trunkSegments; ring++) {
      var center = trunkCtrlPts[ring];
      var radius = trunkRadiusBottom + (trunkRadiusTop - trunkRadiusBottom) * (ring / trunkSegments);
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
        _v3b.set(lx, 0, lz).applyQuaternion(ringQuat).normalize();
        trunkNormals.push(_v3b.x, _v3b.y, _v3b.z);
      }
    }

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

    var trunkTopPos = trunkCtrlPts[trunkSegments].clone();

    // =========================================================
    //  4. 递归分支（苹果树：紧凑圆润树冠，分枝角度中等偏上）
    // =========================================================
    var branchData = [];
    var endpoints = [];

    function collectBranch(origin, dir, length, radius, depth, maxDepth) {
      var segLen = length * (0.8 + Math.random() * 0.4);
      var endRadius = radius * (depth < maxDepth - 1 ? 0.58 : 0.22);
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
      // 苹果树分叉：紧凑圆润，角度40°-70°，Y正偏保持饱满球形冠
      var forks = depth === 0 ? 4 : (2 + Math.floor(Math.random() * 2));
      var spreadMin = Math.PI / 4.5;  // ~40°
      var spreadMax = Math.PI / 2.5;  // ~72°
      var yBias = 0.05 + Math.random() * 0.1;

      for (var f = 0; f < forks; f++) {
        var spread = spreadMin + Math.random() * (spreadMax - spreadMin);
        var twist = (f / forks) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
        var perp = _v3b.set(Math.cos(twist), 0, Math.sin(twist))
          .applyQuaternion(quat).normalize();

        var newDir = dir.clone().normalize()
          .applyAxisAngle(perp, spread)
          .add(_v3b.set(
            (Math.random() - 0.5) * 0.15,
            yBias,
            (Math.random() - 0.5) * 0.15
          )).normalize();

        collectBranch(
          endPos, newDir,
          length * (0.65 + Math.random() * 0.15),
          endRadius * (0.62 + Math.random() * 0.2),
          depth + 1, maxDepth
        );
      }
    }

    var firstBranchLen = trunkHeight * 0.6 + Math.random() * 0.3;
    collectBranch(
      trunkTopPos,
      new THREE.Vector3((Math.random() - 0.5) * 0.1, 1, (Math.random() - 0.5) * 0.1).normalize(),
      firstBranchLen, trunkRadiusTop, 0, 4
    );

    // =========================================================
    //  5. 合并枝条（1 Draw Call）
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
    //  ★ 6. 苹果几何体（扁球+顶部凹陷，非简单Sphere）★
    // =========================================================
    function createAppleGeo() {
      // Lathe旋转体：苹果轮廓（扁球+顶底凹陷）
      var points = [];
      var segments = 8;
      for (var i = 0; i <= segments; i++) {
        var t = i / segments;              // 0→1 从底到顶
        var angle = t * Math.PI;           // 0→π
        var r = Math.sin(angle) * 0.12;    // 基础球形半径
        // 顶部和底部凹陷
        var indent = 1 - 0.3 * Math.pow(Math.sin(angle), 0.3);
        // 整体压扁（苹果非正球）
        r *= indent;
        var y = (Math.cos(angle) * 0.10);  // Y方向压缩
        points.push(new THREE.Vector2(Math.max(r, 0.001), y));
      }
      var geo = new THREE.LatheGeometry(points, 6);
      geo.computeVertexNormals();
      return geo;
    }

    var appleGeo = createAppleGeo();

    // =========================================================
    //  ★ 7. InstancedMesh 苹果（双材质分组 → 2 Draw Calls）★
    // =========================================================
    var appleTransforms = [];
    var appleMats = [appleMat, appleHighlightMat];

    endpoints.forEach(function (pos) {
      // 每个末端挂2-5个苹果，成簇下垂
      var count = 2 + Math.floor(Math.random() * 4);
      for (var a = 0; a < count; a++) {
        var theta = Math.random() * Math.PI * 2;
        var r = 0.08 + Math.random() * 0.18;
        // 苹果关键：向下垂悬，Y负偏移
        var py = pos.y - 0.08 - Math.random() * 0.15;
        var px = pos.x + Math.cos(theta) * r;
        var pz = pos.z + Math.sin(theta) * r;
        var scale = 0.8 + Math.random() * 0.4;

        appleTransforms.push({
          px: px, py: py, pz: pz,
          sx: scale, sy: scale * 0.9, sz: scale, // 略扁
          rx: (Math.random() - 0.5) * 0.3,
          ry: Math.random() * Math.PI * 2,
          rz: (Math.random() - 0.5) * 0.3,
          matIdx: Math.random() > 0.35 ? 0 : 1 // 65%纯红 35%带黄高光
        });
      }
    });

    var appleGroups = [[], []];
    appleTransforms.forEach(function (at) { appleGroups[at.matIdx].push(at); });

    appleGroups.forEach(function (grp, gi) {
      if (grp.length === 0) return;
      var inst = new THREE.InstancedMesh(appleGeo, appleMats[gi], grp.length);
      grp.forEach(function (at, i) {
        _dummy.position.set(at.px, at.py, at.pz);
        _dummy.rotation.set(at.rx, at.ry, at.rz);
        _dummy.scale.set(at.sx, at.sy, at.sz);
        _dummy.updateMatrix();
        inst.setMatrixAt(i, _dummy.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
      g.add(inst);
    });

    // =========================================================
    //  ★ 8. 果梗 InstancedMesh（1 Draw Call）★
    // =========================================================
    var stemGeo = new THREE.CylinderGeometry(0.006, 0.008, 0.08, 3);
    var stemInst = new THREE.InstancedMesh(stemGeo, stemMat, appleTransforms.length);
    appleTransforms.forEach(function (at, i) {
      _dummy.position.set(at.px, at.py + 0.09 * at.sy, at.pz);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.setScalar(1);
      _dummy.updateMatrix();
      stemInst.setMatrixAt(i, _dummy.matrix);
    });
    stemInst.instanceMatrix.needsUpdate = true;
    g.add(stemInst);

    // =========================================================
    //  ★ 9. 浓密叶片 InstancedMesh（1 Draw Call）★
    //     苹果树叶量远大于花树，覆盖整个树冠
    // =========================================================
    var leafGeo = new THREE.PlaneGeometry(0.14, 0.20);
    var totalLeaves = 0;
    var leafTransforms = [];

    // 不仅在末端，沿所有枝条中段也分布叶片
    branchData.forEach(function (b) {
      var mid = _v3a.addVectors(b.start, b.end).multiplyScalar(0.5);
      var dir = _v3b.subVectors(b.end, b.start).normalize();
      var leafCount = 3 + Math.floor(Math.random() * 4);
      for (var l = 0; l < leafCount; l++) {
        var offset = (Math.random() - 0.5) * 0.3;
        var la = Math.random() * Math.PI * 2;
        var lr = 0.1 + Math.random() * 0.2;
        leafTransforms.push({
          px: mid.x + Math.cos(la) * lr + dir.x * offset,
          py: mid.y + Math.sin(la) * lr * 0.5 + dir.y * offset,
          pz: mid.z + Math.sin(la) * lr + dir.z * offset,
          rx: 0.3 + Math.random() * 0.8,
          ry: la,
          rz: (Math.random() - 0.5) * 0.4,
          sx: 0.8 + Math.random() * 0.4,
          sy: 1, sz: 0.5
        });
        totalLeaves++;
      }
    });

    endpoints.forEach(function (pos) {
      var lc = 6 + Math.floor(Math.random() * 6);
      for (var l = 0; l < lc; l++) {
        var theta = Math.random() * Math.PI * 2;
        var phi = Math.acos(2 * Math.random() - 1);
        var r = 0.15 + Math.random() * 0.35;
        leafTransforms.push({
          px: pos.x + r * Math.sin(phi) * Math.cos(theta),
          py: pos.y + r * Math.sin(phi) * Math.sin(theta),
          pz: pos.z + r * Math.cos(phi),
          rx: Math.random() * Math.PI,
          ry: Math.random() * Math.PI,
          rz: Math.random() * Math.PI,
          sx: 0.7 + Math.random() * 0.5,
          sy: 1, sz: 0.5
        });
        totalLeaves++;
      }
    });

    var leafInst = new THREE.InstancedMesh(leafGeo, leafMat, totalLeaves);
    leafTransforms.forEach(function (lt, i) {
      _dummy.position.set(lt.px, lt.py, lt.pz);
      _dummy.rotation.set(lt.rx, lt.ry, lt.rz);
      _dummy.scale.set(lt.sx, lt.sy, lt.sz);
      _dummy.updateMatrix();
      leafInst.setMatrixAt(i, _dummy.matrix);
    });
    leafInst.instanceMatrix.needsUpdate = true;
    g.add(leafInst);

    // =========================================================
    //  10. 地面落果/落叶点缀（Points，1 Draw Call）
    // =========================================================
    var gndCount = 30;
    var gndPos = new Float32Array(gndCount * 3);
    var gndCol = new Float32Array(gndCount * 3);
    var _color = new THREE.Color();
    for (var gi = 0; gi < gndCount; gi++) {
      gndPos[gi * 3]     = (Math.random() - 0.5) * 4;
      gndPos[gi * 3 + 1] = 0.02;
      gndPos[gi * 3 + 2] = (Math.random() - 0.5) * 4;
      // 混合落果(红)和落叶(褐绿)
      if (Math.random() > 0.6) {
        _color.setHex(0x8b4513); // 落果褐红
      } else {
        _color.setHex(0x5a6e3a); // 落叶
      }
      gndCol[gi * 3]     = _color.r;
      gndCol[gi * 3 + 1] = _color.g;
      gndCol[gi * 3 + 2] = _color.b;
    }
    var gndGeo = new THREE.BufferGeometry();
    gndGeo.setAttribute('position', new THREE.BufferAttribute(gndPos, 3));
    gndGeo.setAttribute('color', new THREE.BufferAttribute(gndCol, 3));
    var gndMat = new THREE.PointsMaterial({
      size: 0.12, transparent: true, opacity: 0.5,
      sizeAttenuation: true, depthWrite: false, vertexColors: true
    });
    g.add(new THREE.Points(gndGeo, gndMat));

    return g;
  }
});