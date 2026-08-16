/**
 * 农民 — 采集经济单位（完全独立绘制）
 * 头戴草帽、布衣、右手持镰刀；通过阵营色区分敌我
 * 不依赖 SG.MODELS.buildHumanoid / buildFarmer，几何体全部在本文件内构建
 */
(function () {
  window.SG = window.SG || {};

  SG.SOLDIER_MODELS.register({
    id: 'farmer',
    name: '农民',
    icon: '🌾',
    desc: '头戴草帽手持镰刀，采集金矿/伐木/建造（通过阵营色区分敌我）',
    stats: {
      hp: 60,
      atk: 5,
      def: 2,
      atkRange: 1.5,
      atkArea: 1,
      moveSpeed: 3.0
    },
    fn: function (opts) {
      opts = opts || {};
      var color = opts.color || 0x8a6a3a;      // 布衣颜色（阵营色）
      var isEnemy = !!opts.isEnemy;            // 敌方脚下红环，其余蓝环

      /* ---------- 辅助工具 ---------- */
      function shade(hex, amt) {
        var c = new THREE.Color(hex);
        if (amt >= 0) c.offsetHSL(0, 0, amt);
        else c.offsetHSL(0, 0, amt * 0.55);
        return c;
      }
      function pivot() { return new THREE.Group(); }
      function addMesh(parent, geo, mat, x, y, z, rx, ry, rz) {
        var m = new THREE.Mesh(geo, mat);
        m.position.set(x || 0, y || 0, z || 0);
        if (rx) m.rotation.x = rx;
        if (ry) m.rotation.y = ry;
        if (rz) m.rotation.z = rz;
        parent.add(m);
        return m;
      }

      /* ---------- 材质定义 ---------- */
      var clothMat = new THREE.MeshLambertMaterial({ color: color });            // 布衣（阵营色）
      var darkMat = new THREE.MeshLambertMaterial({ color: shade(color, -0.35) }); // 衣摆/裤
      var skinMat = new THREE.MeshLambertMaterial({ color: 0xf0c8a0 });          // 肤色
      var strawMat = new THREE.MeshLambertMaterial({ color: 0xd4a93a });         // 草帽
      var metalMat = new THREE.MeshLambertMaterial({ color: 0x9aa0a8 });         // 镰刀刃
      var woodMat = new THREE.MeshLambertMaterial({ color: 0x6b4a2a });          // 镰柄

      var g = new THREE.Group();
      var hipY = 0.9, legLen = 0.9, torsoH = 0.78;   // 与人形单位同基准，保证战斗网格一致

      /* ========== 1. 下肢：两条布裤腿 ========== */
      var legGeo = new THREE.CylinderGeometry(0.085, 0.11, legLen, 6);
      var legL = pivot(); legL.position.set(-0.13, hipY, 0);
      addMesh(legL, legGeo, darkMat, 0, -legLen / 2, 0);
      var legR = pivot(); legR.position.set(0.13, hipY, 0);
      addMesh(legR, legGeo, darkMat, 0, -legLen / 2, 0);
      g.add(legL, legR);

      /* ========== 2. 躯干：粗布短褂 + 腰带 ========== */
      var torsoGeo = new THREE.CylinderGeometry(0.21, 0.29, torsoH, 7);
      var torso = addMesh(g, torsoGeo, clothMat, 0, hipY + torsoH / 2, 0);
      addMesh(g, new THREE.CylinderGeometry(0.24, 0.26, 0.12, 7), darkMat, 0, hipY + 0.06, 0);

      /* ========== 3. 头部：面容 + 草帽 ========== */
      var head = addMesh(g, new THREE.SphereGeometry(0.19, 8, 6), skinMat, 0, hipY + torsoH + 0.2, 0);
      head.scale.set(1, 1.05, 1);
      // 草帽：宽帽檐 + 锥形帽顶（农民标志性装束）
      addMesh(g, new THREE.CylinderGeometry(0.27, 0.31, 0.03, 10), strawMat, 0, hipY + torsoH + 0.37, 0);
      addMesh(g, new THREE.ConeGeometry(0.21, 0.16, 10), strawMat, 0, hipY + torsoH + 0.46, 0);

      /* ========== 4. 手臂（肩部枢轴） ========== */
      var armGeo = new THREE.CylinderGeometry(0.06, 0.075, 0.6, 6);
      var shoulderY = hipY + torsoH - 0.06;
      var armL = pivot(); armL.position.set(-0.3, shoulderY, 0);
      addMesh(armL, armGeo, clothMat, 0, -0.3, 0);
      var armR = pivot(); armR.position.set(0.3, shoulderY, 0);
      addMesh(armR, armGeo, clothMat, 0, -0.3, 0);
      g.add(armL, armR);

      /* ========== 5. 武器：右手持镰刀（手放下握住柄，镰刀自然下垂） ========== */
      var sickle = pivot();
      sickle.position.set(0, -0.45, 0.05);   // 手握柄处（手臂末端附近）
      addMesh(sickle, new THREE.CylinderGeometry(0.03, 0.04, 0.9, 6), woodMat, 0, -0.24, 0);   // 木柄向下垂
      var blade = addMesh(sickle, new THREE.TorusGeometry(0.2, 0.032, 6, 16, Math.PI * 1.45), metalMat, 0.12, -0.66, 0);   // 月牙刀刃（柄下端）
      blade.rotation.z = -0.3;
      armR.add(sickle);

      /* ========== 6. 脚下阵营环 ========== */
      addMesh(g, new THREE.RingGeometry(0.44, 0.54, 22), new THREE.MeshBasicMaterial({
        color: isEnemy ? 0xff5040 : 0x4fc3ff, transparent: true, opacity: 0.85, side: THREE.DoubleSide
      }), 0, 0.06, 0, -Math.PI / 2);

      /* ========== 数据绑定（与 buildHumanoid 兼容的动画接口） ========== */
      g.userData.anim = { legL: legL, legR: legR, armL: armL, armR: armR, body: torso };
      g.userData.isFarmer = true;
      g.scale.setScalar(0.85);   // 农民略小于士兵

      return g;
    }
  });
})();
