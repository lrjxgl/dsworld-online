window.SG = window.SG || {};

SG.FLORA_MODELS.register({
  id: 'banyan_tree',
  name: '大榕树',
  category: '植被森林',
  description: '写实大榕树：粗壮主干 + 宽阔浓荫树冠 + 大量下垂气根',
  use: '村庄/榕树场景 · 大树',
  flat: false,

  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();

    var barkMat = new THREE.MeshStandardMaterial({ color: 0x4a3820, roughness: 0.95 });
    var leafMat = new THREE.MeshLambertMaterial({ color: 0x2f7a2a, side: THREE.DoubleSide });
    var leafDarkMat = new THREE.MeshLambertMaterial({ color: 0x24601f, side: THREE.DoubleSide });
    var rootMat = new THREE.MeshLambertMaterial({ color: 0x5a4426 });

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

    var cylTemplate = new THREE.CylinderGeometry(1, 1, 1, 6, 1);

    // =========================================================
    //  1. 粗壮主干 + 宽阔横展枝（榕树冠大而平展）
    // =========================================================
    var trunkSegs = [];
    var crownPts = [];
    var H = 4.2 + Math.random() * 0.9;   // 主干更高
    var R = 0.55 + Math.random() * 0.15; // 更粗

    function growBranch(origin, dir, length, radius, depth, maxDepth) {
      var segLen = length * (0.8 + Math.random() * 0.3);
      var endRadius = radius * (depth < maxDepth - 1 ? 0.6 : 0.3);
      var endPos = _v3a.copy(origin).add(_v3b.copy(dir).normalize().multiplyScalar(segLen)).clone();
      trunkSegs.push({ start: origin.clone(), end: endPos.clone(), r0: radius, r1: endRadius });
      if (depth >= maxDepth) { crownPts.push(endPos.clone()); return; }
      // 分支更多：主干分 3，其后分 4~5
      var forks = depth === 0 ? 3 : (4 + Math.floor(Math.random() * 2));
      var quat = _quat.setFromUnitVectors(_up, dir.clone().normalize());
      for (var f = 0; f < forks; f++) {
        // 榕树分枝趋平（横向伸展）
        var spread = (Math.PI / 2.6) + Math.random() * (Math.PI / 4);
        var twist = (f / forks) * Math.PI * 2 + (Math.random() - 0.5) * 0.8;
        var perp = _v3b.set(Math.cos(twist), 0, Math.sin(twist)).applyQuaternion(quat).normalize();
        var newDir = dir.clone().normalize()
          .applyAxisAngle(perp, spread)
          .add(_v3b.set((Math.random() - 0.5) * 0.3, 0.05 + Math.random() * 0.2, (Math.random() - 0.5) * 0.3))
          .normalize();
        growBranch(endPos, newDir, length * (0.55 + Math.random() * 0.25), endRadius * (0.6 + Math.random() * 0.35), depth + 1, maxDepth);
      }
    }
    growBranch(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1, 0), H, R, 0, 5);
    g.add(new THREE.Mesh(buildMergedCylinders(cylTemplate, trunkSegs), barkMat));

    // =========================================================
    //  2. 浓密阔叶树冠（InstancedMesh）
    // =========================================================
    var leafGeo = new THREE.IcosahedronGeometry(0.15, 0);
    var leafCount = 0;
    var leafTransforms = [];
    crownPts.forEach(function (pos) {
      var lc = 6 + Math.floor(Math.random() * 6);
      for (var l = 0; l < lc; l++) {
        var la = Math.random() * Math.PI * 2;
        var lr = 0.2 + Math.random() * 0.9;
        var lu = 0.2 + Math.random() * 1.0;
        leafTransforms.push({
          px: pos.x + Math.cos(la) * lr,
          py: pos.y + lu,
          pz: pos.z + Math.sin(la) * lr,
          rx: (Math.random() - 0.5) * 0.6,
          ry: la,
          rz: (Math.random() - 0.5) * 0.5,
          sx: 1.0 + Math.random() * 0.9,
          dark: Math.random() < 0.4
        });
        leafCount++;
      }
    });
    if (leafCount > 0) {
      var leafInst = new THREE.InstancedMesh(leafGeo, leafMat, leafCount);
      leafInst.setColorAt(0, new THREE.Color(leafMat.color));
      leafTransforms.forEach(function (lt, i) {
        _dummy.position.set(lt.px, lt.py, lt.pz);
        _dummy.rotation.set(lt.rx, lt.ry, lt.rz);
        _dummy.scale.set(lt.sx, lt.sx * 0.6, lt.sx * 0.75);
        _dummy.updateMatrix();
        leafInst.setMatrixAt(i, _dummy.matrix);
        if (lt.dark) leafInst.setColorAt(i, new THREE.Color(leafDarkMat.color));
      });
      leafInst.instanceMatrix.needsUpdate = true;
      if (leafInst.instanceColor) leafInst.instanceColor.needsUpdate = true;
      g.add(leafInst);
    }

    // =========================================================
    //  3. 下垂气根（榕树标志性特征：从大枝垂下到接近地面）
    // =========================================================
    var rootCount = 18 + Math.floor(Math.random() * 10);
    var rootSegs = [];
    for (var v = 0; v < rootCount; v++) {
      var va = Math.random() * Math.PI * 2;
      var vr = 0.5 + Math.random() * 1.4;
      var startY = 1.0 + Math.random() * (H * 0.7);
      var hang = 0.8 + Math.random() * 1.2;
      var segs = 6;
      var pts = [];
      for (var s = 0; s <= segs; s++) {
        var k = s / segs;
        pts.push(new THREE.Vector3(
          Math.cos(va) * vr + Math.sin(k * Math.PI) * 0.12,
          startY - hang * k,
          Math.sin(va) * vr + Math.cos(k * Math.PI) * 0.12
        ));
      }
      for (var s2 = 0; s2 < segs; s2++) {
        var rr = 0.022 * (1 - s2 / segs * 0.7);
        rootSegs.push({ start: pts[s2], end: pts[s2 + 1], r0: rr, r1: rr * 0.5 });
      }
    }
    if (rootSegs.length > 0) g.add(new THREE.Mesh(buildMergedCylinders(cylTemplate, rootSegs), rootMat));

    cylTemplate.dispose();
    return g;
  }
});
