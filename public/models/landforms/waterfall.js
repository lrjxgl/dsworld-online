/**
 * ============================================================
 *  系统素材：群山瀑布 (Mountain Waterfall) - Image-Based Ver.
 * ============================================================
 *  基于参考图重构：
 *  1. 复合山体结构替代单体圆锥，模拟层叠山峦
 *  2. 贴壁式细长瀑布 + 多股分流
 *  3. 深色系岩石 + 冷色调水体配色
 *  4. 底部大范围升腾水雾系统
 *  5. 崖壁植被与潭边植被分层处理
 * ============================================================
 */
window.SG = window.SG || {};

SG.SYS_MODELS.register({
  id: 'waterfall',
  name: '群山瀑布',
  category: '地形地貌',
  description: '参照实景图片重建的层叠山峦瀑布景观',
  use: '4关×8 · 5关×10',
  flat: false,

  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();

    // --- 1. 材质定义（匹配图片冷青灰色调）---
    var cliffMat = new THREE.MeshStandardMaterial({
      color: 0x4a4d52, roughness: 0.92, flatShading: true
    });
    var wetCliffMat = new THREE.MeshStandardMaterial({
      color: 0x2e3035, roughness: 0.35, metalness: 0.05, flatShading: true
    });
    var waterMat = new THREE.MeshPhongMaterial({
      color: 0xc8e6f0, transparent: true, opacity: 0.7,
      shininess: 140, specular: 0xffffff, flatShading: true
    });
    var foamMat = new THREE.MeshBasicMaterial({
      color: 0xf0f8ff, transparent: true, opacity: 0.8
    });
    var poolMat = new THREE.MeshPhongMaterial({
      color: 0x1b3a4b, transparent: true, opacity: 0.93,
      shininess: 100, specular: 0x336688
    });
    var deepLeafMat = new THREE.MeshLambertMaterial({ color: 0x1a4a20, flatShading: true });
    var lightLeafMat = new THREE.MeshLambertMaterial({ color: 0x2d6b28, flatShading: true });
    var trunkMat = new THREE.MeshLambertMaterial({ color: 0x3d2e22 });
    var mistMat = new THREE.MeshBasicMaterial({
      color: 0xeef4f8, transparent: true, opacity: 0.18
    });

    // --- 辅助函数 ---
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

    // --- 2. 复合山体（三层错落结构）---
    // 后层主峰
    var backMtnGeo = new THREE.ConeGeometry(16, 28, 10, 5);
    var bp = backMtnGeo.attributes.position;
    for (var i = 0; i < bp.count; i++) {
      var by = bp.getY(i);
      if (by > -5) {
        bp.setX(i, bp.getX(i) + (Math.random() - 0.5) * 3.5);
        bp.setZ(i, bp.getZ(i) + (Math.random() - 0.5) * 3);
        bp.setY(i, by + (Math.random() - 0.5) * 2);
      }
    }
    backMtnGeo.computeVertexNormals();
    addMesh(g, backMtnGeo, cliffMat, 0, 14, -4);

    // 中层左峰
    var leftMtnGeo = new THREE.ConeGeometry(11, 22, 9, 4);
    var lp = leftMtnGeo.attributes.position;
    for (var j = 0; j < lp.count; j++) {
      if (lp.getY(j) > -3) {
        lp.setX(j, lp.getX(j) + (Math.random() - 0.5) * 2.8);
        lp.setZ(j, lp.getZ(j) + (Math.random() - 0.5) * 2.5);
      }
    }
    leftMtnGeo.computeVertexNormals();
    addMesh(g, leftMtnGeo, cliffMat, -9, 11, 0);

    // 中层右峰
    var rightMtnGeo = new THREE.ConeGeometry(10, 20, 9, 4);
    var rp = rightMtnGeo.attributes.position;
    for (var k = 0; k < rp.count; k++) {
      if (rp.getY(k) > -3) {
        rp.setX(k, rp.getX(k) + (Math.random() - 0.5) * 2.5);
        rp.setZ(k, rp.getZ(k) + (Math.random() - 0.5) * 2.2);
      }
    }
    rightMtnGeo.computeVertexNormals();
    addMesh(g, rightMtnGeo, cliffMat, 8, 10, 1);

    // 前景瀑布岩壁（带垂直凹槽）
    var fallWallGeo = new THREE.BoxGeometry(8, 20, 5, 6, 8, 3);
    var fw = fallWallGeo.attributes.position;
    for (var f = 0; f < fw.count; f++) {
      var fx = fw.getX(f);
      var fy = fw.getY(f);
      var fz = fw.getZ(f);
      // 雕刻中央瀑布槽
      if (Math.abs(fx) < 2 && fz > 1) {
        fw.setZ(f, fz - 2.5 - Math.random() * 0.8);
      }
      // 岩壁表面粗糙化
      fw.setX(f, fx + (Math.random() - 0.5) * 0.8);
      fw.setY(f, fy + (Math.random() - 0.5) * 0.6);
      fw.setZ(f, fz + (Math.random() - 0.5) * 0.5);
    }
    fallWallGeo.computeVertexNormals();
    addMesh(g, fallWallGeo, cliffMat, 0, 10, 4);
    // 湿岩层贴合瀑布槽
    addMesh(g, new THREE.PlaneGeometry(3.5, 19), wetCliffMat, 0, 10, 5.6, 0, 0, 0, 1, 1, 1);

    // --- 3. 贴壁瀑布水流 ---
    // 主瀑：细长垂直柱体
    var mainFallGeo = new THREE.CylinderGeometry(0.6, 1.0, 18, 6, 6);
    var mf = mainFallGeo.attributes.position;
    for (var mi = 0; mi < mf.count; mi++) {
      mf.setX(mi, mf.getX(mi) + (Math.random() - 0.5) * 0.4);
      mf.setZ(mi, mf.getZ(mi) + (Math.random() - 0.5) * 0.3);
    }
    mainFallGeo.computeVertexNormals();
    addMesh(g, mainFallGeo, waterMat, 0, 10, 5.8);

    // 左侧副瀑
    var leftFallGeo = new THREE.CylinderGeometry(0.3, 0.6, 12, 5, 4);
    addMesh(g, leftFallGeo, waterMat, -2.2, 7, 5.5, 0, 0, 0.06);

    // 右侧细流
    var rightFallGeo = new THREE.CylinderGeometry(0.2, 0.4, 9, 5, 3);
    addMesh(g, rightFallGeo, waterMat, 2.5, 6, 5.4, 0, 0, -0.05);

    // 顶部水源汇聚
    addMesh(g, new THREE.CircleGeometry(2.5, 7), waterMat, 0, 19.5, 5, -Math.PI / 2, 0, 0, 1.2, 1, 0.7);

    // --- 4. 水潭与溅射 ---
    var poolGeo = new THREE.CircleGeometry(6.5, 20);
    var pp = poolGeo.attributes.position;
    for (var pi = 0; pi < pp.count; pi++) {
      var pd = Math.sqrt(pp.getX(pi) ** 2 + pp.getY(pi) ** 2);
      if (pd < 2.5) pp.setZ(pi, -(2.5 - pd) * 0.25);
    }
    poolGeo.computeVertexNormals();
    var pool = addMesh(g, poolGeo, poolMat, 0, 0.04, 9);
    pool.rotation.x = -Math.PI / 2;
    pool.scale.set(1.6, 1.2, 1);

    // 溅射水花
    for (var s = 0; s < 30; s++) {
      var sa = Math.random() * Math.PI * 2;
      var sr = Math.random() * 2.8;
      addMesh(g,
        new THREE.IcosahedronGeometry(0.12 + Math.random() * 0.22, 0),
        foamMat,
        Math.cos(sa) * sr, Math.random() * 2, 9 + Math.sin(sa) * sr * 0.5
      );
    }

    // 潭边碎石
    for (var r = 0; r < 16; r++) {
      var ra = (r / 16) * Math.PI * 2 + Math.random() * 0.2;
      var rr = 5.8 + Math.random() * 2;
      var ry = Math.random() * 0.5;
      addMesh(g,
        new THREE.DodecahedronGeometry(0.25 + Math.random() * 0.5, 0),
        ry < 0.2 ? wetCliffMat : cliffMat,
        Math.cos(ra) * rr * 1.6, ry, 9 + Math.sin(ra) * rr * 1.2,
        Math.random(), Math.random(), Math.random()
      );
    }

    // --- 5. 外流小河 ---
    var riverPts = [
      new THREE.Vector3(0, 0.05, 15),
      new THREE.Vector3(2, 0.05, 18),
      new THREE.Vector3(5, 0.05, 21),
      new THREE.Vector3(9, 0.05, 23),
      new THREE.Vector3(14, 0.05, 22)
    ];
    var curve = new THREE.CatmullRomCurve3(riverPts);
    var riverGeo = new THREE.TubeGeometry(curve, 18, 1.0, 5, false);
    riverGeo.scale(1, 0.07, 1);
    riverGeo.computeVertexNormals();
    addMesh(g, riverGeo, waterMat, 0, 0, 0);

    // --- 6. 分层植被系统 ---
    function addTree(x, y, z, scale, mat) {
      var tg = new THREE.Group();
      addMesh(tg, new THREE.CylinderGeometry(0.12, 0.22, 1.4, 5), trunkMat, 0, 0.7, 0);
      addMesh(tg, new THREE.ConeGeometry(1.0, 2.0, 6), mat, 0, 2.0, 0);
      addMesh(tg, new THREE.ConeGeometry(0.7, 1.6, 6), mat, 0, 2.9, 0);
      tg.position.set(x, y, z);
      tg.scale.setScalar(scale);
      tg.rotation.y = Math.random() * Math.PI * 2;
      g.add(tg);
    }

    // 崖壁/山顶植被（深色）
    for (var t = 0; t < 25; t++) {
      var ta = Math.random() * Math.PI * 2;
      var tr = 6 + Math.random() * 12;
      var tx = Math.cos(ta) * tr;
      var tz = Math.sin(ta) * tr;
      var ty = Math.max(0.5, 12 - tr * 0.4 + Math.random() * 2);
      if (tz > 5 && Math.abs(tx) < 5) continue;
      addTree(tx, ty, tz, 0.4 + Math.random() * 0.5, deepLeafMat);
    }

    // 潭边植被（浅色、更密集）
    for (var v = 0; v < 18; v++) {
      var va = Math.random() * Math.PI * 2;
      var vr = 7 + Math.random() * 5;
      var vx = Math.cos(va) * vr * 1.5;
      var vz = 9 + Math.sin(va) * vr * 1.1;
      if (vz > 6 && Math.abs(vx) < 6) continue;
      addTree(vx, 0.3, vz, 0.35 + Math.random() * 0.4, lightLeafMat);
    }

    // 崖壁苔藓点缀
    for (var mc = 0; mc < 35; mc++) {
      var mca = Math.random() * Math.PI * 2;
      var mcr = 5 + Math.random() * 10;
      var mcx = Math.cos(mca) * mcr;
      var mcz = Math.sin(mca) * mcr;
      var mcy = Math.max(0.2, 10 - mcr * 0.4);
      if (mcz > 5 && Math.abs(mcx) < 5) continue;
      addMesh(g, new THREE.SphereGeometry(0.2 + Math.random() * 0.3, 4, 3), deepLeafMat,
        mcx, mcy, mcz, 0, 0, 0, 1, 0.5, 1);
    }

    // --- 7. 升腾水雾系统 ---
    var mistGroup = new THREE.Group();
    for (var mg = 0; mg < 22; mg++) {
      var mga = Math.random() * Math.PI;
      var mgr = 1 + Math.random() * 4.5;
      var mist = addMesh(mistGroup,
        new THREE.SphereGeometry(0.5 + Math.random() * 1.2, 4, 3),
        mistMat,
        Math.cos(mga) * mgr, 0.5 + Math.random() * 5, 9 + Math.sin(mga) * mgr * 0.3
      );
      mist.scale.set(1.2 + Math.random(), 0.7 + Math.random() * 0.8, 1.2 + Math.random());
      mist.userData.baseY = mist.position.y;
      mist.userData.speed = 0.2 + Math.random() * 0.6;
      mist.userData.phase = Math.random() * Math.PI * 2;
    }
    g.add(mistGroup);
    g.userData.mistGroup = mistGroup;

    return g;
  }
});