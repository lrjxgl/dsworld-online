window.SG = window.SG || {};

SG.FLORA_MODELS.register({
  id: 'crabapple_tree',
  name: '海棠树',
  category: '植被森林',
  description: '写实海棠：虬曲老干 + 密集深粉海棠花簇 + 红嫩新叶 + 飘落花瓣',
  use: '海棠园/春季场景 · 装饰树',
  flat: false,

  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();

    // =========================================================
    //  1. 材质定义
    // =========================================================
    var barkMat = new THREE.MeshStandardMaterial({
      color: 0x4a3228, roughness: 0.95, flatShading: true
    });
    // 海棠花：深粉→玫红，花心深、边缘浅
    var blossomDeepMat = new THREE.MeshLambertMaterial({ color: 0xc94f7c });
    var blossomMat = new THREE.MeshLambertMaterial({ color: 0xe5759c });
    var blossomLightMat = new THREE.MeshLambertMaterial({ color: 0xf2a6bd });
    // 红嫩新叶（海棠春季新叶偏红）
    var leafRedMat = new THREE.MeshLambertMaterial({ color: 0xa3452f });
    var leafGreenMat = new THREE.MeshLambertMaterial({ color: 0x5f8a3c });
    var petalMat = new THREE.MeshBasicMaterial({
      color: 0xe68aa6, transparent: true, opacity: 0.75, side: THREE.DoubleSide
    });

    // =========================================================
    //  2. 辅助函数
    // =========================================================
    function addMesh(parent, geo, mat, x, y, z, rx, ry, rz, sx, sy, sz) {
      var m = new THREE.Mesh(geo, mat);
      m.position.set(x || 0, y || 0, z || 0);
      if (rx) m.rotation.x = rx;
      if (ry) m.rotation.y = ry;
      if (rz) m.rotation.z = rz;
      if (sx) m.scale.set(sx, sy || sx, sz || sx);
      parent.add(m);
      return m;
    }

    // =========================================================
    //  3. 递归分支系统（海棠特征：虬曲、多分叉、枝顶开花）
    // =========================================================
    var branchEndpoints = []; // 末端枝条位置，用于挂花簇

    function growBranch(parent, origin, dir, length, radius, depth, maxDepth) {
      var segLen = length * (0.8 + Math.random() * 0.4);
      var endRadius = radius * (depth < maxDepth - 1 ? 0.6 : 0.3);

      var geo = new THREE.CylinderGeometry(endRadius, radius, segLen, 5, 1);
      geo.translate(0, segLen / 2, 0);
      var mesh = new THREE.Mesh(geo, barkMat);
      mesh.position.copy(origin);

      var axis = new THREE.Vector3(0, 1, 0);
      var quat = new THREE.Quaternion().setFromUnitVectors(axis, dir.clone().normalize());
      mesh.quaternion.copy(quat);
      parent.add(mesh);

      var endPos = origin.clone().add(dir.clone().normalize().multiplyScalar(segLen));

      if (depth >= maxDepth) {
        branchEndpoints.push(endPos.clone());
        return;
      }

      // 海棠分叉较多、角度偏大，枝条略显曲折
      var forks = depth === 0 ? 3 : (3 + Math.floor(Math.random() * 2));
      for (var f = 0; f < forks; f++) {
        var spreadAngle = (Math.PI / 3.2) + Math.random() * (Math.PI / 4); // 56°~101°
        var twistAngle = (f / forks) * Math.PI * 2 + (Math.random() - 0.5) * 0.9;

        var perpAxis = new THREE.Vector3(
          Math.cos(twistAngle), 0, Math.sin(twistAngle)
        ).applyQuaternion(quat).normalize();

        var newDir = dir.clone().normalize()
          .applyAxisAngle(perpAxis, spreadAngle)
          .add(new THREE.Vector3(
            (Math.random() - 0.5) * 0.3,
            Math.random() * 0.2,
            (Math.random() - 0.5) * 0.3
          )).normalize();

        var newLen = length * (0.6 + Math.random() * 0.2);
        var newRad = endRadius * (0.7 + Math.random() * 0.3);

        growBranch(parent, endPos, newDir, newLen, newRad, depth + 1, maxDepth);
      }
    }

    // 主干起始（海棠树较高）
    var trunkHeight = 3.8 + Math.random() * 1.2;
    var trunkRadius = 0.3 + Math.random() * 0.1;
    var trunkDir = new THREE.Vector3(
      (Math.random() - 0.5) * 0.15, 1, (Math.random() - 0.5) * 0.15
    ).normalize();

    growBranch(g, new THREE.Vector3(0, 0, 0), trunkDir, trunkHeight, trunkRadius, 0, 4);

    // =========================================================
    //  4. 花簇生成（海棠核心：枝顶密集成团、深浅玫红交错）
    // =========================================================
    var blossomMats = [blossomDeepMat, blossomMat, blossomLightMat];

    branchEndpoints.forEach(function (pos) {
      // 每个末端生成一个花簇（10-20朵小花聚合，海棠比桃花更密）
      var clusterSize = 10 + Math.floor(Math.random() * 10);
      var clusterGroup = new THREE.Group();
      clusterGroup.position.copy(pos);

      for (var b = 0; b < clusterSize; b++) {
        var flowerGeo = new THREE.IcosahedronGeometry(0.11 + Math.random() * 0.1, 0);
        var matChoice = blossomMats[Math.floor(Math.random() * blossomMats.length)];
        var flower = new THREE.Mesh(flowerGeo, matChoice);

        var theta = Math.random() * Math.PI * 2;
        var phi = Math.acos(2 * Math.random() - 1);
        var r = 0.15 + Math.random() * 0.32;
        flower.position.set(
          r * Math.sin(phi) * Math.cos(theta),
          r * Math.sin(phi) * Math.sin(theta),
          r * Math.cos(phi)
        );

        var s = 0.7 + Math.random() * 0.6;
        flower.scale.set(s, s * 0.6, s);
        flower.rotation.set(Math.random(), Math.random(), Math.random());

        clusterGroup.add(flower);
      }

      // 花簇旁点缀红嫩新叶（海棠叶在花同期，带红晕）
      for (var l = 0; l < 3; l++) {
        var leafMatChoice = Math.random() < 0.6 ? leafRedMat : leafGreenMat;
        addMesh(clusterGroup,
          new THREE.ConeGeometry(0.07, 0.24, 4), leafMatChoice,
          (Math.random() - 0.5) * 0.35, -0.1 + Math.random() * 0.2, (Math.random() - 0.5) * 0.35,
          0.5, Math.random() * Math.PI, 0, 1, 1, 0.5
        );
      }

      g.add(clusterGroup);
    });

    // =========================================================
    //  5. 飘落花瓣粒子（营造"盛开"氛围感）
    // =========================================================
    var fallingPetals = new THREE.Group();
    var petalGeo = new THREE.PlaneGeometry(0.07, 0.11);

    for (var p = 0; p < 60; p++) {
      var petal = new THREE.Mesh(petalGeo, petalMat);

      var px = (Math.random() - 0.5) * 5;
      var py = 1 + Math.random() * 5;
      var pz = (Math.random() - 0.5) * 5;
      petal.position.set(px, py, pz);
      petal.rotation.set(
        Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI
      );

      var ps = 0.6 + Math.random() * 0.8;
      petal.scale.setScalar(ps);

      petal.userData = {
        fallSpeed: 0.2 + Math.random() * 0.4,
        swayAmp: 0.3 + Math.random() * 0.5,
        swayFreq: 1 + Math.random() * 2,
        rotSpeed: (Math.random() - 0.5) * 2,
        phase: Math.random() * Math.PI * 2,
        baseX: px,
        resetY: 5 + Math.random() * 2
      };

      fallingPetals.add(petal);
    }
    g.add(fallingPetals);
    g.userData.fallingPetals = fallingPetals;

    // =========================================================
    //  6. 地面落花点缀
    // =========================================================
    for (var gp = 0; gp < 25; gp++) {
      var gpx = (Math.random() - 0.5) * 4;
      var gpz = (Math.random() - 0.5) * 4;
      addMesh(g, petalGeo, petalMat,
        gpx, 0.02, gpz,
        -Math.PI / 2 + (Math.random() - 0.5) * 0.3,
        Math.random() * Math.PI, 0,
        0.5 + Math.random() * 0.5, 0.5 + Math.random() * 0.5, 1
      );
    }

    return g;
  }
});

// =============================================================
//  ★ 花瓣飘落动画驱动器（挂载到渲染循环）★
// =============================================================
SG.FLORA_MODELS.animateCrabappleTree = function (model, deltaTime, elapsed) {
  if (!model || !model.userData || !model.userData.fallingPetals) return;

  model.userData.fallingPetals.children.forEach(function (petal) {
    var ud = petal.userData;

    petal.position.y -= ud.fallSpeed * deltaTime;
    petal.position.x = ud.baseX + Math.sin(elapsed * ud.swayFreq + ud.phase) * ud.swayAmp;
    petal.rotation.x += ud.rotSpeed * deltaTime;
    petal.rotation.z += ud.rotSpeed * 0.7 * deltaTime;

    if (petal.position.y < 0.05) {
      petal.position.y = ud.resetY;
      ud.baseX = (Math.random() - 0.5) * 5;
      petal.position.z = (Math.random() - 0.5) * 5;
      ud.phase = Math.random() * Math.PI * 2;
    }
  });
};
