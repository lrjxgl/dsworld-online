window.SG = window.SG || {};

SG.FLORA_MODELS.register({
  id: 'peach_tree',
  name: '桃花树',
  category: '植被森林',
  description: '写实风格盛花期桃树，虬曲老干 + 密集花簇 + 飘落花瓣',
  use: '春季/桃花林场景 · 装饰树',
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
    // 桃花核心色：深粉（花心）→ 浅粉（花瓣边缘）
    var blossomDeepMat = new THREE.MeshLambertMaterial({
      color: 0xe0607a
    });
    var blossomLightMat = new THREE.MeshLambertMaterial({
      color: 0xf7b8c8
    });
    var blossomWhiteMat = new THREE.MeshLambertMaterial({
      color: 0xfce4ec
    });
    var petalMat = new THREE.MeshBasicMaterial({
      color: 0xfacdd6, transparent: true, opacity: 0.75, side: THREE.DoubleSide
    });
    var leafMat = new THREE.MeshLambertMaterial({
      color: 0x5a8a3c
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
    //  3. 递归分支系统（桃树特征：短粗+急弯+多分叉）
    // =========================================================
    var branchEndpoints = []; // 收集末端枝条位置，用于挂花簇

    function growBranch(parent, origin, dir, length, radius, depth, maxDepth) {
      // 桃树枝干比一般树更粗短
      var segLen = length * (0.8 + Math.random() * 0.4);
      var endRadius = radius * (depth < maxDepth - 1 ? 0.6 : 0.3);

      // 创建枝段（用锥体模拟自然 taper）
      var geo = new THREE.CylinderGeometry(endRadius, radius, segLen, 5, 1);
      geo.translate(0, segLen / 2, 0); // 原点移到基部
      var mesh = new THREE.Mesh(geo, barkMat);
      mesh.position.copy(origin);

      // 计算朝向：将默认Y轴对齐到dir方向
      var axis = new THREE.Vector3(0, 1, 0);
      var quat = new THREE.Quaternion().setFromUnitVectors(axis, dir.clone().normalize());
      mesh.quaternion.copy(quat);
      parent.add(mesh);

      // 末端世界坐标
      var endPos = origin.clone().add(dir.clone().normalize().multiplyScalar(segLen));

      if (depth >= maxDepth) {
        branchEndpoints.push(endPos.clone());
        return;
      }

      // 桃树分叉特征：2-4个分叉，角度较大（60°-100°），带随机扭转
      var forks = depth === 0 ? 3 : (2 + Math.floor(Math.random() * 2));
      for (var f = 0; f < forks; f++) {
        var spreadAngle = (Math.PI / 3) + Math.random() * (Math.PI / 4); // 60°~105°
        var twistAngle = (f / forks) * Math.PI * 2 + (Math.random() - 0.5) * 0.8;

        // 在垂直于当前方向的平面上旋转
        var perpAxis = new THREE.Vector3(
          Math.cos(twistAngle), 0, Math.sin(twistAngle)
        ).applyQuaternion(quat).normalize();

        var newDir = dir.clone().normalize()
          .applyAxisAngle(perpAxis, spreadAngle)
          .add(new THREE.Vector3(
            (Math.random() - 0.5) * 0.3,
            Math.random() * 0.2, // 桃树枝略向上扬
            (Math.random() - 0.5) * 0.3
          )).normalize();

        var newLen = length * (0.6 + Math.random() * 0.2);
        var newRad = endRadius * (0.7 + Math.random() * 0.3);

        growBranch(parent, endPos, newDir, newLen, newRad, depth + 1, maxDepth);
      }
    }

    // 主干起始
    var trunkHeight = 2.5 + Math.random() * 1.0;
    var trunkRadius = 0.35 + Math.random() * 0.1;
    var trunkDir = new THREE.Vector3(
      (Math.random() - 0.5) * 0.15,
      1,
      (Math.random() - 0.5) * 0.15
    ).normalize();

    growBranch(g, new THREE.Vector3(0, 0, 0), trunkDir, trunkHeight, trunkRadius, 0, 4);

    // =========================================================
    //  4. 花簇生成（桃树核心：花贴枝、密集成团、深浅交错）
    // =========================================================
    var blossomMats = [blossomDeepMat, blossomLightMat, blossomWhiteMat];

    branchEndpoints.forEach(function (pos) {
      // 每个末端生成一个花簇（8-18朵小花聚合）
      var clusterSize = 8 + Math.floor(Math.random() * 10);
      var clusterGroup = new THREE.Group();
      clusterGroup.position.copy(pos);

      for (var b = 0; b < clusterSize; b++) {
        // 花朵用扁球体模拟五瓣展开形态
        var flowerGeo = new THREE.IcosahedronGeometry(0.12 + Math.random() * 0.1, 0);
        var matChoice = blossomMats[Math.floor(Math.random() * blossomMats.length)];
        var flower = new THREE.Mesh(flowerGeo, matChoice);

        // 花簇内随机分布，呈球形蓬松感
        var theta = Math.random() * Math.PI * 2;
        var phi = Math.acos(2 * Math.random() - 1);
        var r = 0.15 + Math.random() * 0.35;
        flower.position.set(
          r * Math.sin(phi) * Math.cos(theta),
          r * Math.sin(phi) * Math.sin(theta),
          r * Math.cos(phi)
        );

        // 每朵花轻微随机缩放，避免整齐感
        var s = 0.7 + Math.random() * 0.6;
        flower.scale.set(s, s * 0.6, s); // 压扁模拟花瓣展开
        flower.rotation.set(Math.random(), Math.random(), Math.random());

        clusterGroup.add(flower);
      }

      // 偶尔添加少量嫩叶（盛花期叶少但不为零）
      if (Math.random() > 0.6) {
        var leaf = addMesh(clusterGroup,
          new THREE.ConeGeometry(0.08, 0.3, 4), leafMat,
          (Math.random() - 0.5) * 0.3, -0.1, (Math.random() - 0.5) * 0.3,
          0.5, Math.random() * Math.PI, 0, 1, 1, 0.5
        );
      }

      g.add(clusterGroup);
    });

    // =========================================================
    //  5. 飘落花瓣粒子（营造"盛开"氛围感）
    // =========================================================
    var fallingPetals = new THREE.Group();
    var petalGeo = new THREE.PlaneGeometry(0.08, 0.12);

    for (var p = 0; p < 60; p++) {
      var petal = new THREE.Mesh(petalGeo, petalMat);

      // 分布在树冠范围内
      var px = (Math.random() - 0.5) * 5;
      var py = 1 + Math.random() * 5;
      var pz = (Math.random() - 0.5) * 5;
      petal.position.set(px, py, pz);

      // 随机朝向模拟飘落姿态
      petal.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      );

      var ps = 0.6 + Math.random() * 0.8;
      petal.scale.setScalar(ps);

      // 存储动画参数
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
      var groundPetal = addMesh(g, petalGeo, petalMat,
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
SG.FLORA_MODELS.animatePeachTree = function (model, deltaTime, elapsed) {
  if (!model || !model.userData || !model.userData.fallingPetals) return;

  model.userData.fallingPetals.children.forEach(function (petal) {
    var ud = petal.userData;

    // 下落
    petal.position.y -= ud.fallSpeed * deltaTime;

    // 水平摇摆
    petal.position.x = ud.baseX + Math.sin(elapsed * ud.swayFreq + ud.phase) * ud.swayAmp;

    // 自转
    petal.rotation.x += ud.rotSpeed * deltaTime;
    petal.rotation.z += ud.rotSpeed * 0.7 * deltaTime;

    // 落地后重置到顶部，循环飘落
    if (petal.position.y < 0.05) {
      petal.position.y = ud.resetY;
      ud.baseX = (Math.random() - 0.5) * 5;
      petal.position.z = (Math.random() - 0.5) * 5;
      ud.phase = Math.random() * Math.PI * 2;
    }
  });
};