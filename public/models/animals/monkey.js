/**
 * 动物素材：猴（全新重构 v3 — 真实猕猴 Macaca mulatta）
 * 解剖要点：
 *   · 桶形胸腔 + 圆腹 + 坐骨胼胝（裸皮坐垫）
 *   · 突出吻部 + 眉脊 + 颊毛领（猕猴标志）
 *   · 长臂短腿（臂 > 腿），前肢撑地蹲坐
 *   · 粉棕面部与手足裸皮，体背橄榄棕毛
 *   · 中等短尾，自然后伸微弯
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'monkey',
  name: '猴',
  category: '动物',
  description: '写实猕猴：桶形躯干、突出吻部、眉脊颊毛、坐骨胼胝、长臂蹲坐。',
  use: '山林 · 野生动物 · 猴群',
  flat: false,
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(1.0); // 体型缩放：猴与人相近

    /* ================================================================
     *  基础工具
     * ================================================================ */
    function addMesh(parent, geo, mat, x, y, z, rx, ry, rz) {
      var m = new THREE.Mesh(geo, mat);
      m.position.set(x || 0, y || 0, z || 0);
      if (rx) m.rotation.x = rx;
      if (ry) m.rotation.y = ry;
      if (rz) m.rotation.z = rz;
      m.castShadow = true;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    }
    function sph(parent, r, mat, x, y, z, sx, sy, sz) {
      var m = addMesh(parent, new THREE.SphereGeometry(r, 26, 20), mat, x, y, z);
      m.scale.set(sx || 1, sy || 1, sz || 1);
      return m;
    }
    // 在两点之间生成圆柱（自动定位与朝向），用于无缝四肢
    function limbBetween(parent, rTop, rBot, mat, p1, p2, radial) {
      var dir = new THREE.Vector3().subVectors(p2, p1);
      var len = dir.length();
      var mid = p1.clone().lerp(p2, 0.5);
      var geo = new THREE.CylinderGeometry(rTop, rBot, len, radial || 12);
      var m = addMesh(parent, geo, mat, mid.x, mid.y, mid.z);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      return m;
    }

    /* ================================================================
     *  程序化纹理
     * ================================================================ */
    function makeCanvas(w, h) {
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      return { c: c, ctx: c.getContext('2d') };
    }

    // 体毛：橄榄棕渐变 + 定向短毛笔触
    function furTexture() {
      var o = makeCanvas(512, 512), ctx = o.ctx, W = 512, H = 512;
      var grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0.00, '#4a3820');
      grad.addColorStop(0.30, '#5c4628');
      grad.addColorStop(0.55, '#6e5534');
      grad.addColorStop(0.80, '#7d6540');
      grad.addColorStop(1.00, '#8a7348');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      for (var i = 0; i < 16000; i++) {
        var x = Math.random() * W, y = Math.random() * H;
        var len = 1.5 + Math.random() * 3;
        var ang = (Math.random() - 0.5) * 0.5;
        ctx.strokeStyle = Math.random() > 0.5
          ? 'rgba(62,44,20,' + (0.03 + Math.random() * 0.06) + ')'
          : 'rgba(130,104,60,' + (0.03 + Math.random() * 0.05) + ')';
        ctx.lineWidth = 0.4 + Math.random() * 0.5;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.sin(ang) * len, y + Math.cos(ang) * len);
        ctx.stroke();
      }
      var tex = new THREE.CanvasTexture(o.c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      return tex;
    }

    // 面部皮肤：粉棕 + 眼窝/鼻梁阴影 + 毛孔
    function faceTexture() {
      var o = makeCanvas(256, 256), ctx = o.ctx, W = 256, H = 256;
      ctx.fillStyle = '#e2b998';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(185,135,100,0.30)';
      ctx.beginPath(); ctx.ellipse(W * 0.5, H * 0.56, 22, 32, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(140,100,70,0.25)';
      ctx.beginPath(); ctx.ellipse(W * 0.34, H * 0.36, 17, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(W * 0.66, H * 0.36, 17, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(160,110,80,0.20)';
      ctx.beginPath(); ctx.ellipse(W * 0.5, H * 0.74, 26, 18, 0, 0, Math.PI * 2); ctx.fill();
      for (var i = 0; i < 2200; i++) {
        ctx.fillStyle = 'rgba(160,120,90,' + (Math.random() * 0.05) + ')';
        ctx.fillRect(Math.random() * W, Math.random() * H, 1, 1);
      }
      return new THREE.CanvasTexture(o.c);
    }

    // 手足裸皮：略深粉棕
    function skinTexture() {
      var o = makeCanvas(128, 128), ctx = o.ctx;
      ctx.fillStyle = '#c69a78';
      ctx.fillRect(0, 0, 128, 128);
      for (var i = 0; i < 1600; i++) {
        ctx.fillStyle = 'rgba(150,110,80,' + (Math.random() * 0.06) + ')';
        ctx.fillRect(Math.random() * 128, Math.random() * 128, 1, 1);
      }
      return new THREE.CanvasTexture(o.c);
    }

    /* ================================================================
     *  材质
     * ================================================================ */
    var texFur = furTexture();
    var texFace = faceTexture();
    var texSkin = skinTexture();

    var matFur = new THREE.MeshStandardMaterial({
      map: texFur, roughness: 0.92, metalness: 0, bumpMap: texFur, bumpScale: 0.008
    });
    var matFurDark = new THREE.MeshStandardMaterial({ color: 0x3d2c15, roughness: 0.93 });
    var matBelly = new THREE.MeshStandardMaterial({ color: 0x8a7050, roughness: 0.94 });
    var matFace = new THREE.MeshStandardMaterial({
      map: texFace, roughness: 0.72, metalness: 0, bumpMap: texFace, bumpScale: 0.003
    });
    var matSkin = new THREE.MeshStandardMaterial({ map: texSkin, color: 0xc69a78, roughness: 0.68 });
    var matCallus = new THREE.MeshStandardMaterial({ color: 0xb08060, roughness: 0.6 }); // 坐骨胼胝
    var matDark = new THREE.MeshStandardMaterial({ color: 0x2a1a0a, roughness: 0.85 });
    var matNose = new THREE.MeshStandardMaterial({ color: 0x7a5a3a, roughness: 0.55 });
    var matBrow = new THREE.MeshStandardMaterial({ color: 0x4a3218, roughness: 0.9 });
    var matEyeWhite = new THREE.MeshStandardMaterial({ color: 0xf0e8dd, roughness: 0.3 });
    var matIris = new THREE.MeshStandardMaterial({ color: 0x5a3518, emissive: 0x0d0602, roughness: 0.2, metalness: 0.05 });
    var matPupil = new THREE.MeshBasicMaterial({ color: 0x020202 });
    var matHi = new THREE.MeshBasicMaterial({ color: 0xffffff });
    var matEarIn = new THREE.MeshStandardMaterial({ color: 0xc09070, roughness: 0.75 });
    var matNail = new THREE.MeshStandardMaterial({ color: 0xe0d5c8, roughness: 0.35 });

    var V3 = THREE.Vector3;

    /* ================================================================
     *  1. 躯干 — 桶形胸腔 / 圆腹 / 臀部
     * ================================================================ */
    sph(g, 0.32, matFur,    0, 0.74,  0.00, 0.90, 0.82, 0.94);  // 胸腔
    sph(g, 0.28, matFur,    0, 0.84, -0.02, 0.92, 0.62, 0.86);  // 上胸/肩胛
    sph(g, 0.27, matFur,    0, 0.62,  0.02, 0.84, 0.62, 0.86);  // 腰
    sph(g, 0.29, matBelly,  0, 0.52,  0.10, 0.80, 0.66, 0.72);  // 腹
    sph(g, 0.21, matBelly,  0, 0.60,  0.18, 0.68, 0.55, 0.58);  // 上腹
    sph(g, 0.28, matFur,    0, 0.40, -0.12, 0.92, 0.70, 0.88);  // 臀
    sph(g, 0.22, matFur, -0.10, 0.38, -0.14, 0.75, 0.62, 0.76);
    sph(g, 0.22, matFur,  0.10, 0.38, -0.14, 0.75, 0.62, 0.76);
    // 坐骨胼胝（裸皮坐垫，猕猴特征）
    sph(g, 0.09, matCallus, -0.09, 0.30, -0.20, 0.85, 0.55, 0.5);
    sph(g, 0.09, matCallus,  0.09, 0.30, -0.20, 0.85, 0.55, 0.5);
    // 颈
    addMesh(g, new THREE.CylinderGeometry(0.10, 0.14, 0.14, 14), matFur, 0, 0.94, 0.06, 0.15, 0, 0);

    /* ================================================================
     *  2. 头部 — 圆颅 + 突出吻部 + 眉脊
     * ================================================================ */
    var HY = 1.08, HZ = 0.10;
    sph(g, 0.21, matFur,  0, HY,       HZ,        1.00, 0.95, 0.95); // 颅
    sph(g, 0.16, matFur,  0, HY+0.12,  HZ-0.02,   0.85, 0.65, 0.80); // 颅顶
    sph(g, 0.15, matFur,  0, HY-0.02,  HZ-0.12,   0.80, 0.75, 0.70); // 后脑
    // 吻部
    sph(g, 0.13, matFace, 0, HY-0.06,  HZ+0.16,   0.85, 0.75, 0.70);
    sph(g, 0.10, matFace, 0, HY-0.09,  HZ+0.20,   0.75, 0.65, 0.60);
    sph(g, 0.06, matFace, 0, HY-0.04,  HZ+0.22,   0.70, 0.45, 0.50);
    // 眉脊
    sph(g, 0.05, matBrow, -0.07, HY+0.05, HZ+0.14, 1.2, 0.5, 0.6);
    sph(g, 0.05, matBrow,  0.07, HY+0.05, HZ+0.14, 1.2, 0.5, 0.6);
    sph(g, 0.08, matBrow,  0,    HY+0.06, HZ+0.12, 1.0, 0.4, 0.5);
    // 鼻
    sph(g, 0.035, matNose, 0, HY-0.07, HZ+0.24, 1.0, 0.6, 0.5);
    sph(g, 0.012, matDark, -0.018, HY-0.075, HZ+0.26, 0.7, 0.5, 0.4);
    sph(g, 0.012, matDark,  0.018, HY-0.075, HZ+0.26, 0.7, 0.5, 0.4);
    // 口 / 下唇 / 下巴
    sph(g, 0.025, matDark, 0, HY-0.12,  HZ+0.21, 1.0, 0.15, 0.3);
    sph(g, 0.030, matFace, 0, HY-0.135, HZ+0.19, 0.8, 0.3, 0.4);
    sph(g, 0.040, matFace, 0, HY-0.15,  HZ+0.14, 0.75, 0.5, 0.5);

    /* ================================================================
     *  3. 眼睛（深陷、前视）
     * ================================================================ */
    for (var e = -1; e <= 1; e += 2) {
      var ex = e * 0.072, ey = HY + 0.01, ez = HZ + 0.155;
      sph(g, 0.040, matDark, ex, ey, ez-0.01, 0.9, 0.7, 0.4);       // 眼窝
      var eb = addMesh(g, new THREE.SphereGeometry(0.030,16,12), matEyeWhite, ex, ey, ez);
      eb.scale.set(1.0, 0.85, 0.45);
      var ir = addMesh(g, new THREE.SphereGeometry(0.022,14,10), matIris, ex, ey, ez+0.012);
      ir.scale.set(0.9, 0.9, 0.4);
      var pu = addMesh(g, new THREE.SphereGeometry(0.011,8,6), matPupil, ex, ey, ez+0.018);
      pu.scale.set(0.85, 0.85, 0.35);
      addMesh(g, new THREE.SphereGeometry(0.005,6,4), matHi, ex-0.006, ey+0.008, ez+0.022);
      addMesh(g, new THREE.SphereGeometry(0.003,4,4), matHi, ex+0.005, ey-0.004, ez+0.022);
      sph(g, 0.028, matFur,  ex, ey+0.022, ez,       0.9, 0.35, 0.4); // 上睑
      sph(g, 0.022, matFace, ex, ey-0.018, ez+0.005, 0.8, 0.25, 0.35);// 下睑
    }

    /* ================================================================
     *  4. 耳（小而贴头）+ 颊毛领
     * ================================================================ */
    for (var er = -1; er <= 1; er += 2) {
      var exr = er*0.19, eyr = HY+0.02, ezr = HZ-0.02;
      sph(g, 0.060, matFur,   exr, eyr, ezr,        0.7, 0.85, 0.35);
      sph(g, 0.038, matEarIn, exr+er*0.005, eyr, ezr+0.01, 0.6, 0.7, 0.28);
      sph(g, 0.045, matDark,  exr+er*0.01, eyr+0.01, ezr-0.005, 0.65, 0.75, 0.22);
      // 颊毛领
      sph(g, 0.09, matFur, er*0.12, HY-0.08, HZ+0.06, 0.7, 0.8, 0.6);
      sph(g, 0.07, matFur, er*0.10, HY-0.12, HZ+0.10, 0.6, 0.65, 0.5);
    }
    sph(g, 0.08, matFur, 0, HY-0.16, HZ+0.06, 0.8, 0.5, 0.6); // 下颌毛
    sph(g, 0.07, matFurDark, 0,    HY+0.16, HZ,       0.75, 0.45, 0.65); // 头顶毛
    sph(g, 0.05, matFurDark, -0.03, HY+0.17, HZ-0.01, 0.6, 0.4, 0.55);
    sph(g, 0.05, matFurDark,  0.03, HY+0.17, HZ-0.01, 0.6, 0.4, 0.55);

    /* ================================================================
     *  5. 前肢（长臂，撑地）— 关节球重叠无缝
     * ================================================================ */
    for (var a = -1; a <= 1; a += 2) {
      var sh = new V3(a*0.25, 0.86, 0.05);   // 肩
      var el = new V3(a*0.28, 0.56, 0.16);   // 肘
      var wr = new V3(a*0.26, 0.28, 0.28);   // 腕
      var pa = new V3(a*0.24, 0.12, 0.36);   // 掌

      sph(g, 0.115, matFur, sh.x, sh.y, sh.z, 0.9, 0.88, 0.82);   // 三角肌
      limbBetween(g, 0.054, 0.046, matFur, sh, el);                // 上臂
      sph(g, 0.052, matFur, el.x, el.y, el.z, 0.9, 0.75, 0.85);   // 肘
      limbBetween(g, 0.042, 0.034, matFur, el, wr);                // 前臂
      sph(g, 0.038, matSkin, wr.x, wr.y, wr.z, 0.85, 0.65, 0.8);  // 腕
      sph(g, 0.044, matSkin, pa.x, pa.y, pa.z, 0.92, 0.45, 1.15); // 掌

      // 四指
      var fd = [{a:-0.30,l:0.05},{a:-0.11,l:0.06},{a:0.05,l:0.062},{a:0.21,l:0.052}];
      for (var fi=0; fi<4; fi++) {
        var bx = pa.x + Math.sin(fd[fi].a)*0.028;
        var bz = pa.z + Math.cos(fd[fi].a)*0.02;
        var tip2 = new V3(bx, pa.y - fd[fi].l*0.55, bz + 0.03);
        limbBetween(g, 0.009, 0.006, matSkin, new V3(bx, pa.y, bz), tip2);
        sph(g, 0.006, matSkin, tip2.x, tip2.y, tip2.z, 0.8, 0.6, 0.9);
        sph(g, 0.005, matNail, tip2.x, tip2.y-0.002, tip2.z+0.004, 0.7, 0.4, 0.8);
      }
      // 拇指
      var th = new V3(pa.x - a*0.032, pa.y+0.01, pa.z+0.01);
      limbBetween(g, 0.010, 0.007, matSkin, th, new V3(th.x - a*0.028, th.y-0.02, th.z+0.015));
      sph(g, 0.005, matNail, th.x - a*0.032, th.y-0.025, th.z+0.018, 0.6, 0.4, 0.7);
    }

    /* ================================================================
     *  6. 后肢（短腿，蹲坐折叠）
     * ================================================================ */
    for (var l = -1; l <= 1; l += 2) {
      var hip = new V3(l*0.19, 0.40, -0.08);  // 髋
      var kne = new V3(l*0.23, 0.34,  0.20);  // 膝（前凸）
      var ank = new V3(l*0.19, 0.12,  0.30);  // 踝
      var foo = new V3(l*0.16, 0.05,  0.38);  // 足

      sph(g, 0.135, matFur, hip.x, hip.y, hip.z, 0.95, 0.88, 0.9); // 臀肌
      limbBetween(g, 0.078, 0.062, matFur, hip, kne);              // 大腿
      sph(g, 0.062, matFur, kne.x, kne.y, kne.z, 0.88, 0.72, 0.85);// 膝
      limbBetween(g, 0.052, 0.040, matFur, kne, ank);              // 小腿
      sph(g, 0.040, matSkin, ank.x, ank.y, ank.z, 0.8, 0.6, 0.75); // 踝
      sph(g, 0.046, matSkin, foo.x, foo.y, foo.z, 0.86, 0.42, 1.3);// 足掌

      // 五趾
      var td = [{a:-0.26,l:0.034},{a:-0.11,l:0.044},{a:0.02,l:0.047},{a:0.14,l:0.042},{a:0.26,l:0.032}];
      for (var ti=0; ti<5; ti++) {
        var tbx = foo.x + Math.sin(td[ti].a)*0.022;
        var tbz = foo.z + Math.cos(td[ti].a)*0.015;
        var t2 = new V3(tbx, foo.y-0.005, tbz + td[ti].l);
        limbBetween(g, 0.008, 0.005, matSkin, new V3(tbx, foo.y, tbz), t2);
        sph(g, 0.005, matNail, t2.x, t2.y, t2.z+0.003, 0.6, 0.4, 0.7);
      }
      // 拇趾（外展抓握）
      var ht = new V3(foo.x + l*0.032, foo.y+0.01, foo.z+0.01);
      limbBetween(g, 0.009, 0.006, matSkin, ht, new V3(ht.x + l*0.026, ht.y-0.005, ht.z+0.02));
    }

    /* ================================================================
     *  7. 尾（中等长度，自然后伸微弯）
     * ================================================================ */
    var tailPts = [
      new V3(0, 0.40, -0.30),
      new V3(0.02, 0.33, -0.44),
      new V3(0.05, 0.24, -0.54),
      new V3(0.08, 0.17, -0.60),
      new V3(0.10, 0.13, -0.62),
      new V3(0.10, 0.12, -0.58)
    ];
    var tailCurve = new THREE.CatmullRomCurve3(tailPts);
    var N = 16;
    for (var ts = 0; ts < N; ts++) {
      var t0 = ts/N, t1 = (ts+1)/N;
      var p0 = tailCurve.getPointAt(t0), p1 = tailCurve.getPointAt(t1);
      var r0 = 0.030*(1 - t0*0.62), r1 = 0.030*(1 - t1*0.62);
      var mid = p0.clone().lerp(p1, 0.5);
      var seg = addMesh(g, new THREE.CylinderGeometry(r0, r1, p0.distanceTo(p1), 10), matFur, mid.x, mid.y, mid.z);
      seg.quaternion.setFromUnitVectors(new V3(0,1,0), new V3().subVectors(p1, p0).normalize());
    }
    var tipP = tailCurve.getPointAt(0.97);
    sph(g, 0.016, matFurDark, tipP.x, tipP.y, tipP.z, 0.8, 0.8, 1.0);

    /* ================================================================
     *  整体姿态
     * ================================================================ */
    g.rotation.x = -0.04;
    g.rotation.y = 0.06;

    return g;
  }
});