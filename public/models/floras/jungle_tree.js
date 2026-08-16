window.SG = window.SG || {};

SG.FLORA_MODELS.register({
  id: 'jungle_tree',
  name: '丛林树',
  category: '植被森林',
  description: '写实热带阔叶树：高直树干 + 多层宽大叶片 + 气根/垂藤 + 落叶',
  use: '4关×12密林 · 5关×15丛林 · 水关大片森林',
  flat: false,

  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();

    // =========================================================
    //  1. 材质定义
    // =========================================================
    var barkMat = new THREE.MeshStandardMaterial({
      color: 0x4a3820, roughness: 0.95, flatShading: true
    });
    // 阔叶：深浅两种绿 + 少量黄绿嫩叶
    var leafMat = new THREE.MeshLambertMaterial({ color: 0x2f7a2a, side: THREE.DoubleSide });
    var leafDarkMat = new THREE.MeshLambertMaterial({ color: 0x24601f, side: THREE.DoubleSide });
    var leafYellowMat = new THREE.MeshLambertMaterial({ color: 0x7fae3a, side: THREE.DoubleSide });
    var vineMat = new THREE.MeshLambertMaterial({ color: 0x5a7a34 });

    // =========================================================
    //  2. 辅助工具
    // =========================================================
    var _v3a = new THREE.Vector3();
    var _v3b = new THREE.Vector3();
    var _quat = new THREE.Quaternion();
    var _up = new THREE.Vector3(0, 1, 0);
    var _dummy = new THREE.Object3D();
    var leafMats = [leafMat, leafDarkMat, leafYellowMat];

    function buildMergedCylinders(cylTemplate, segList) {
      var tPos = cylTemplate.attributes.position;
      var tNorm = cylTemplate.attributes.normal;
      var tIdx = cylTemplate.index;
      var positions = [], normals = [], indices = [], vertOffset = 0;

      segList.forEach(function (b) {
        var dir = _v3a.subVectors(b.end, b.start);
        var len = dir.length() || 0.001;
        dir.normalize();
        var q = _quat.setFromUnitVectors(_up, dir);
        var mid = _v3b.addVectors(b.start, b.end).multiplyScalar(0.5);

        for (var i = 0; i < tPos.count; i++) {
          var x = tPos.getX(i), y = tPos.getY(i), z = tPos.getZ(i);
          var t = y + 0.5;
          var r = b.r0 + (b.r1 - b.r0) * t;
          _v3a.set(x * r, y * len, z * r).applyQuaternion(q).add(mid);
          positions.push(_v3a.x, _v3a.y, _v3a.z);
          _v3a.set(tNorm.getX(i), tNorm.getY(i), tNorm.getZ(i)).applyQuaternion(q);
          normals.push(_v3a.x, _v3a.y, _v3a.z);
        }
        for (var j = 0; j < tIdx.count; j++) indices.push(tIdx.getX(j) + vertOffset);
        vertOffset += tPos.count;
      });

      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
      geo.setIndex(indices);
      return geo;
    }

    // =========================================================
    //  3. 树干 + 分枝：递归生成（高直、上层才分叉）
    // =========================================================
    var trunkSegs = [];
    var crownPts = []; // 挂叶的树冠点位

    function growBranch(origin, dir, length, radius, depth, maxDepth) {
      var segLen = length * (0.85 + Math.random() * 0.3);
      var endRadius = radius * (depth < maxDepth - 1 ? 0.6 : 0.25);
      var endPos = _v3a.copy(origin).add(
        _v3b.copy(dir).normalize().multiplyScalar(segLen)
      ).clone();

      trunkSegs.push({ start: origin.clone(), end: endPos.clone(), r0: radius, r1: endRadius });

      if (depth >= maxDepth) { crownPts.push(endPos.clone()); return; }

      // 主干部基本笔直，靠近顶部才大量分叉
      var forks = depth === 0 ? 2 : (2 + Math.floor(Math.random() * 3));
      var quat = _quat.setFromUnitVectors(_up, dir.clone().normalize());

      for (var f = 0; f < forks; f++) {
        var spread = (Math.PI / 4) + Math.random() * (Math.PI / 4);
        var twist = (f / forks) * Math.PI * 2 + (Math.random() - 0.5) * 0.9;
        var perp = _v3b.set(Math.cos(twist), 0, Math.sin(twist)).applyQuaternion(quat).normalize();
        var newDir = dir.clone().normalize()
          .applyAxisAngle(perp, spread)
          .add(_v3b.set((Math.random() - 0.5) * 0.25, 0.2 + Math.random() * 0.35, (Math.random() - 0.5) * 0.25))
          .normalize();
        growBranch(endPos, newDir,
          length * (0.55 + Math.random() * 0.25),
          endRadius * (0.6 + Math.random() * 0.35),
          depth + 1, maxDepth);
      }
    }

    var trunkH = 3.2 + Math.random() * 1.2;   // 丛林树高直
    var trunkR = 0.32 + Math.random() * 0.12;
    growBranch(new THREE.Vector3(0, 0, 0),
      new THREE.Vector3((Math.random() - 0.5) * 0.1, 1, (Math.random() - 0.5) * 0.1).normalize(),
      trunkH, trunkR, 0, 4);

    // =========================================================
    //  4. 合并树干几何体（1 Draw Call）
    // =========================================================
    var cylTemplate = new THREE.CylinderGeometry(1, 1, 1, 5, 1);
    g.add(new THREE.Mesh(buildMergedCylinders(cylTemplate, trunkSegs), barkMat));

    // =========================================================
    //  5. ★ InstancedMesh 阔叶（1 Draw Call，宽大叶片铺满树冠）★
    // =========================================================
    var leafGeo = new THREE.IcosahedronGeometry(0.16, 0); // 椭圆扁叶基形
    var leafCount = 0;
    var leafTransforms = [];

    crownPts.forEach(function (pos) {
      var lc = 5 + Math.floor(Math.random() * 5);
      for (var l = 0; l < lc; l++) {
        var la = Math.random() * Math.PI * 2;
        var lr = 0.15 + Math.random() * 0.5;
        var lu = 0.3 + Math.random() * 0.8;
        leafTransforms.push({
          px: pos.x + Math.cos(la) * lr,
          py: pos.y + lu,
          pz: pos.z + Math.sin(la) * lr,
          rx: (Math.random() - 0.5) * 0.6,
          ry: la,
          rz: (Math.random() - 0.5) * 0.5,
          sx: 0.9 + Math.random() * 1.0,
          mat: leafMats[Math.floor(Math.random() * 3)]
        });
        leafCount++;
      }
    });

    // 顶部罗盘状大叶（阔叶树特征：顶部向四周展开的大叶片）
    var topLeaves = 7;
    for (var tl = 0; tl < topLeaves; tl++) {
      var ta = (tl / topLeaves) * Math.PI * 2 + Math.random() * 0.4;
      leafTransforms.push({
        px: Math.cos(ta) * (0.7 + Math.random() * 0.4),
        py: trunkH + 1.2 + Math.random() * 0.6,
        pz: Math.sin(ta) * (0.7 + Math.random() * 0.4),
        rx: 0.6 + Math.random() * 0.5,
        ry: ta,
        rz: (Math.random() - 0.5) * 0.4,
        sx: 1.4 + Math.random() * 0.8,
        mat: leafMats[Math.floor(Math.random() * 3)]
      });
      leafCount++;
    }

    if (leafCount > 0) {
      var leafInstances = new THREE.InstancedMesh(leafGeo, leafMat, leafCount);
      leafInstances.setColorAt(0, new THREE.Color(leafMat.color));
      leafTransforms.forEach(function (lt, i) {
        _dummy.position.set(lt.px, lt.py, lt.pz);
        _dummy.rotation.set(lt.rx, lt.ry, lt.rz);
        _dummy.scale.set(lt.sx, lt.sx * 0.55, lt.sx * 0.7); // 压扁成宽大叶片
        _dummy.updateMatrix();
        leafInstances.setMatrixAt(i, _dummy.matrix);
        leafInstances.setColorAt(i, new THREE.Color(lt.mat.color));
      });
      leafInstances.instanceMatrix.needsUpdate = true;
      if (leafInstances.instanceColor) leafInstances.instanceColor.needsUpdate = true;
      g.add(leafInstances);
    }

    // =========================================================
    //  6. 垂藤/气根（丛林特征）：数条下垂藤条
    // =========================================================
    var vineCount = 6 + Math.floor(Math.random() * 6);
    var vineSegs = [];
    for (var v = 0; v < vineCount; v++) {
      var va = Math.random() * Math.PI * 2;
      var vr = 0.4 + Math.random() * 0.6;
      var startY = 1.5 + Math.random() * (trunkH * 0.6);
      var hang = 0.6 + Math.random() * 1.0;
      var segs = 5;
      var pts = [];
      for (var s = 0; s <= segs; s++) {
        var k = s / segs;
        pts.push(new THREE.Vector3(
          Math.cos(va) * vr + Math.sin(k * Math.PI) * 0.1,
          startY - hang * k,
          Math.sin(va) * vr + Math.cos(k * Math.PI) * 0.1
        ));
      }
      for (var s2 = 0; s2 < segs; s2++) {
        vineSegs.push({ start: pts[s2], end: pts[s2 + 1], r0: 0.02, r1: 0.008 });
      }
    }
    if (vineSegs.length > 0) {
      g.add(new THREE.Mesh(buildMergedCylinders(cylTemplate, vineSegs), vineMat));
    }
    cylTemplate.dispose();

    // =========================================================
    //  7. 地面落叶（1 Draw Call）
    // =========================================================
    var gndCount = 30;
    var gndPos = new Float32Array(gndCount * 3);
    for (var gi = 0; gi < gndCount; gi++) {
      gndPos[gi * 3]     = (Math.random() - 0.5) * 5;
      gndPos[gi * 3 + 1] = 0.02;
      gndPos[gi * 3 + 2] = (Math.random() - 0.5) * 5;
    }
    var gndGeo = new THREE.BufferGeometry();
    gndGeo.setAttribute('position', new THREE.BufferAttribute(gndPos, 3));
    g.add(new THREE.Points(gndGeo, new THREE.PointsMaterial({
      color: 0x6a9a3a, size: 0.1, transparent: true,
      opacity: 0.5, sizeAttenuation: true, depthWrite: false
    })));

    return g;
  }
});
