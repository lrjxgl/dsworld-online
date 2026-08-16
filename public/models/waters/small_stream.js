window.SG = window.SG || {};
SG.SYS_MODELS.register({
  id: 'small_stream',
  name: '小溪',
  category: '水面战船',
  description: '一条蜿蜒的小溪，溪边有草地、小石头，溪中央有露出水面的石头',
  use: 'AI生成素材',
  flat: false,
  fn: function(opts) {
    opts = opts || {};
    var g = new THREE.Group();

    function addMesh(parent, geo, mat, x, y, z, rx, ry, rz) {
      var m = new THREE.Mesh(geo, mat);
      m.position.set(x || 0, y || 0, z || 0);
      if (rx) m.rotation.x = rx;
      if (ry) m.rotation.y = ry;
      if (rz) m.rotation.z = rz;
      parent.add(m);
      return m;
    }

    // ========== 地面 ==========
    var groundMat = new THREE.MeshLambertMaterial({ color: 0x5a8f3c });
    addMesh(g, new THREE.PlaneGeometry(14, 10), groundMat, 0, -0.1, 0, -Math.PI / 2, 0, 0);

    var earthMat = new THREE.MeshLambertMaterial({ color: 0x4a7a2e });
    addMesh(g, new THREE.BoxGeometry(14, 0.2, 10), earthMat, 0, -0.2, 0);

    // ========== 溪流（河床 + 水体） ==========
    var bedMat = new THREE.MeshLambertMaterial({ color: 0x5a6b5a });
    var waterMat = new THREE.MeshLambertMaterial({
      color: 0x3a9cdb,
      transparent: true,
      opacity: 0.82
    });

    var streamSegments = [
      { x: -1.5, z: 3.0, ry: 0.25, w: 2.0, d: 3.0 },
      { x: 0.5, z: 0.5, ry: -0.2, w: 2.0, d: 3.0 },
      { x: -1.0, z: -2.0, ry: 0.22, w: 2.0, d: 3.0 },
      { x: 0.3, z: -3.8, ry: -0.15, w: 1.6, d: 1.8 }
    ];

    for (var i = 0; i < streamSegments.length; i++) {
      var seg = streamSegments[i];
      var bed = addMesh(g, new THREE.BoxGeometry(seg.w, 0.2, seg.d), bedMat, seg.x, -0.05, seg.z, 0, seg.ry, 0);
      var water = addMesh(g, new THREE.BoxGeometry(seg.w - 0.1, 0.15, seg.d - 0.1), waterMat, seg.x, 0.08, seg.z, 0, seg.ry, 0);
    }

    // ========== 溪边小石头 ==========
    var smallStoneMat = new THREE.MeshLambertMaterial({ color: 0x8a8078 });

    var smallStonePositions = [
      { x: -3.2, y: 0.1, z: 2.5, s: 0.3, sy: 0.7 },
      { x: 2.5, y: 0.08, z: 1.8, s: 0.22, sy: 0.7 },
      { x: 3.2, y: 0.1, z: -0.5, s: 0.28, sy: 0.65 },
      { x: -3.5, y: 0.08, z: -1.2, s: 0.2, sy: 0.7 },
      { x: 2.8, y: 0.09, z: 3.2, s: 0.25, sy: 0.68 },
      { x: -2.8, y: 0.08, z: -3.0, s: 0.22, sy: 0.7 }
    ];

    for (var si = 0; si < smallStonePositions.length; si++) {
      var s = smallStonePositions[si];
      var stone = new THREE.Mesh(new THREE.SphereGeometry(s.s, 6, 4), smallStoneMat);
      stone.position.set(s.x, s.y, s.z);
      stone.scale.set(1, s.sy, 0.85);
      g.add(stone);
    }

    // ========== 溪中大石头 ==========
    var bigStoneMat = new THREE.MeshLambertMaterial({ color: 0x6b6b5e });

    var bigStone1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65, 0), bigStoneMat);
    bigStone1.position.set(-0.8, 0.35, 1.8);
    bigStone1.scale.set(1.3, 0.85, 1.1);
    g.add(bigStone1);

    var bigStone2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5, 0), bigStoneMat);
    bigStone2.position.set(1.2, 0.28, -0.8);
    bigStone2.scale.set(1.1, 0.75, 0.9);
    g.add(bigStone2);

    var bigStone3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.4, 0), bigStoneMat);
    bigStone3.position.set(-0.5, 0.22, -1.8);
    bigStone3.scale.set(0.9, 0.7, 0.8);
    g.add(bigStone3);

    // 大石头周围的水花
    var foamMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.5
    });

    var foamOffsets = [
      [-0.8, 1.8], [-0.8, 1.3], [-0.5, 2.0],
      [1.2, -0.8], [1.2, -0.5], [0.9, -0.8],
      [-0.5, -1.8], [-0.5, -2.1], [-0.2, -1.8],
      [0.5, -1.5], [-0.3, 1.5], [0.8, 0.2]
    ];

    for (var fi = 0; fi < foamOffsets.length; fi++) {
      var f = foamOffsets[fi];
      var foam = new THREE.Mesh(new THREE.SphereGeometry(0.06, 4, 3), foamMat);
      foam.position.set(f[0], 0.13, f[1]);
      g.add(foam);
    }

    // ========== 溪边草地（小草丛） ==========
    var grassMat1 = new THREE.MeshLambertMaterial({ color: 0x3d7a1e });
    var grassMat2 = new THREE.MeshLambertMaterial({ color: 0x2d5a14 });

    var grassPositions = [
      // 溪流左侧
      [-3.5, 0.2, 3.5], [-3.8, 0.2, 3.0], [-3.2, 0.2, 2.0],
      [-3.8, 0.2, 1.0], [-3.5, 0.2, 0.0], [-3.2, 0.2, -1.0],
      [-3.8, 0.2, -2.0], [-3.5, 0.2, -3.0], [-3.0, 0.2, -3.5],
      // 溪流右侧
      [3.5, 0.2, 3.0], [3.8, 0.2, 2.0], [3.2, 0.2, 1.0],
      [3.8, 0.2, 0.0], [3.5, 0.2, -1.0], [3.2, 0.2, -2.0],
      [3.8, 0.2, -3.0], [3.0, 0.2, -3.5],
      // 溪流弯道处
      [0.5, 0.2, 3.8], [-0.5, 0.2, 3.5], [1.5, 0.2, 3.2],
      [2.0, 0.2, -2.5], [-2.0, 0.2, 2.5], [0.0, 0.2, -3.5]
    ];

    for (var gi = 0; gi < grassPositions.length; gi++) {
      var p = grassPositions[gi];
      var gm = gi % 2 === 0 ? grassMat1 : grassMat2;
      var grass = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.45, 4), gm);
      grass.position.set(p[0], p[1], p[2]);
      grass.rotation.x = (Math.random() - 0.5) * 0.3;
      grass.rotation.z = (Math.random() - 0.5) * 0.3;
      g.add(grass);
    }

    // ========== 小灌木 ==========
    var bushMat = new THREE.MeshLambertMaterial({ color: 0x2a6e1a });
    var bushPositions = [
      [-3.5, 0.3, 2.8],
      [3.2, 0.3, -1.5],
      [-2.8, 0.3, -2.5],
      [3.5, 0.3, 2.5]
    ];

    for (var bi = 0; bi < bushPositions.length; bi++) {
      var bp = bushPositions[bi];
      var bush = new THREE.Mesh(new THREE.SphereGeometry(0.35, 6, 4), bushMat);
      bush.position.set(bp[0], bp[1], bp[2]);
      bush.scale.set(1, 0.7, 0.8);
      g.add(bush);
    }

    return g;
  }
});