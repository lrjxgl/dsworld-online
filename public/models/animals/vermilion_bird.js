/**
 * 动物素材：朱雀（四象 · 南方 · 展翅翔空）
 * 形象：赤焰神鸟凌空翱翔，双翼全展、凤首金冠、蛇颈燕颌、龟背鱼尾、五彩翎羽、三足踏火。
 * 重构：全新比例与造型，强调神性与飞翔动感。
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'vermilion_bird',
  name: '朱雀',
  category: '动物',
  description: '南方四象之朱雀：赤焰凤身凌空展翅、金冠五色翎、长尾流火、三足悬空踏祥云。',
  use: '神话场景 · 南方神兽 · 四象 · 祥瑞 · 飞行',
  flat: false,
  stats: { hp: 400, atk: 48, def: 12, atkRange: 16, atkArea: 2, atkCd: 1.5, moveSpeed: 4.8 },
  fn: function () {
    var g = new THREE.Group();
    g.scale.setScalar(2.8); // 体型缩放：朱雀为大体型神兽

    /* ======== 工具函数 ======== */
    function mesh(parent, geo, mat, px, py, pz, rx, ry, rz) {
      var m = new THREE.Mesh(geo, mat);
      if (px !== undefined) m.position.set(px, py || 0, pz || 0);
      if (rx) m.rotation.x = rx;
      if (ry) m.rotation.y = ry;
      if (rz) m.rotation.z = rz;
      parent.add(m);
      return m;
    }
    function ellipsoid(parent, r, mat, px, py, pz, sx, sy, sz) {
      var m = mesh(parent, new THREE.SphereGeometry(r, 20, 16), mat, px, py, pz);
      m.scale.set(sx || 1, sy || 1, sz || 1);
      return m;
    }
    function cyl(parent, rt, rb, h, mat, px, py, pz, rx, ry, rz, seg) {
      return mesh(parent, new THREE.CylinderGeometry(rt, rb, h, seg || 8), mat, px, py, pz, rx, ry, rz);
    }
    function con(parent, r, h, mat, px, py, pz, rx, ry, rz, seg) {
      return mesh(parent, new THREE.ConeGeometry(r, h, seg || 7), mat, px, py, pz, rx, ry, rz);
    }

    /* ======== 材质 ======== */
    var M = {
      red:    new THREE.MeshPhongMaterial({ color: 0xcc2222, shininess: 40 }),
      dRed:   new THREE.MeshPhongMaterial({ color: 0x8b1a1a, shininess: 30 }),
      orange: new THREE.MeshPhongMaterial({ color: 0xe87830, shininess: 35 }),
      gold:   new THREE.MeshPhongMaterial({ color: 0xf0c040, shininess: 60 }),
      cyan:   new THREE.MeshPhongMaterial({ color: 0x2aa8a8, shininess: 35 }),
      white:  new THREE.MeshPhongMaterial({ color: 0xf8f4ec, shininess: 25 }),
      black:  new THREE.MeshPhongMaterial({ color: 0x181828, shininess: 20 }),
      eye:    new THREE.MeshBasicMaterial({ color: 0xffcc33 }),
      pupil:  new THREE.MeshBasicMaterial({ color: 0x0a0a0a }),
      fire:   new THREE.MeshBasicMaterial({ color: 0xff5500 }),
      flame:  new THREE.MeshBasicMaterial({ color: 0xff9933 }),
      cloud:  new THREE.MeshLambertMaterial({ color: 0xfff8f0, transparent: true, opacity: 0.85 })
    };

    /* ======== 整体姿态：高位翱翔 ======== */
    g.position.y = 2.5;
    g.rotation.x = -0.10;

    /* ======== 躯干（流线纺锤形）======== */
    ellipsoid(g, 0.42, M.red, 0, 0, 0, 0.9, 0.85, 1.15);
    ellipsoid(g, 0.34, M.orange, 0, -0.04, 0.22, 0.65, 0.70, 0.78);
    ellipsoid(g, 0.26, M.gold, 0, -0.06, 0.34, 0.48, 0.50, 0.55);
    ellipsoid(g, 0.32, M.dRed, 0, 0.12, -0.16, 0.85, 0.62, 0.90);

    /* ======== 蛇颈（优雅 S 曲线）======== */
    var neckN = 8;
    for (var i = 0; i <= neckN; i++) {
      var t = i / neckN;
      var ny = 0.22 + t * 0.62;
      var nz = 0.32 + Math.sin(t * Math.PI * 0.75) * 0.28;
      var nr = 0.12 - t * 0.025;
      ellipsoid(g, nr, M.red, 0, ny, nz, 0.80, 1.30, 0.80);
    }

    /* ======== 凤首 ======== */
    var headY = 0.22 + 0.62 + 0.06;
    var headZ = 0.32 + Math.sin(Math.PI * 0.75) * 0.28 + 0.10;
    var hd = new THREE.Group();
    hd.position.set(0, headY, headZ);
    hd.rotation.x = -0.28;
    g.add(hd);

    // 颅 + 燕颌
    ellipsoid(hd, 0.13, M.red, 0, 0, 0.06, 1.0, 0.92, 0.98);
    ellipsoid(hd, 0.08, M.orange, 0, -0.055, 0.15, 0.88, 0.65, 1.0);

    // 金喙
    con(hd, 0.038, 0.24, M.gold, 0, 0.01, 0.30, Math.PI / 2, 0, 0);
    con(hd, 0.026, 0.16, M.gold, 0, -0.048, 0.28, Math.PI / 2 + 0.20, 0, 0);

    // 金瞳
    for (var e = -1; e <= 1; e += 2) {
      mesh(hd, new THREE.SphereGeometry(0.030, 10, 8), M.eye, e * 0.065, 0.035, 0.13);
      mesh(hd, new THREE.SphereGeometry(0.013, 8, 6), M.pupil, e * 0.067, 0.037, 0.155);
    }

    // 凤冠（五翎交错，金赤相间）
    var crownC = [M.gold, M.red, M.gold, M.dRed, M.gold];
    for (var c = 0; c < 5; c++) {
      var ca = (c - 2) * 0.20;
      con(hd, 0.016, 0.32 + (c % 2) * 0.10, crownC[c],
        Math.sin(ca) * 0.035, 0.20, -0.03 - Math.abs(ca) * 0.03,
        -0.55, 0, ca, 5);
    }
    // 耳后青翎
    for (var el = -1; el <= 1; el += 2) {
      con(hd, 0.018, 0.18, M.cyan, el * 0.095, 0.015, -0.05, -0.65, 0, el * 0.50, 5);
    }

    /* ======== 双翼全展（核心重做：分层扇形排列）======== */
    function buildWing(sign) {
      var wg = new THREE.Group();
      g.add(wg);

      // 飞羽数据：[偏移x系数, y, z, 长度, 材质key, z旋转增量]
      var feathers = [
        [0.28, 0.06, 0.08,  0.45, 'dRed',   0],
        [0.42, 0.10, -0.04, 0.65, 'red',    0],
        [0.58, 0.14, -0.16, 0.88, 'orange', 0],
        [0.76, 0.18, -0.28, 1.10, 'cyan',   0],
        [0.94, 0.22, -0.40, 1.32, 'white',  0],
        [1.12, 0.26, -0.52, 1.50, 'white',  0],
        [1.30, 0.30, -0.64, 1.62, 'black',  0],
        [1.48, 0.34, -0.76, 1.70, 'black',  0],
        [1.64, 0.38, -0.88, 1.60, 'black',  0],
        [1.78, 0.42, -1.00, 1.42, 'dRed',   0]
      ];

      for (var f = 0; f < feathers.length; f++) {
        var fd = feathers[f];
        var fm = new THREE.Mesh(new THREE.ConeGeometry(0.040, fd[3], 5), M[fd[4]]);
        fm.position.set(sign * fd[0], fd[1], fd[2]);
        // 每根羽毛独立旋转，形成扇形展开
        var baseRot = -1.35 - f * 0.035;
        fm.rotation.z = sign * baseRot;
        fm.rotation.x = -0.04 + f * 0.008;
        fm.scale.set(1, 1, 0.25);
        wg.add(fm);
      }

      // 覆羽（翼根过渡）
      for (var cv = 0; cv < 5; cv++) {
        ellipsoid(wg, 0.075 - cv * 0.010, cv < 2 ? M.red : M.orange,
          sign * (0.24 + cv * 0.10), 0.05 + cv * 0.05, 0.06 - cv * 0.05,
          0.65, 0.75, 0.55);
      }

      // 翼尖翘羽
      for (var tip = 0; tip < 3; tip++) {
        con(wg, 0.028, 0.32 + tip * 0.10, M.black,
          sign * (1.82 + tip * 0.12), 0.46 + tip * 0.05, -1.04 - tip * 0.08,
          0, 0, sign * (-1.60 - tip * 0.08), 5);
      }

      // 翅膀整体微上反
      wg.rotation.z = sign * -0.12;
      wg.rotation.x = 0.03;
    }
    buildWing(-1);
    buildWing(1);

    /* ======== 长尾（五主翎 + 焰副翎，飘曳舒展）======== */
    var tg = new THREE.Group();
    tg.position.set(0, -0.04, -0.52);
    tg.rotation.x = -0.42;
    g.add(tg);

    var tCols = [M.red, M.orange, M.cyan, M.white, M.black];
    var tLens = [1.55, 1.95, 1.80, 1.65, 1.45];
    for (var ti = 0; ti < 5; ti++) {
      var ta = (ti - 2) * 0.22;
      var tf = new THREE.Mesh(new THREE.ConeGeometry(0.048, tLens[ti], 6), tCols[ti]);
      tf.position.set(Math.sin(ta) * 0.14, 0, -tLens[ti] / 2);
      tf.rotation.x = Math.PI / 2;
      tf.rotation.z = ta;
      tf.scale.set(1, 1, 0.32);
      tg.add(tf);
      // 翎眼
      if (ti === 1 || ti === 3) {
        ellipsoid(tg, 0.030, M.gold, Math.sin(ta) * 0.14, 0.018, -tLens[ti] * 0.74, 1, 0.45, 1);
      }
    }
    // 焰形副翎
    for (var fl = -1; fl <= 1; fl += 2) {
      for (var fi = 0; fi < 4; fi++) {
        con(tg, 0.026, 0.48 + fi * 0.16, M.fire,
          fl * (0.20 + fi * 0.09), 0.035, -0.40 - fi * 0.24,
          Math.PI / 2, 0, fl * (0.32 + fi * 0.14), 5);
      }
    }

    /* ======== 三足悬空（收拢后折，足下流火）======== */
    var legXs = [-0.08, 0, 0.08];
    for (var li = 0; li < 3; li++) {
      var lx = legXs[li];
      cyl(g, 0.028, 0.020, 0.30, M.orange, lx, -0.18, -0.10, 0.75, 0, 0);
      ellipsoid(g, 0.030, M.gold, lx, -0.14, -0.06, 1, 0.75, 1);
      cyl(g, 0.020, 0.014, 0.24, M.orange, lx, -0.34, -0.22, -0.20, 0, 0);
      for (var tc = -1; tc <= 1; tc++) {
        con(g, 0.013, 0.085, M.gold, lx + tc * 0.026, -0.44, -0.32, -1.35, 0, 0, 5);
      }
      con(g, 0.011, 0.065, M.gold, lx, -0.42, -0.26, 1.75, 0, 0, 5);

      // 足下流火拖尾
      var fg = new THREE.Group();
      fg.position.set(lx, -0.46, -0.30);
      g.add(fg);
      ellipsoid(fg, 0.050, M.fire, 0, 0, 0, 1, 0.50, 1.6);
      ellipsoid(fg, 0.035, M.cloud, 0, -0.035, -0.08, 1.15, 0.38, 1.9);
      con(fg, 0.020, 0.26, M.flame, 0, -0.055, -0.18, -1.55, 0, 0, 5);
    }

    /* ======== 身周祥云环绕（增强飞行氛围）======== */
    var cloudPositions = [
      [-0.6, -0.3, 0.4], [0.6, -0.3, 0.4],
      [-0.9, -0.15, -0.2], [0.9, -0.15, -0.2],
      [0, -0.45, 0.6], [0, -0.40, -0.7]
    ];
    for (var ci = 0; ci < cloudPositions.length; ci++) {
      var cp = cloudPositions[ci];
      var cg = new THREE.Group();
      cg.position.set(cp[0], cp[1], cp[2]);
      g.add(cg);
      ellipsoid(cg, 0.12, M.cloud, 0, 0, 0, 1.6, 0.45, 1.1);
      ellipsoid(cg, 0.08, M.cloud, -0.10, 0.02, 0.02, 1.3, 0.40, 0.9);
      ellipsoid(cg, 0.08, M.cloud, 0.10, 0.02, 0.02, 1.3, 0.40, 0.9);
      ellipsoid(cg, 0.055, M.flame, 0, 0.03, 0, 1, 0.5, 1);
    }

    return g;
  }
});