window.SG = window.SG || {};

SG.FLORA_MODELS.register({
  id: 'coconut_tree',
  name: '椰子树',
  category: '植被森林',
  description: '写实椰子树：弯曲高干 + 顶部羽状椰叶 + 椰果',
  use: '沙滩/热带海岛场景 · 装饰树',
  flat: false,

  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();

    var trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b5230, roughness: 0.95, flatShading: true });
    var frondMat = new THREE.MeshLambertMaterial({ color: 0x3f8f2f, side: THREE.DoubleSide });
    var frondDarkMat = new THREE.MeshLambertMaterial({ color: 0x2f7a24, side: THREE.DoubleSide });
    var nutMat = new THREE.MeshLambertMaterial({ color: 0x5a3a1c });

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
    //  1. 弯曲主干（分段并略微倾斜，模拟椰树弯干）
    // =========================================================
    var trunkSegs = [];
    var H = 3.6 + Math.random() * 1.0;
    var R = 0.18;
    var prev = new THREE.Vector3(0, 0, 0);
    var lean = new THREE.Vector3((Math.random() - 0.5) * 0.5, 1, (Math.random() - 0.5) * 0.5).normalize();
    var segs = 6;
    for (var s = 0; s < segs; s++) {
      var p0 = prev.clone();
      var next = p0.clone().add(lean.clone().multiplyScalar(H / segs));
      trunkSegs.push({ start: p0, end: next, r0: R * (1 - s / segs * 0.5), r1: R * (1 - (s + 1) / segs * 0.5) });
      prev = next;
    }
    g.add(new THREE.Mesh(buildMergedCylinders(cylTemplate, trunkSegs), trunkMat));
    var topPos = prev.clone();

    // =========================================================
    //  2. 顶部羽状椰叶（8-10 片弧形下垂 + 小叶Instanced）
    // =========================================================
    var frondSegs = [];
    var leafTransforms = [];
    var leafCount = 0;
    var frondCount = 8 + Math.floor(Math.random() * 3);

    for (var f = 0; f < frondCount; f++) {
      var a = (f / frondCount) * Math.PI * 2 + Math.random() * 0.4;
      var len = 1.5 + Math.random() * 0.7;
      var down = 0.4 + Math.random() * 0.5; // 下垂程度
      var pts = [];
      var fsegs = 8;
      for (var s2 = 0; s2 <= fsegs; s2++) {
        var k = s2 / fsegs;
        var rad = len * k;
        pts.push(new THREE.Vector3(
          topPos.x + Math.cos(a) * rad,
          topPos.y - down * k * k,
          topPos.z + Math.sin(a) * rad
        ));
      }
      for (var s3 = 0; s3 < fsegs; s3++) {
        var r0 = 0.05 * (1 - s3 / fsegs * 0.8);
        frondSegs.push({ start: pts[s3], end: pts[s3 + 1], r0: r0, r1: r0 * 0.3 });
      }
      // 沿羽叶排布小叶片（两侧对生，模拟羽状复叶）
      for (var s4 = 1; s4 < fsegs; s4++) {
        var lp = pts[s4];
        var lc = 2;
        for (var l = 0; l < lc; l++) {
          leafTransforms.push({
            px: lp.x, py: lp.y, pz: lp.z,
            rx: 0.3 + Math.random() * 0.5,
            ry: a + (l === 0 ? -0.5 : 0.5) + (Math.random() - 0.5) * 0.4,
            rz: (Math.random() - 0.5) * 0.3,
            sx: 0.8 + Math.random() * 0.6,
            dark: Math.random() < 0.4
          });
          leafCount++;
        }
      }
    }
    g.add(new THREE.Mesh(buildMergedCylinders(cylTemplate, frondSegs), frondMat));

    var leafGeo = new THREE.PlaneGeometry(0.06, 0.34); // 狭长羽叶
    if (leafCount > 0) {
      var leafInst = new THREE.InstancedMesh(leafGeo, frondMat, leafCount);
      leafInst.setColorAt(0, new THREE.Color(frondMat.color));
      leafTransforms.forEach(function (lt, i) {
        _dummy.position.set(lt.px, lt.py, lt.pz);
        _dummy.rotation.set(lt.rx, lt.ry, lt.rz);
        _dummy.scale.set(lt.sx, 1, 0.5);
        _dummy.updateMatrix();
        leafInst.setMatrixAt(i, _dummy.matrix);
        if (lt.dark) leafInst.setColorAt(i, new THREE.Color(frondDarkMat.color));
      });
      leafInst.instanceMatrix.needsUpdate = true;
      if (leafInst.instanceColor) leafInst.instanceColor.needsUpdate = true;
      g.add(leafInst);
    }

    // =========================================================
    //  3. 椰果：顶部一簇褐色圆果
    // =========================================================
    var nutGeo = new THREE.SphereGeometry(0.12, 7, 6);
    var nutCount = 3 + Math.floor(Math.random() * 3);
    for (var n = 0; n < nutCount; n++) {
      var na = Math.random() * Math.PI * 2;
      var nut = new THREE.Mesh(nutGeo, nutMat);
      nut.position.set(topPos.x + Math.cos(na) * 0.16, topPos.y - 0.1 + Math.random() * 0.15, topPos.z + Math.sin(na) * 0.16);
      nut.scale.set(1, 0.9, 1);
      g.add(nut);
    }

    // 地面落椰果
    if (Math.random() < 0.5) {
      var gnut = new THREE.Mesh(new THREE.SphereGeometry(0.12, 7, 6), nutMat);
      gnut.position.set((Math.random() - 0.5) * 1.2, 0.12, (Math.random() - 0.5) * 1.2);
      gnut.rotation.set(Math.random() * Math.PI, 0, 0);
      g.add(gnut);
    }

    cylTemplate.dispose();
    return g;
  }
});
