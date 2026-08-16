window.SG = window.SG || {};

SG.FLORA_MODELS.register({
  id: 'grapevine',
  name: '葡萄树',
  category: '植被森林',
  description: '写实葡萄藤：虬曲木质老藤 + 宽掌状叶 + 下垂浓密葡萄串',
  use: '果园/葡萄园场景 · 藤本植物',
  flat: false,

  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();

    var vineMat = new THREE.MeshStandardMaterial({ color: 0x5a3a20, roughness: 0.95 });
    var leafMat = new THREE.MeshLambertMaterial({ color: 0x4f8a2f, side: THREE.DoubleSide });
    var leafDarkMat = new THREE.MeshLambertMaterial({ color: 0x3d6e24, side: THREE.DoubleSide });
    var grapeMat = new THREE.MeshLambertMaterial({ color: 0x45225a });
    var grapeLightMat = new THREE.MeshLambertMaterial({ color: 0x6a3a8a });

    var _v3a = new THREE.Vector3();
    var _v3b = new THREE.Vector3();
    var _quat = new THREE.Quaternion();
    var _up = new THREE.Vector3(0, 1, 0);
    var _dummy = new THREE.Object3D();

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

    var cylTemplate = new THREE.CylinderGeometry(1, 1, 1, 5, 1);

    // =========================================================
    //  1. 虬曲老藤：粗壮木质主干 + 扭曲攀爬藤蔓
    // =========================================================
    var vineSegs = [];
    var caneTips = [];

    function growCane(origin, dir, length, radius, depth, maxDepth) {
      var segLen = length * (0.6 + Math.random() * 0.4);
      var endRadius = radius * (depth < maxDepth - 1 ? 0.7 : 0.4);
      var endPos = _v3a.copy(origin).add(_v3b.copy(dir).normalize().multiplyScalar(segLen)).clone();
      vineSegs.push({ start: origin.clone(), end: endPos.clone(), r0: radius, r1: endRadius });

      if (depth >= maxDepth) { caneTips.push(endPos.clone()); return; }

      var forks = depth === 0 ? (2 + Math.floor(Math.random() * 2)) : (2 + Math.floor(Math.random() * 2));
      var quat = _quat.setFromUnitVectors(_up, dir.clone().normalize());
      for (var f = 0; f < forks; f++) {
        // 葡萄藤蔓横向外扩、向上攀爬，带明显扭曲
        var spread = (Math.PI / 3) + Math.random() * (Math.PI / 3);
        var twist = (f / forks) * Math.PI * 2 + (Math.random() - 0.5) * 1.2;
        var perp = _v3b.set(Math.cos(twist), 0, Math.sin(twist)).applyQuaternion(quat).normalize();
        var newDir = dir.clone().normalize()
          .applyAxisAngle(perp, spread)
          .add(_v3b.set((Math.random() - 0.5) * 0.5, 0.25 + Math.random() * 0.3, (Math.random() - 0.5) * 0.5))
          .normalize();
        growCane(endPos, newDir, length * (0.6 + Math.random() * 0.3), endRadius, depth + 1, maxDepth);
      }
    }

    var totalH = 1.4 + Math.random() * 0.5;
    // 粗壮主干（竖直，底部粗）
    vineSegs.push({ start: new THREE.Vector3(0, 0, 0), end: new THREE.Vector3(0, totalH * 0.4, 0), r0: 0.13, r1: 0.08 });
    growCane(new THREE.Vector3(0, totalH * 0.4, 0),
      new THREE.Vector3(0.3, 1, 0.2).normalize(), totalH * 0.6, 0.08, 0, 3);

    g.add(new THREE.Mesh(buildMergedCylinders(cylTemplate, vineSegs), vineMat));

    // =========================================================
    //  2. 宽掌状叶：沿藤蔓末端分布（带叶柄）
    // =========================================================
    // 葡萄叶轮廓：宽掌状浅裂
    var leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.quadraticCurveTo(0.12, 0.05, 0.2, 0.02);
    leafShape.quadraticCurveTo(0.16, 0.14, 0.24, 0.2);
    leafShape.quadraticCurveTo(0.12, 0.2, 0.05, 0.3);
    leafShape.quadraticCurveTo(0, 0.2, -0.05, 0.3);
    leafShape.quadraticCurveTo(-0.12, 0.2, -0.24, 0.2);
    leafShape.quadraticCurveTo(-0.16, 0.14, -0.2, 0.02);
    leafShape.quadraticCurveTo(-0.12, 0.05, 0, 0);
    var leafGeo = new THREE.ShapeGeometry(leafShape);

    var leafCount = caneTips.length * (6 + Math.floor(Math.random() * 4));
    var leafInst = new THREE.InstancedMesh(leafGeo, leafMat, leafCount);
    leafInst.setColorAt(0, new THREE.Color(leafMat.color));
    var _c = new THREE.Color();
    for (var l = 0; l < leafCount; l++) {
      var tip = caneTips[Math.floor(Math.random() * caneTips.length)];
      var la = Math.random() * Math.PI * 2;
      var lr = 0.08 + Math.random() * 0.4;
      _dummy.position.set(tip.x + Math.cos(la) * lr, Math.max(0.02, tip.y + Math.random() * 0.2), tip.z + Math.sin(la) * lr);
      _dummy.rotation.set((Math.random() - 0.5) * 0.5, Math.random() * Math.PI, 0.25 + (Math.random() - 0.5) * 0.3);
      _dummy.scale.set(0.9 + Math.random() * 0.5, 0.9 + Math.random() * 0.5, 1);
      _dummy.updateMatrix();
      leafInst.setMatrixAt(l, _dummy.matrix);
      if (Math.random() < 0.45) _c.copy(leafDarkMat.color); else _c.copy(leafMat.color);
      leafInst.setColorAt(l, _c);
    }
    leafInst.instanceMatrix.needsUpdate = true;
    if (leafInst.instanceColor) leafInst.instanceColor.needsUpdate = true;
    g.add(leafInst);

    // =========================================================
    //  3. 葡萄串：从藤蔓末端向下垂挂的浓密果串（水滴形）
    // =========================================================
    var berryGeo = new THREE.SphereGeometry(0.05, 6, 5);
    var clusterCount = Math.max(2, Math.floor(caneTips.length / 2));
    var berryTransforms = [];
    var berryTotal = 0;
    for (var c = 0; c < clusterCount; c++) {
      var tip = caneTips[Math.floor(Math.random() * caneTips.length)];
      var cx = tip.x, cy = tip.y, cz = tip.z;
      var bunchH = 0.35 + Math.random() * 0.25;   // 串长（向下垂）
      var bunchR = 0.10 + Math.random() * 0.05;   // 最大半径
      var bunch = 18 + Math.floor(Math.random() * 12);
      for (var b = 0; b < bunch; b++) {
        // t 沿下垂方向；半径呈水滴形（中间鼓、两端收）
        var t = b / bunch;
        var rad = bunchR * Math.sin(Math.PI * (0.08 + t * 0.92)) * (0.7 + Math.random() * 0.6);
        var ba = Math.random() * Math.PI * 2;
        berryTransforms.push({
          px: cx + Math.cos(ba) * rad,
          py: cy - t * bunchH,
          pz: cz + Math.sin(ba) * rad,
          s: 0.85 + Math.random() * 0.5,
          light: Math.random() < 0.35
        });
        berryTotal++;
      }
    }
    if (berryTotal > 0) {
      var berryInst = new THREE.InstancedMesh(berryGeo, grapeMat, berryTotal);
      berryInst.setColorAt(0, new THREE.Color(grapeMat.color));
      berryTransforms.forEach(function (bt, i) {
        _dummy.position.set(bt.px, bt.py, bt.pz);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.set(bt.s, bt.s, bt.s);
        _dummy.updateMatrix();
        berryInst.setMatrixAt(i, _dummy.matrix);
        if (bt.light) _c.copy(grapeLightMat.color); else _c.copy(grapeMat.color);
        berryInst.setColorAt(i, _c);
      });
      berryInst.instanceMatrix.needsUpdate = true;
      if (berryInst.instanceColor) berryInst.instanceColor.needsUpdate = true;
      g.add(berryInst);
    }

    cylTemplate.dispose();
    return g;
  }
});
