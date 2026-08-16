/**
 * ============================================================
 *  用户素材：古风街巷（加宽加长版）
 * ============================================================
 *  设计思路：一条宽阔漫长的古代商业街，适合作为主街道场景
 *   - 路面宽度：5倍（10单位宽）
 *   - 街道长度：10倍（60单位长）
 *   - 两侧商铺间距拉大，更显气派
 *   - 灯笼、小摊、树木等元素数量相应增加
 * ============================================================
 */
window.SG = window.SG || {};

SG.USER_MODELS.register({
  id: 'ancient_street_wide',
  name: '古风街巷',
  category: '建筑设施',
  description: '宽阔漫长的古代商业街：路面宽10单位、长60单位，商铺林立，适合作为主街道场景。',
  use: '适用于大型场景中的主干道',
  flat: false,

  fn: function (opts) {
    opts = opts || {};
    var s = opts.scale || 1;
    var length = opts.length || 24; // 街巷长度（段数），原为6，现扩大4倍
    var g = new THREE.Group();

    // —— 材质定义 ——
    var roadMat = new THREE.MeshLambertMaterial({ color: 0x8a8a8a });     // 青石板
    var woodMat = new THREE.MeshLambertMaterial({ color: 0x6b3a20 });     // 红木
    var darkMat = new THREE.MeshLambertMaterial({ color: 0x4a2a12 });     // 深木
    var roofMat = new THREE.MeshLambertMaterial({ color: 0x2e6b3a });     // 绿瓦
    var wallMat = new THREE.MeshLambertMaterial({ color: 0xd4b896 });     // 土墙
    var clothMat = new THREE.MeshLambertMaterial({ color: 0xcc2233 });    // 红布/灯笼
    var goldMat = new THREE.MeshLambertMaterial({ color: 0xc9a227 });     // 金色装饰
    var leafMat = new THREE.MeshLambertMaterial({ color: 0x3a8a3a });     // 树叶
    var signMat = new THREE.MeshLambertMaterial({ color: 0xf5deb3 });     // 招牌底色
    var stallMat = new THREE.MeshLambertMaterial({ color: 0x8b6b4a });    // 小摊木色

    // —— 1. 路面（青石板）- 宽度扩大5倍，长度扩大10倍 ——
    var roadWidth = 10;  // 原为2，扩大5倍
    var roadLength = length * 2.5; // 原为length*2.5，现在length扩大4倍
    
    var road = new THREE.Mesh(
      new THREE.BoxGeometry(roadLength, 0.1, roadWidth),
      roadMat
    );
    road.position.y = -0.05;
    g.add(road);

    // 石板缝装饰线（横向）
    for (var i = 0; i < length * 8; i++) {
      var line = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, 0.02, roadWidth - 0.2),
        new THREE.MeshLambertMaterial({ color: 0x666666 })
      );
      line.position.set(-roadLength/2 + i * 0.625 + 0.3125, 0.02, 0);
      g.add(line);
    }

    // 石板缝装饰线（纵向）
    for (var j = 0; j < 6; j++) {
      var lineV = new THREE.Mesh(
        new THREE.BoxGeometry(roadLength - 0.2, 0.02, 0.03),
        new THREE.MeshLambertMaterial({ color: 0x666666 })
      );
      lineV.position.set(0, 0.02, -roadWidth/2 + j * (roadWidth/5) + roadWidth/10);
      g.add(lineV);
    }

    // —— 2. 两侧商铺（间距拉大，数量增加） ——
    var shopSpacing = 2.0; // 原为2.5，略微缩小让商铺更密集
    var shopWidth = 1.8;  // 原为2.0，略微缩小
    
    for (var side = -1; side <= 1; side += 2) {
      for (var j = 0; j < length; j++) {
        var xPos = -roadLength/2 + j * shopSpacing + shopSpacing/2;
        
        // 商铺主体
        var shopGroup = new THREE.Group();
        
        // 墙壁（加高）
        var wall = new THREE.Mesh(
          new THREE.BoxGeometry(shopWidth, 2.0, 0.1),
          wallMat
        );
        wall.position.set(0, 1.05, side * (roadWidth/2 - 0.3));
        shopGroup.add(wall);

        // 木柱（两侧，加粗加高）
        for (var k = -1; k <= 1; k += 2) {
          var pillar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.1, 2.0, 6),
            woodMat
          );
          pillar.position.set(k * (shopWidth/2 - 0.1), 1.05, side * (roadWidth/2 - 0.2));
          shopGroup.add(pillar);
        }

        // 屋顶（单面坡，加大）
        var roof = new THREE.Mesh(
          new THREE.CylinderGeometry(1.4, 0.4, 0.4, 4),
          roofMat
        );
        roof.rotation.z = side * 0.35;
        roof.position.set(0, 2.1, side * (roadWidth/2 - 0.1));
        shopGroup.add(roof);

        // 屋顶延伸
        var roofExtend = new THREE.Mesh(
          new THREE.BoxGeometry(shopWidth + 0.4, 0.12, 0.6),
          roofMat
        );
        roofExtend.position.set(0, 1.95, side * (roadWidth/2 - 0.45));
        shopGroup.add(roofExtend);

        // 招牌（加大）
        var sign = new THREE.Mesh(
          new THREE.BoxGeometry(1.0, 0.4, 0.05),
          signMat
        );
        sign.position.set(0, 1.7, side * (roadWidth/2 - 0.25));
        shopGroup.add(sign);

        // 招牌字（更多）
        for (var si = 0; si < 5; si++) {
          var char = new THREE.Mesh(
            new THREE.BoxGeometry(0.08, 0.12, 0.03),
            goldMat
          );
          char.position.set(-0.4 + si * 0.2, 1.7, side * (roadWidth/2 - 0.22));
          shopGroup.add(char);
        }

        // 酒旗（加大）
        for (var fi = 0; fi < 2; fi++) {
          var flag = new THREE.Mesh(
            new THREE.BoxGeometry(0.35, 0.6, 0.02),
            clothMat
          );
          flag.position.set((fi === 0 ? -0.6 : 0.6), 2.2, side * (roadWidth/2 - 0.1));
          shopGroup.add(flag);

          // 旗杆
          var pole = new THREE.Mesh(
            new THREE.CylinderGeometry(0.025, 0.025, 0.9, 4),
            woodMat
          );
          pole.position.set((fi === 0 ? -0.6 : 0.6), 2.45, side * (roadWidth/2 - 0.1));
          shopGroup.add(pole);
        }

        shopGroup.position.set(xPos, 0, 0);
        g.add(shopGroup);
      }
    }

    // —— 3. 红灯笼（街道上空，数量增加3倍） ——
    for (var li = 0; li < length * 6; li++) {
      var lanternGroup = new THREE.Group();
      
      // 灯笼主体（加大）
      var lantern = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 8, 8),
        clothMat
      );
      lantern.scale.y = 1.3;
      lanternGroup.add(lantern);
      
      // 灯笼上下装饰
      var trim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.22, 0.04, 8),
        goldMat
      );
      trim.position.y = 0.24;
      lanternGroup.add(trim);
      
      var trim2 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.22, 0.04, 8),
        goldMat
      );
      trim2.position.y = -0.24;
      lanternGroup.add(trim2);
      
      // 灯笼穗
      var tassel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015, 0.04, 0.15, 6),
        goldMat
      );
      tassel.position.y = -0.33;
      lanternGroup.add(tassel);

      // 挂绳
      var rope = new THREE.Mesh(
        new THREE.BoxGeometry(0.015, 0.12, 0.015),
        darkMat
      );
      rope.position.y = 0.4;
      lanternGroup.add(rope);

      // 分布在街道上空多个位置（不只是中线）
      var laneOffset = (li % 5 - 2) * 1.0; // 多排灯笼
      lanternGroup.position.set(
        -roadLength/2 + li * 0.5 + 0.25,
        2.8,
        laneOffset
      );
      g.add(lanternGroup);
    }

    // —— 4. 街边小摊（数量增加） ——
    for (var si2 = 0; si2 < length * 2; si2++) {
      var side2 = (si2 % 2 === 0) ? 1 : -1;
      var stallGroup = new THREE.Group();
      
      // 摊位桌面（加大）
      var table = new THREE.Mesh(
        new THREE.BoxGeometry(1.0, 0.1, 0.5),
        stallMat
      );
      table.position.y = 0.7;
      stallGroup.add(table);
      
      // 桌腿
      for (var leg = -1; leg <= 1; leg += 2) {
        for (var leg2 = -1; leg2 <= 1; leg2 += 2) {
          var legMesh = new THREE.Mesh(
            new THREE.CylinderGeometry(0.025, 0.03, 0.6, 4),
            darkMat
          );
          legMesh.position.set(leg * 0.4, 0.3, leg2 * 0.2);
          stallGroup.add(legMesh);
        }
      }
      
      // 遮阳布（加大）
      var canopy = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 0.025, 0.6),
        clothMat
      );
      canopy.position.set(0, 1.3, 0);
      stallGroup.add(canopy);
      
      // 遮阳布支柱
      for (var pole2 = -1; pole2 <= 1; pole2 += 2) {
        var poleMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.025, 0.025, 1.2, 4),
          woodMat
        );
        poleMesh.position.set(pole2 * 0.5, 0.6, 0);
        stallGroup.add(poleMesh);
      }

      // 摊位上的小商品（装饰）
      for (var goods = 0; goods < 4; goods++) {
        var item = new THREE.Mesh(
          new THREE.SphereGeometry(0.04, 4, 4),
          new THREE.MeshLambertMaterial({ 
            color: [0xff6633, 0x33cc66, 0x6699ff, 0xffcc00][goods % 4] 
          })
        );
        item.position.set(-0.3 + goods * 0.2, 0.75, 0);
        stallGroup.add(item);
      }

      stallGroup.position.set(
        -roadLength/2 + si2 * 0.8 + 0.4,
        0,
        side2 * (roadWidth/2 - 1.0)
      );
      g.add(stallGroup);
    }

    // —— 5. 行道树（数量增加，树冠更大） ——
    for (var ti = 0; ti < length * 2; ti++) {
      for (var ts = -1; ts <= 1; ts += 2) {
        var treeGroup = new THREE.Group();
        
        // 树干（加粗加高）
        var trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.12, 1.2, 6),
          darkMat
        );
        trunk.position.y = 0.6;
        treeGroup.add(trunk);
        
        // 树冠（加大）
        var crown = new THREE.Mesh(
          new THREE.SphereGeometry(0.6, 8, 8),
          leafMat
        );
        crown.position.y = 1.4;
        treeGroup.add(crown);
        
        // 树冠细节
        for (var leaf = 0; leaf < 8; leaf++) {
          var angle = (leaf / 8) * Math.PI * 2;
          var smallLeaf = new THREE.Mesh(
            new THREE.SphereGeometry(0.2, 4, 4),
            leafMat
          );
          smallLeaf.position.set(
            Math.cos(angle) * 0.4,
            1.4 + Math.sin(angle * 2) * 0.25,
            Math.sin(angle) * 0.4
          );
          treeGroup.add(smallLeaf);
        }

        treeGroup.position.set(
          -roadLength/2 + ti * 0.7 + 0.35,
          0,
          ts * (roadWidth/2 - 0.5)
        );
        g.add(treeGroup);
      }
    }

    // —— 6. 街道中线装饰（地砖花纹，更密集） ——
    for (var mi = 0; mi < length * 12; mi++) {
      var pattern = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 0.025, 0.2),
        new THREE.MeshLambertMaterial({ color: 0x6a6a6a })
      );
      pattern.position.set(-roadLength/2 + mi * 0.4 + 0.2, 0.025, 0);
      g.add(pattern);
    }

    // —— 7. 街道两侧石灯笼（新增装饰） ——
    for (var sl = 0; sl < length * 2; sl++) {
      for (var ssl = -1; ssl <= 1; ssl += 2) {
        var stoneGroup = new THREE.Group();
        
        // 底座
        var base = new THREE.Mesh(
          new THREE.CylinderGeometry(0.2, 0.25, 0.15, 6),
          new THREE.MeshLambertMaterial({ color: 0x9a9aa0 })
        );
        base.position.y = 0.075;
        stoneGroup.add(base);
        
        // 柱身
        var pillar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.1, 0.6, 6),
          new THREE.MeshLambertMaterial({ color: 0x9a9aa0 })
        );
        pillar.position.y = 0.45;
        stoneGroup.add(pillar);
        
        // 灯室
        var lamp = new THREE.Mesh(
          new THREE.BoxGeometry(0.25, 0.15, 0.25),
          new THREE.MeshLambertMaterial({ color: 0xcccccc })
        );
        lamp.position.y = 0.8;
        stoneGroup.add(lamp);
        
        // 顶部
        var top = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.22, 0.08, 6),
          new THREE.MeshLambertMaterial({ color: 0x9a9aa0 })
        );
        top.position.y = 0.92;
        stoneGroup.add(top);

        stoneGroup.position.set(
          -roadLength/2 + sl * 0.8 + 0.4,
          0,
          ssl * (roadWidth/2 - 0.1)
        );
        g.add(stoneGroup);
      }
    }

    // —— 整体缩放 ——
    g.scale.set(s, s, s);
    return g;
  }
});