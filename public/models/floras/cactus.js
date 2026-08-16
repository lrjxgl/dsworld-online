window.SG = window.SG || {};

SG.FLORA_MODELS.register({
  id: 'cactus',
  name: '仙人掌',
  category: '植被森林',
  description: '高写实扁掌仙人掌：蜡质表皮 + 结构化刺座 + 有机分叉 + PBR材质',
  use: '沙漠场景 · 近景装饰 · 写实渲染',
  flat: false,

  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();

    // =========================================================
    //  1. PBR 材质定义（蜡质植物表皮）
    // =========================================================
    var skinMat = new THREE.MeshStandardMaterial({
      color: 0x4a8c3f,
      roughness: 0.65,
      metalness: 0.0,
      flatShading: false
    });
    
    // 老茎颜色略深、更粗糙
    var trunkMat = new THREE.MeshStandardMaterial({
      color: 0x3b6e30,
      roughness: 0.8,
      metalness: 0.0
    });

    var spineMat = new THREE.MeshStandardMaterial({
      color: 0xf0e6d0,
      roughness: 0.9,
      metalness: 0.0
    });

    var flowerMat = new THREE.MeshStandardMaterial({
      color: 0xe84393,
      roughness: 0.4,
      metalness: 0.0,
      emissive: 0x330011,
      emissiveIntensity: 0.1
    });

    var _dummy = new THREE.Object3D();

    // =========================================================
    //  2. 工具函数：生成不规则掌片几何体
    // =========================================================
    function createPadGeometry(radius, segments) {
      // 基础椭球
      var geo = new THREE.SphereGeometry(radius, segments, segments);
      var pos = geo.attributes.position;
      
      for (var i = 0; i < pos.count; i++) {
        var x = pos.getX(i);
        var y = pos.getY(i);
        var z = pos.getZ(i);

        // 压扁成掌片形状
        var scaleY = 1.3; 
        var scaleZ = 0.28; 
        
        // 添加有机噪声：让表面不平整
        var noise = (Math.sin(x * 12.0) * Math.cos(y * 8.0) * Math.sin(z * 15.0)) * 0.03 * radius;
        
        // 边缘减薄效果
        var dist = Math.sqrt(x*x + y*y) / radius;
        var edgeThin = 1.0 - Math.pow(dist, 3) * 0.3;

        pos.setXYZ(i, 
          x + noise, 
          y * scaleY + noise * 0.5, 
          z * scaleZ * edgeThin
        );
      }
      
      geo.computeVertexNormals();
      return geo;
    }

    // =========================================================
    //  3. 底部主干（带棱线的圆柱）
    // =========================================================
    var trunkH = 0.4 + Math.random() * 0.3;
    var trunkR = 0.10 + Math.random() * 0.03;
    
    // 使用较少分段数来暗示棱线
    var trunkGeo = new THREE.CylinderGeometry(trunkR * 0.85, trunkR, trunkH, 7, 4);
    var trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = trunkH / 2;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    g.add(trunk);

    // =========================================================
    //  4. 递归生长系统
    // =========================================================
    /**
     * @param parentGroup 父级容器
     * @param localPos    相对于父级的生长点
     * @param rotY        全局朝向
     * @param lean        向外倾斜角
     * @param padR        当前掌片半径
     * @param depth       当前深度
     * @param maxDepth    最大深度
     */
    function growPad(parentGroup, localPos, rotY, lean, padR, depth, maxDepth) {
      var padGroup = new THREE.Group();
      padGroup.position.copy(localPos);
      padGroup.rotation.y = rotY;
      padGroup.rotation.z = lean;
      parentGroup.add(padGroup);

      // -- 掌片本体 --
      var segs = depth === 0 ? 16 : 12;
      var padMesh = new THREE.Mesh(createPadGeometry(padR, segs), skinMat);
      padMesh.castShadow = true;
      padMesh.receiveShadow = true;
      padGroup.add(padMesh);

      // -- 结构化刺座 (Areoles) --
      // 真实仙人掌的刺沿螺旋线排列，且在掌片两面都有
      var spG = new THREE.ConeGeometry(0.008, 0.06 + Math.random() * 0.04, 4);
      var spineCount = 25 + Math.floor(padR * 40);
      var spineInst = new THREE.InstancedMesh(spG, spineMat, spineCount * 2); // 两面
      var idx = 0;
      var goldenAngle = Math.PI * (3 - Math.sqrt(5)); // 黄金角 ≈ 137.5°

      for (var side = -1; side <= 1; side += 2) {
        for (var s = 0; s < spineCount; s++) {
          var t = s / spineCount;
          var angle = s * goldenAngle;
          // 从中心向外扩散，密度内疏外密
          var r = padR * (0.15 + 0.85 * Math.sqrt(t));
          
          var sx = Math.cos(angle) * r;
          var sy = Math.sin(angle) * r * 1.3; // 匹配掌片纵向拉伸
          var sz = side * padR * 0.28 * (1 - Math.pow(r/padR, 3)); // 贴合扁平表面

          _dummy.position.set(sx, sy, sz);
          
          // 刺的方向：大致垂直于表面，略带随机偏移
          _dummy.lookAt(sx * 2, sy * 2, sz * 3 * side);
          _dummy.rotateX(Math.PI / 2); // ConeGeometry默认朝上，需校正
          
          // 微小随机旋转增加自然感
          _dummy.rotateZ((Math.random() - 0.5) * 0.3);
          
          var sc = 0.7 + Math.random() * 0.6;
          _dummy.scale.set(sc, sc, sc);
          _dummy.updateMatrix();
          
          if (idx < spineCount * 2) {
            spineInst.setMatrixAt(idx++, _dummy.matrix);
          }
        }
      }
      spineInst.instanceMatrix.needsUpdate = true;
      spineInst.castShadow = true;
      padGroup.add(spineInst);

      // -- 递归子叶 --
      if (depth >= maxDepth) {
        // 顶层有概率开花
        if (Math.random() < 0.35) addFlower(padGroup, padR);
        return;
      }

      var childCount = 1 + Math.floor(Math.random() * 2.3); // 1~3个子叶
      for (var c = 0; c < childCount; c++) {
        var childR = padR * (0.6 + Math.random() * 0.2);
        var childRotOffset = (Math.random() - 0.5) * 1.2;
        var childLean = lean + (0.15 + Math.random() * 0.35) * (Math.random() < 0.5 ? 1 : -1);
        
        // 子叶从父叶顶部区域长出，而非精确顶端
        var attachY = padR * (0.9 + Math.random() * 0.3);
        var attachX = (Math.random() - 0.5) * padR * 0.3;
        
        var childLocalPos = new THREE.Vector3(attachX, attachY, 0);
        
        growPad(padGroup, childLocalPos, rotY + childRotOffset, childLean, childR, depth + 1, maxDepth);
      }
    }

    // =========================================================
    //  5. 花朵生成
    // =========================================================
    function addFlower(parentPadGroup, padR) {
      var fg = new THREE.Group();
      fg.position.set(0, padR * 1.15, 0);
      
      // 花萼
      var calyx = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.035, 0.04, 6),
        skinMat
      );
      fg.add(calyx);

      // 花瓣
      var petalGeo = new THREE.ConeGeometry(0.035, 0.1, 5);
      var petalCount = 7 + Math.floor(Math.random() * 4);
      for (var p = 0; p < petalCount; p++) {
        var pa = (p / petalCount) * Math.PI * 2 + Math.random() * 0.2;
        var petal = new THREE.Mesh(petalGeo, flowerMat);
        var pr = 0.03 + Math.random() * 0.015;
        petal.position.set(Math.cos(pa) * pr, 0.04, Math.sin(pa) * pr);
        petal.rotation.set(Math.cos(pa) * 0.8, 0, Math.sin(pa) * 0.8);
        var ps = 0.8 + Math.random() * 0.4;
        petal.scale.set(ps, ps, ps);
        fg.add(petal);
      }
      
      parentPadGroup.add(fg);
    }

    // =========================================================
    //  6. 初始化生长
    // =========================================================
    var baseCount = 2 + Math.floor(Math.random() * 2);
    for (var b = 0; b < baseCount; b++) {
      var bA = (b / baseCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.6;
      var initR = trunkR * (1.0 + Math.random() * 0.3);
      var startPos = new THREE.Vector3(
        Math.cos(bA) * trunkR * 0.4,
        trunkH * 0.95,
        Math.sin(bA) * trunkR * 0.4
      );
      growPad(g, startPos, bA, 0.2 + Math.random() * 0.25, initR, 0, 3);
    }

    return g;
  }
});