window.SG = window.SG || {};

SG.FLORA_MODELS.register({
  id: 'willow_tree',
  name: '垂柳树',
  category: '植被森林',
  description: '写实垂柳：粗壮短干 + 开阔圆冠 + 大量下垂细枝与狭长柳叶 + 随风摇曳',
  use: '水关/河岸场景 · 装饰树',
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
    // 垂枝（柳条）：黄绿色细枝
    var twigMat = new THREE.MeshLambertMaterial({ color: 0x6f8f3a });
    // 柳叶：狭长，深浅两种绿
    var leafMat = new THREE.MeshLambertMaterial({ color: 0x7ba94f, side: THREE.DoubleSide });
    var leafDarkMat = new THREE.MeshLambertMaterial({ color: 0x5f8a3a, side: THREE.DoubleSide });

    // =========================================================
    //  2. 辅助工具
    // =========================================================
    var _v3a = new THREE.Vector3();
    var _v3b = new THREE.Vector3();
    var _quat = new THREE.Quaternion();
    var _up = new THREE.Vector3(0, 1, 0);
    var _dummy = new THREE.Object3D();

    /** 用圆柱模板生成"一段由 start→end、半径 r0→r1 的锥形枝条"的合并几何数据 */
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
          var x = tPos.getX(i);
          var y = tPos.getY(i); // -0.5 ~ 0.5
          var z = tPos.getZ(i);
          var t = y + 0.5; // 0~1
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
    //  3. 树干 + 树冠：递归分叉（短粗干、开阔圆冠）
    // =========================================================
    var trunkSegs = [];
    var crownPts = []; // 树冠末端点位 → 用于挂垂枝

    function growBranch(origin, dir, length, radius, depth, maxDepth) {
      var segLen = length * (0.75 + Math.random() * 0.4);
      var endRadius = radius * (depth < maxDepth - 1 ? 0.6 : 0.25);
      var endPos = _v3a.copy(origin).add(
        _v3b.copy(dir).normalize().multiplyScalar(segLen)
      ).clone();

      trunkSegs.push({ start: origin.clone(), end: endPos.clone(), r0: radius, r1: endRadius });

      if (depth >= maxDepth) { crownPts.push(endPos.clone()); return; }

      var forks = depth === 0 ? 3 : (2 + Math.floor(Math.random() * 2));
      var quat = _quat.setFromUnitVectors(_up, dir.clone().normalize());

      for (var f = 0; f < forks; f++) {
        var spread = (Math.PI / 3.2) + Math.random() * (Math.PI / 4); // 开阔树冠
        var twist = (f / forks) * Math.PI * 2 + (Math.random() - 0.5) * 0.8;
        var perp = _v3b.set(Math.cos(twist), 0, Math.sin(twist)).applyQuaternion(quat).normalize();
        var newDir = dir.clone().normalize()
          .applyAxisAngle(perp, spread)
          .add(_v3b.set((Math.random() - 0.5) * 0.3, 0.15 + Math.random() * 0.3, (Math.random() - 0.5) * 0.3))
          .normalize();
        growBranch(endPos, newDir,
          length * (0.55 + Math.random() * 0.25),
          endRadius * (0.6 + Math.random() * 0.35),
          depth + 1, maxDepth);
      }
    }

    var trunkH = 1.6 + Math.random() * 0.7;   // 垂柳干短
    var trunkR = 0.3 + Math.random() * 0.1;
    growBranch(new THREE.Vector3(0, 0, 0),
      new THREE.Vector3((Math.random() - 0.5) * 0.12, 1, (Math.random() - 0.5) * 0.12).normalize(),
      trunkH, trunkR, 0, 3);

    // =========================================================
    //  4. 下垂柳条：每个树冠点生出 2-4 条长垂枝（自然下垂弧线）
    // =========================================================
    var twigSegs = [];
    var leafTransforms = [];
    var totalLeaves = 0;

    crownPts.forEach(function (p) {
      var nTwigs = 2 + Math.floor(Math.random() * 3);
      for (var w = 0; w < nTwigs; w++) {
        var a = Math.random() * Math.PI * 2;
        var hangLen = 1.1 + Math.random() * 1.1; // 垂枝长度
        var outAmp = 0.3 + Math.random() * 0.5;  // 外扩幅度
        var segs = 7;
        var outX = Math.cos(a) * outAmp;
        var outZ = Math.sin(a) * outAmp;

        var pts = [];
        for (var s = 0; s <= segs; s++) {
          var k = s / segs;
          // 外扩（渐增）→ 下落（加速）形成下垂弧
          var xz = k * 0.5;
          pts.push(new THREE.Vector3(
            p.x + outX * xz,
            p.y - hangLen * k * k,
            p.z + outZ * xz
          ));
        }

        for (var s2 = 0; s2 < segs; s2++) {
          var r0 = 0.028 * (1 - s2 / segs * 0.6);
          twigSegs.push({ start: pts[s2], end: pts[s2 + 1], r0: r0, r1: r0 * 0.35 });
        }

        // 沿垂枝挂狭长柳叶
        for (var s3 = 1; s3 < segs; s3++) {
          if (Math.random() > 0.55) continue;
          var lp = pts[s3];
          var lc = Math.random() < 0.4;
          leafTransforms.push({
            px: lp.x, py: lp.y, pz: lp.z,
            rx: 0.4 + Math.random() * 0.7,
            ry: Math.random() * Math.PI * 2,
            rz: (Math.random() - 0.5) * 0.6,
            sx: 0.7 + Math.random() * 0.7,
            dark: lc
          });
          totalLeaves++;
        }
      }
    });

    // =========================================================
    //  5. 合并几何体：树干（1 Draw Call）+ 垂枝（1 Draw Call）
    // =========================================================
    var cylTemplate = new THREE.CylinderGeometry(1, 1, 1, 5, 1);
    var trunkGeo = buildMergedCylinders(cylTemplate, trunkSegs);
    g.add(new THREE.Mesh(trunkGeo, barkMat));

    var twigGeo = buildMergedCylinders(cylTemplate, twigSegs);
    cylTemplate.dispose();
    var twigMesh = new THREE.Mesh(twigGeo, twigMat);

    // =========================================================
    //  6. 树冠 + 垂枝组（用于摇曳动画）
    // =========================================================
    var canopy = new THREE.Group();
    canopy.add(twigMesh);

    g.add(canopy);
    g.userData.canopy = canopy;
    g.userData.swing = { amp: 0.03 + Math.random() * 0.02, freq: 0.5 + Math.random() * 0.3, phase: Math.random() * Math.PI * 2 };

    // =========================================================
    //  7. ★ InstancedMesh 柳叶（1 Draw Call）★
    // =========================================================
    var leafGeo = new THREE.PlaneGeometry(0.035, 0.2); // 狭长柳叶
    if (totalLeaves > 0) {
      var leafInstances = new THREE.InstancedMesh(leafGeo, leafMat, totalLeaves);
      leafInstances.setColorAt(0, new THREE.Color(leafMat.color));
      leafTransforms.forEach(function (lt, i) {
        _dummy.position.set(lt.px, lt.py, lt.pz);
        _dummy.rotation.set(lt.rx, lt.ry, lt.rz);
        _dummy.scale.set(lt.sx, lt.sx * (lt.dark ? 1 : 1), 1);
        _dummy.updateMatrix();
        leafInstances.setMatrixAt(i, _dummy.matrix);
        if (lt.dark) leafInstances.setColorAt(i, new THREE.Color(leafDarkMat.color));
      });
      leafInstances.instanceMatrix.needsUpdate = true;
      if (leafInstances.instanceColor) leafInstances.instanceColor.needsUpdate = true;
      canopy.add(leafInstances);
    }

    // =========================================================
    //  8. 地面落柳叶（1 Draw Call）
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
      color: 0x7a9a4a, size: 0.09, transparent: true,
      opacity: 0.5, sizeAttenuation: true, depthWrite: false
    })));

    return g;
  }
});

// =============================================================
//  ★ 垂柳摇曳动画驱动器（树冠/垂枝轻微摆动）★
// =============================================================
SG.FLORA_MODELS.animateWillowTree = function (model, deltaTime, elapsed) {
  if (!model || !model.userData || !model.userData.canopy) return;
  var canopy = model.userData.canopy;
  var sw = model.userData.swing;
  var k = Math.sin(elapsed * sw.freq + sw.phase) * sw.amp;
  canopy.rotation.z = k;
  canopy.rotation.x = k * 0.6;
};
