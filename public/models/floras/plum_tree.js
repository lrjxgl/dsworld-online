window.SG = window.SG || {};

SG.FLORA_MODELS.register({
  id: 'plum_tree',
  name: '李花树',
  category: '植被森林',
  description: '高性能写实李花树（InstancedMesh + 合并几何体）',
  use: '早春/李树林场景 · 装饰树',
  flat: false,

  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();

    // =========================================================
    //  1. 材质（全局仅3种）
    // =========================================================
    var barkMat = new THREE.MeshStandardMaterial({
      color: 0x5c4033, roughness: 0.9, flatShading: true
    });
    var blossomMat = new THREE.MeshLambertMaterial({
      color: 0xfafafa
    });
    var leafMat = new THREE.MeshLambertMaterial({
      color: 0x6a9e48, side: THREE.DoubleSide
    });

    // =========================================================
    //  2. 辅助
    // =========================================================
    var _v3a = new THREE.Vector3();
    var _v3b = new THREE.Vector3();
    var _quat = new THREE.Quaternion();
    var _up = new THREE.Vector3(0, 1, 0);
    var _dummy = new THREE.Object3D();

    // =========================================================
    //  3. 递归生成枝条 → 收集数据而非创建Mesh
    // =========================================================
    var branchData = [];   // {start, end, radiusStart, radiusEnd}
    var endpoints = [];    // Vector3[]

    function collectBranch(origin, dir, length, radius, depth, maxDepth) {
      var segLen = length * (0.85 + Math.random() * 0.3);
      var endRadius = radius * (depth < maxDepth - 1 ? 0.55 : 0.25);
      var endPos = _v3a.copy(origin).add(
        _v3b.copy(dir).normalize().multiplyScalar(segLen)
      ).clone();

      branchData.push({
        start: origin.clone(),
        end: endPos.clone(),
        r0: radius,
        r1: endRadius
      });

      if (depth >= maxDepth) {
        endpoints.push(endPos.clone());
        return;
      }

      var forks = depth === 0 ? 4 : (3 + Math.floor(Math.random() * 2));
      var quat = _quat.setFromUnitVectors(_up, dir.clone().normalize());

      for (var f = 0; f < forks; f++) {
        var spread = Math.PI / 4.5 + Math.random() * (Math.PI / 5);
        var twist = (f / forks) * Math.PI * 2 + (Math.random() - 0.5) * 0.6;
        var perp = _v3b.set(Math.cos(twist), 0, Math.sin(twist))
          .applyQuaternion(quat).normalize();

        var newDir = dir.clone().normalize()
          .applyAxisAngle(perp, spread)
          .add(_v3b.set(
            (Math.random() - 0.5) * 0.2,
            0.15 + Math.random() * 0.25,
            (Math.random() - 0.5) * 0.2
          )).normalize();

        collectBranch(
          endPos, newDir,
          length * (0.65 + Math.random() * 0.2),
          endRadius * (0.6 + Math.random() * 0.25),
          depth + 1, maxDepth
        );
      }
    }

    var trunkH = 3.0 + Math.random() * 1.2;
    var trunkR = 0.25 + Math.random() * 0.08;
    collectBranch(
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3((Math.random() - 0.5) * 0.1, 1, (Math.random() - 0.5) * 0.1).normalize(),
      trunkH, trunkR, 0, 5
    );

    // =========================================================
    //  4. ★ 合并所有枝条为单个几何体（1 Draw Call）★
    // =========================================================
    var mergedBranchGeo = new THREE.BufferGeometry();
    var positions = [];
    var normals = [];
    var indices = [];
    var vertOffset = 0;

    var cylTemplate = new THREE.CylinderGeometry(1, 1, 1, 5, 1);
    var tPos = cylTemplate.attributes.position;
    var tNorm = cylTemplate.attributes.normal;
    var tIdx = cylTemplate.index;

    branchData.forEach(function (b) {
      var dir = _v3a.subVectors(b.end, b.start);
      var len = dir.length();
      dir.normalize();
      var q = _quat.setFromUnitVectors(_up, dir);
      var mid = _v3b.addVectors(b.start, b.end).multiplyScalar(0.5);

      for (var i = 0; i < tPos.count; i++) {
        var x = tPos.getX(i);
        var y = tPos.getY(i); // -0.5 ~ 0.5
        var z = tPos.getZ(i);

        // 沿Y轴缩放长度，XZ平面插值半径
        var t = y + 0.5; // 0~1
        var r = b.r0 + (b.r1 - b.r0) * t;
        var lx = x * r;
        var ly = y * len;
        var lz = z * r;

        // 旋转+平移
        _v3a.set(lx, ly, lz).applyQuaternion(q).add(mid);
        positions.push(_v3a.x, _v3a.y, _v3a.z);

        _v3a.set(tNorm.getX(i), tNorm.getY(i), tNorm.getZ(i)).applyQuaternion(q);
        normals.push(_v3a.x, _v3a.y, _v3a.z);
      }

      for (var j = 0; j < tIdx.count; j++) {
        indices.push(tIdx.getX(j) + vertOffset);
      }
      vertOffset += tPos.count;
    });

    mergedBranchGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    mergedBranchGeo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    mergedBranchGeo.setIndex(indices);
    g.add(new THREE.Mesh(mergedBranchGeo, barkMat));
    cylTemplate.dispose();

    // =========================================================
    //  5. ★ InstancedMesh 花朵（1 Draw Call）★
    // =========================================================
    var flowerGeo = new THREE.IcosahedronGeometry(0.08, 0);
    var totalFlowers = 0;
    var flowerTransforms = []; // 预计算所有实例变换

    endpoints.forEach(function (pos) {
      var count = 12 + Math.floor(Math.random() * 14);
      for (var b = 0; b < count; b++) {
        var theta = Math.random() * Math.PI * 2;
        var phi = Math.acos(2 * Math.random() - 1);
        var r = 0.1 + Math.random() * 0.25;
        var s = 0.6 + Math.random() * 0.5;

        flowerTransforms.push({
          px: pos.x + r * Math.sin(phi) * Math.cos(theta),
          py: pos.y + r * Math.sin(phi) * Math.sin(theta),
          pz: pos.z + r * Math.cos(phi),
          sx: s, sy: s * 0.5, sz: s,
          rx: Math.random() * Math.PI,
          ry: Math.random() * Math.PI,
          rz: Math.random() * Math.PI
        });
        totalFlowers++;
      }
    });

    var flowerInstances = new THREE.InstancedMesh(flowerGeo, blossomMat, totalFlowers);
    flowerTransforms.forEach(function (ft, i) {
      _dummy.position.set(ft.px, ft.py, ft.pz);
      _dummy.rotation.set(ft.rx, ft.ry, ft.rz);
      _dummy.scale.set(ft.sx, ft.sy, ft.sz);
      _dummy.updateMatrix();
      flowerInstances.setMatrixAt(i, _dummy.matrix);
    });
    flowerInstances.instanceMatrix.needsUpdate = true;
    g.add(flowerInstances);

    // =========================================================
    //  6. ★ InstancedMesh 叶片（1 Draw Call）★
    // =========================================================
    var leafGeo = new THREE.PlaneGeometry(0.12, 0.22);
    var totalLeaves = 0;
    var leafTransforms = [];

    endpoints.forEach(function (pos) {
      var lc = 2 + Math.floor(Math.random() * 3);
      for (var l = 0; l < lc; l++) {
        var la = Math.random() * Math.PI * 2;
        var lr = 0.15 + Math.random() * 0.2;
        leafTransforms.push({
          px: pos.x + Math.cos(la) * lr,
          py: pos.y - 0.05 + Math.random() * 0.15,
          pz: pos.z + Math.sin(la) * lr,
          rx: 0.3 + Math.random() * 0.5,
          ry: la,
          rz: (Math.random() - 0.5) * 0.3,
          sx: 0.8, sy: 1, sz: 0.4
        });
        totalLeaves++;
      }
    });

    var leafInstances = new THREE.InstancedMesh(leafGeo, leafMat, totalLeaves);
    leafTransforms.forEach(function (lt, i) {
      _dummy.position.set(lt.px, lt.py, lt.pz);
      _dummy.rotation.set(lt.rx, lt.ry, lt.rz);
      _dummy.scale.set(lt.sx, lt.sy, lt.sz);
      _dummy.updateMatrix();
      leafInstances.setMatrixAt(i, _dummy.matrix);
    });
    leafInstances.instanceMatrix.needsUpdate = true;
    g.add(leafInstances);

    // =========================================================
    //  7. ★ Points 飘落花瓣（1 Draw Call，替代80个Mesh）★
    // =========================================================
    var petalCount = 120;
    var petalPositions = new Float32Array(petalCount * 3);
    var petalMeta = []; // 动画参数

    for (var p = 0; p < petalCount; p++) {
      petalPositions[p * 3]     = (Math.random() - 0.5) * 5.5;
      petalPositions[p * 3 + 1] = 1.5 + Math.random() * 5;
      petalPositions[p * 3 + 2] = (Math.random() - 0.5) * 5.5;

      petalMeta.push({
        fallSpeed: 0.12 + Math.random() * 0.25,
        swayAmp: 0.5 + Math.random() * 0.7,
        swayFreq: 0.8 + Math.random() * 1.5,
        phase: Math.random() * Math.PI * 2,
        baseX: petalPositions[p * 3],
        resetY: 5.5 + Math.random() * 2
      });
    }

    var petalPointsGeo = new THREE.BufferGeometry();
    petalPointsGeo.setAttribute('position', new THREE.BufferAttribute(petalPositions, 3));

    var petalPointsMat = new THREE.PointsMaterial({
      color: 0xfcfcfa,
      size: 0.12,
      transparent: true,
      opacity: 0.7,
      sizeAttenuation: true,
      depthWrite: false
    });

    var petalPoints = new THREE.Points(petalPointsGeo, petalPointsMat);
    g.add(petalPoints);

    g.userData.petalPoints = petalPoints;
    g.userData.petalMeta = petalMeta;

    // =========================================================
    //  8. 地面落花也用 Points（1 Draw Call）
    // =========================================================
    var groundCount = 40;
    var gndPos = new Float32Array(groundCount * 3);
    for (var gi = 0; gi < groundCount; gi++) {
      gndPos[gi * 3]     = (Math.random() - 0.5) * 4.5;
      gndPos[gi * 3 + 1] = 0.02;
      gndPos[gi * 3 + 2] = (Math.random() - 0.5) * 4.5;
    }
    var gndGeo = new THREE.BufferGeometry();
    gndGeo.setAttribute('position', new THREE.BufferAttribute(gndPos, 3));
    var gndMat = new THREE.PointsMaterial({
      color: 0xe8ddd0, size: 0.1, transparent: true,
      opacity: 0.5, sizeAttenuation: true, depthWrite: false
    });
    g.add(new THREE.Points(gndGeo, gndMat));

    return g;
  }
});

// =============================================================
//  ★ 高性能花瓣动画（仅更新BufferAttribute，零GC）★
// =============================================================
SG.FLORA_MODELS.animatePlumTree = function (model, deltaTime, elapsed) {
  if (!model || !model.userData || !model.userData.petalPoints) return;

  var points = model.userData.petalPoints;
  var meta = model.userData.petalMeta;
  var posAttr = points.geometry.attributes.position;
  var arr = posAttr.array;

  for (var i = 0, len = meta.length; i < len; i++) {
    var m = meta[i];
    var idx = i * 3;

    arr[idx + 1] -= m.fallSpeed * deltaTime;
    arr[idx] = m.baseX + Math.sin(elapsed * m.swayFreq + m.phase) * m.swayAmp;

    if (arr[idx + 1] < 0.03) {
      arr[idx + 1] = m.resetY;
      m.baseX = (Math.random() - 0.5) * 5.5;
      arr[idx + 2] = (Math.random() - 0.5) * 5.5;
      m.phase = Math.random() * Math.PI * 2;
    }
  }

  posAttr.needsUpdate = true;
};