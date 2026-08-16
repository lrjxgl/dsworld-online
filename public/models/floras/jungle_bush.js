window.SG = window.SG || {};

SG.FLORA_MODELS.register({
  id: 'jungle_bush',
  name: '丛林灌木',
  category: '植被森林',
  description: '写实低矮灌丛：密集叶片簇 + 细枝 + 少量红色浆果',
  use: '4关密林 · 大片森林边缘',
  flat: false,

  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();

    // =========================================================
    //  1. 材质定义
    // =========================================================
    var branchMat = new THREE.MeshStandardMaterial({
      color: 0x4a3a22, roughness: 0.95, flatShading: true
    });
    // 叶片：深浅三种绿增强层次
    var leafMat = new THREE.MeshLambertMaterial({ color: 0x3d7a2c, side: THREE.DoubleSide });
    var leafMidMat = new THREE.MeshLambertMaterial({ color: 0x2f6a22, side: THREE.DoubleSide });
    var leafDarkMat = new THREE.MeshLambertMaterial({ color: 0x23551a, side: THREE.DoubleSide });
    var berryMat = new THREE.MeshLambertMaterial({ color: 0xc2252e });
    var berryLightMat = new THREE.MeshLambertMaterial({ color: 0xdd4450 });

    // =========================================================
    //  2. 辅助工具
    // =========================================================
    var _dummy = new THREE.Object3D();
    var leafMats = [leafMat, leafMidMat, leafDarkMat];

    // =========================================================
    //  3. 细枝：从中心向四周伸展的低矮小枝（撑起灌木轮廓）
    // =========================================================
    var twigCount = 8 + Math.floor(Math.random() * 5);
    for (var t = 0; t < twigCount; t++) {
      var a = Math.random() * Math.PI * 2;
      var r = 0.25 + Math.random() * 0.35;
      var len = 0.35 + Math.random() * 0.5;
      var endX = Math.cos(a) * r;
      var endZ = Math.sin(a) * r;
      var endY = 0.1 + Math.random() * 0.4;

      var geo = new THREE.CylinderGeometry(0.015, 0.03, len, 4);
      var m = new THREE.Mesh(geo, branchMat);
      m.position.set(endX * 0.5, 0, endZ * 0.5);
      m.lookAt(new THREE.Vector3(endX, endY, endZ));
      g.add(m);
    }

    // =========================================================
    //  4. ★ InstancedMesh 密集叶片（形成蓬松、圆润但不规则的灌木团）★
    // =========================================================
    var leafGeo = new THREE.PlaneGeometry(0.12, 0.16);
    var leafCount = 220 + Math.floor(Math.random() * 120);
    var leafInstances = new THREE.InstancedMesh(leafGeo, leafMat, leafCount);
    leafInstances.setColorAt(0, new THREE.Color(leafMat.color));

    // 灌木总体轮廓：扁椭球（低矮、圆润、边缘下垂）
    var baseR = 0.55 + Math.random() * 0.25;
    var baseH = 0.45 + Math.random() * 0.2;

    for (var i = 0; i < leafCount; i++) {
      // 球内随机点（偏底部密集、顶部略稀疏，形成自然蓬松感）
      var theta = Math.random() * Math.PI * 2;
      var r = Math.pow(Math.random(), 0.6) * baseR;
      // 扁椭球：底部贴地，向上收拢
      var h = baseH * (1 - r / baseR) * (0.4 + Math.random() * 0.6);
      var px = Math.cos(theta) * r;
      var pz = Math.sin(theta) * r;
      var py = 0.03 + h * (0.7 + Math.random() * 0.5);

      _dummy.position.set(px, py, pz);
      // 叶片朝外略倾斜，模拟向光生长
      _dummy.rotation.set(
        (Math.random() - 0.3) * 0.6,
        theta + (Math.random() - 0.5) * 1.2,
        (Math.random() - 0.5) * 0.6
      );
      var s = 0.7 + Math.random() * 0.6;
      _dummy.scale.set(s, s, 0.5);
      _dummy.updateMatrix();
      leafInstances.setMatrixAt(i, _dummy.matrix);
      leafInstances.setColorAt(i, new THREE.Color(leafMats[Math.floor(Math.random() * 3)].color));
    }
    leafInstances.instanceMatrix.needsUpdate = true;
    if (leafInstances.instanceColor) leafInstances.instanceColor.needsUpdate = true;
    g.add(leafInstances);

    // =========================================================
    //  5. 红色浆果：稀疏点缀在叶片间
    // =========================================================
    var berryCount = 6 + Math.floor(Math.random() * 8);
    var berryGeo = new THREE.SphereGeometry(0.045, 6, 5);
    for (var b = 0; b < berryCount; b++) {
      var ba = Math.random() * Math.PI * 2;
      var br = 0.2 + Math.random() * 0.5;
      var bh = 0.15 + Math.random() * 0.35;
      var berry = new THREE.Mesh(berryGeo, Math.random() < 0.5 ? berryMat : berryLightMat);
      berry.position.set(Math.cos(ba) * br, bh, Math.sin(ba) * br);
      berry.scale.set(1, 1 + Math.random() * 0.3, 1);
      g.add(berry);
    }

    return g;
  }
});
