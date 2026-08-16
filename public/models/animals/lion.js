/**
 * 动物素材：狮（写实增强版）
 * 形象：雄狮——程序化毛皮纹理、多层鬃毛、解剖级体型、五层眼部结构
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'lion',
  name: '狮',
  category: '动物',
  description: '写实雄狮：程序化金棕毛皮、三层渐变鬃毛、解剖肌肉结构、自然尾姿。',
  use: '草原 · 猛兽 · 草原之王',
  flat: false,
  stats: { hp: 260, atk: 26, def: 9, atkRange: 1.8, atkArea: 1, atkCd: 1.1, moveSpeed: 3.8 },
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(2.6); // 体型缩放：狮子比人大

    /* ================================================================
     *  底层工具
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
      var m = addMesh(parent, new THREE.SphereGeometry(r, 28, 20), mat, x, y, z);
      m.scale.set(sx || 1, sy || 1, sz || 1);
      return m;
    }

    /* ================================================================
     *  ★ Canvas 程序化狮子毛皮纹理
     * ================================================================ */
    function makeCanvas(w, h) {
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      return { c: c, x: c.getContext('2d') };
    }

    // 身体纹理（金棕底色 + 毛发噪点 + 微妙色差）
    function bodyTexture() {
      var o = makeCanvas(512, 512);
      var ctx = o.x, W = 512, H = 512;

      // 底色渐变（背深腹浅）
      var grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#a07020');
      grad.addColorStop(0.3, '#c49030');
      grad.addColorStop(0.6, '#d4a040');
      grad.addColorStop(1, '#e8d0a0');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // 毛发笔触（上万根微小线条模拟毛流方向）
      for (var i = 0; i < 15000; i++) {
        var mx = Math.random() * W;
        var my = Math.random() * H;
        var ma = Math.random() * 0.1;
        ctx.strokeStyle = Math.random() > 0.5
          ? 'rgba(200,160,60,' + ma + ')'
          : 'rgba(140,100,30,' + ma + ')';
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(mx, my);
        // 毛流方向：背部向后，腹部向下
        var dx = (Math.random() - 0.5) * 2;
        var dy = Math.random() * 4 + 1;
        ctx.lineTo(mx + dx, my + dy);
        ctx.stroke();
      }

      // 腹部浅色过渡
      var bellyGrad = ctx.createLinearGradient(0, H * 0.65, 0, H);
      bellyGrad.addColorStop(0, 'rgba(235,220,180,0)');
      bellyGrad.addColorStop(0.5, 'rgba(235,220,180,0.4)');
      bellyGrad.addColorStop(1, 'rgba(240,230,200,0.7)');
      ctx.fillStyle = bellyGrad;
      ctx.fillRect(0, H * 0.65, W, H * 0.35);

      var tex = new THREE.CanvasTexture(o.c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      return tex;
    }

    // 面部纹理（略浅的金棕 + 吻部白区 + 鼻周深色）
    function faceTexture() {
      var o = makeCanvas(512, 512);
      var ctx = o.x, W = 512, H = 512;

      ctx.fillStyle = '#c89838';
      ctx.fillRect(0, 0, W, H);

      // 吻部/下巴白色区域
      ctx.fillStyle = 'rgba(240,232,210,0.8)';
      ctx.beginPath();
      ctx.ellipse(W * 0.5, H * 0.68, 80, 60, 0, 0, Math.PI * 2);
      ctx.fill();

      // 眼下至面颊浅色区
      ctx.fillStyle = 'rgba(220,200,160,0.5)';
      ctx.beginPath();
      ctx.ellipse(W * 0.3, H * 0.52, 50, 40, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(W * 0.7, H * 0.52, 50, 40, -0.2, 0, Math.PI * 2);
      ctx.fill();

      // 鼻周深色
      ctx.fillStyle = 'rgba(80,50,20,0.3)';
      ctx.beginPath();
      ctx.ellipse(W * 0.5, H * 0.58, 40, 30, 0, 0, Math.PI * 2);
      ctx.fill();

      // 毛发噪点
      for (var i = 0; i < 8000; i++) {
        var fx = Math.random() * W, fy = Math.random() * H;
        ctx.strokeStyle = 'rgba(180,140,50,' + (Math.random() * 0.08) + ')';
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.lineTo(fx + (Math.random() - 0.5) * 2, fy + Math.random() * 3);
        ctx.stroke();
      }

      return new THREE.CanvasTexture(o.c);
    }

    // 鬃毛纹理（深棕渐变 + 粗毛流）
    function maneTexture() {
      var o = makeCanvas(256, 256);
      var ctx = o.x, W = 256, H = 256;

      var grad = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W / 2);
      grad.addColorStop(0, '#6a4418');
      grad.addColorStop(0.5, '#4a2e0e');
      grad.addColorStop(1, '#3a2208');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // 粗毛流笔触
      for (var i = 0; i < 6000; i++) {
        var mx = Math.random() * W;
        var my = Math.random() * H;
        ctx.strokeStyle = Math.random() > 0.4
          ? 'rgba(90,60,20,' + (Math.random() * 0.15) + ')'
          : 'rgba(40,25,8,' + (Math.random() * 0.12) + ')';
        ctx.lineWidth = 1 + Math.random();
        ctx.beginPath();
        ctx.moveTo(mx, my);
        // 鬃毛从中心向外辐射
        var angle = Math.atan2(my - H / 2, mx - W / 2);
        ctx.lineTo(mx + Math.cos(angle) * (3 + Math.random() * 5),
                   my + Math.sin(angle) * (3 + Math.random() * 5));
        ctx.stroke();
      }

      return new THREE.CanvasTexture(o.c);
    }

    // 尾尖毛球纹理
    function tailTipTexture() {
      var o = makeCanvas(128, 128);
      var ctx = o.x;
      ctx.fillStyle = '#3a2208';
      ctx.fillRect(0, 0, 128, 128);
      for (var i = 0; i < 2000; i++) {
        ctx.strokeStyle = 'rgba(60,35,10,' + (Math.random() * 0.2) + ')';
        ctx.lineWidth = 0.8;
        var tx = Math.random() * 128, ty = Math.random() * 128;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx + (Math.random() - 0.5) * 4, ty + (Math.random() - 0.5) * 4);
        ctx.stroke();
      }
      return new THREE.CanvasTexture(o.c);
    }

    /* ================================================================
     *  材质
     * ================================================================ */
    var texBody = bodyTexture();
    var texFace = faceTexture();
    var texMane = maneTexture();
    var texTailTip = tailTipTexture();

    var matBody = new THREE.MeshStandardMaterial({
      map: texBody, roughness: 0.9, metalness: 0,
      bumpMap: texBody, bumpScale: 0.012
    });
    var matFace = new THREE.MeshStandardMaterial({
      map: texFace, roughness: 0.85, metalness: 0,
      bumpMap: texFace, bumpScale: 0.008
    });
    var matBelly = new THREE.MeshStandardMaterial({
      color: 0xe8d4a8, roughness: 0.92, metalness: 0
    });
    var matManeDark = new THREE.MeshStandardMaterial({
      map: texMane, color: 0x4a2e0e, roughness: 0.95, metalness: 0,
      bumpMap: texMane, bumpScale: 0.02
    });
    var matManeMid = new THREE.MeshStandardMaterial({
      map: texMane, color: 0x6a4418, roughness: 0.92, metalness: 0
    });
    var matManeLight = new THREE.MeshStandardMaterial({
      map: texMane, color: 0x8a6028, roughness: 0.9, metalness: 0
    });
    var matNose = new THREE.MeshStandardMaterial({
      color: 0x3d2b10, roughness: 0.5, metalness: 0.05
    });
    var matEyeWhite = new THREE.MeshStandardMaterial({
      color: 0xf5f0e0, roughness: 0.3
    });
    var matIris = new THREE.MeshStandardMaterial({
      color: 0xb8860b, emissive: 0x332200, roughness: 0.2, metalness: 0.1
    });
    var matPupil = new THREE.MeshBasicMaterial({ color: 0x050505 });
    var matHighlight = new THREE.MeshBasicMaterial({ color: 0xffffff });
    var matEarIn = new THREE.MeshStandardMaterial({
      color: 0x2a1a08, roughness: 0.9
    });
    var matWhisker = new THREE.MeshBasicMaterial({ color: 0xf0e8d8 });
    var matPad = new THREE.MeshStandardMaterial({
      color: 0x6a4a30, roughness: 0.7
    });
    var matClaw = new THREE.MeshStandardMaterial({
      color: 0xd8d0c0, roughness: 0.4
    });
    var matTailTip = new THREE.MeshStandardMaterial({
      map: texTailTip, color: 0x3a2208, roughness: 0.95, metalness: 0
    });

    /* ================================================================
     *  躯干（雄狮特征：前躯厚重、肩高臀低、胸腔宽）
     * ================================================================ */
    // 胸腔（雄狮标志性宽大前胸）
    sph(g, 0.55, matBody, 0, 0.72, 0.40, 1.05, 0.85, 1.1);
    // 背部
    sph(g, 0.50, matBody, 0, 0.80, 0.10, 0.95, 0.68, 1.2);
    // 腰部（比虎更粗壮，狮子腰不细）
    sph(g, 0.42, matBody, 0, 0.65, -0.15, 0.85, 0.68, 1.0);
    // 臀部
    sph(g, 0.44, matBody, 0, 0.62, -0.52, 0.95, 0.78, 0.95);
    // 肩胛隆起（雄狮肩部特别高）
    sph(g, 0.25, matBody, 0, 0.92, 0.30, 1.3, 0.55, 0.9);

    // 白色腹底
    sph(g, 0.42, matBelly, 0, 0.46, 0.10, 0.78, 0.45, 1.2);
    sph(g, 0.32, matBelly, 0, 0.55, 0.50, 0.7, 0.5, 0.85);
    // 喉胸浅色
    sph(g, 0.28, matBelly, 0, 0.62, 0.68, 0.65, 0.55, 0.65);

    /* ================================================================
     *  头部（方脸、宽颧、短吻）
     * ================================================================ */
    // 颅骨（狮子头骨比虎更方正）
    sph(g, 0.35, matFace, 0, 1.0, 0.88, 1.08, 0.95, 1.0);
    // 额顶
    sph(g, 0.26, matFace, 0, 1.14, 0.82, 0.95, 0.6, 0.88);
    // 颧弓（宽脸）
    sph(g, 0.22, matFace, -0.24, 0.95, 0.95, 0.65, 0.58, 0.72);
    sph(g, 0.22, matFace, 0.24, 0.95, 0.95, 0.65, 0.58, 0.72);
    // 吻部（短而宽钝）
    sph(g, 0.19, matFace, 0, 0.90, 1.18, 0.9, 0.72, 0.88);
    // 下颚
    sph(g, 0.14, matBelly, 0, 0.82, 1.12, 0.75, 0.48, 0.72);
    // 鼻梁
    sph(g, 0.08, matFace, 0, 1.0, 1.15, 0.5, 0.55, 0.6);
    // 鼻头（宽大三角）
    sph(g, 0.068, matNose, 0, 0.92, 1.32, 1.2, 0.72, 0.78);
    // 鼻孔
    sph(g, 0.02, matPupil, -0.028, 0.915, 1.35, 1, 0.7, 0.5);
    sph(g, 0.02, matPupil, 0.028, 0.915, 1.35, 1, 0.7, 0.5);
    // 嘴线
    sph(g, 0.025, matEarIn, 0, 0.85, 1.30, 1.5, 0.3, 0.4);

    /* ================================================================
     *  眼睛（五层结构）
     * ================================================================ */
    for (var e = -1; e <= 1; e += 2) {
      var ex = e * 0.17;
      // 眼窝阴影
      sph(g, 0.062, matEarIn, ex, 1.06, 1.06, 0.88, 0.68, 0.48);
      // 巩膜
      var eyeball = addMesh(g,
        new THREE.SphereGeometry(0.048, 16, 12), matEyeWhite, ex, 1.06, 1.08);
      eyeball.scale.set(1.12, 0.88, 0.45);
      // 虹膜（琥珀金）
      var iris = addMesh(g,
        new THREE.SphereGeometry(0.036, 14, 10), matIris, ex, 1.06, 1.105);
      iris.scale.set(0.92, 0.92, 0.4);
      // 瞳孔（圆形，猫科在光线下为圆瞳）
      var pupil = addMesh(g,
        new THREE.SphereGeometry(0.019, 8, 6), matPupil, ex, 1.06, 1.115);
      pupil.scale.set(0.9, 0.9, 0.35);
      // 双高光
      addMesh(g, new THREE.SphereGeometry(0.007, 6, 4), matHighlight,
        ex - 0.013, 1.075, 1.125);
      addMesh(g, new THREE.SphereGeometry(0.004, 4, 4), matHighlight,
        ex + 0.009, 1.048, 1.125);
      // 上眼睑
      sph(g, 0.042, matEarIn, ex, 1.098, 1.07, 0.92, 0.28, 0.42);
      // 眼下浅色泪痕区
      sph(g, 0.03, matBelly, ex + e * 0.015, 0.99, 1.08, 0.22, 0.5, 0.32);
    }

    /* ================================================================
     *  耳朵（圆耳，被鬃毛半遮）
     * ================================================================ */
    for (var er = -1; er <= 1; er += 2) {
      sph(g, 0.10, matFace, er * 0.22, 1.30, 0.80, 0.88, 1.0, 0.68);
      sph(g, 0.06, matEarIn, er * 0.22, 1.31, 0.78, 0.78, 0.82, 0.42);
      sph(g, 0.04, matBelly, er * 0.21, 1.30, 0.83, 0.55, 0.65, 0.35);
    }

    /* ================================================================
     *  ★ 鬃毛（四层渐变：内浅→外深，辐射状分布，覆盖颈胸）
     * ================================================================ */
    // 第一层：内层浅鬃（紧贴面部两侧与头顶，不遮挡吻部）
    var maneL1 = [
      [-0.28, 1.28, 0.68], [0.28, 1.28, 0.68],
      [-0.34, 1.18, 0.88], [0.34, 1.18, 0.88],
      [-0.36, 1.06, 1.06], [0.36, 1.06, 1.06],
      [-0.32, 0.94, 1.18], [0.32, 0.94, 1.18],
      [0, 1.38, 0.62], [0, 1.34, 0.50]
    ];
    for (var m1 = 0; m1 < maneL1.length; m1++) {
      sph(g, 0.14, matManeLight, maneL1[m1][0], maneL1[m1][1], maneL1[m1][2],
        1.0, 1.05, 0.9);
    }

    // 第二层：中层鬃毛（两侧与头顶，不遮挡吻部）
    var maneL2 = [
      [-0.34, 1.30, 0.58], [0.34, 1.30, 0.58],
      [-0.40, 1.20, 0.78], [0.40, 1.20, 0.78],
      [-0.44, 1.08, 0.98], [0.44, 1.08, 0.98],
      [-0.42, 0.94, 1.16], [0.42, 0.94, 1.16],
      [0, 1.42, 0.52], [0, 1.38, 0.40],
      [-0.22, 1.40, 0.46], [0.22, 1.40, 0.46]
    ];
    for (var m2 = 0; m2 < maneL2.length; m2++) {
      sph(g, 0.17, matManeMid, maneL2[m2][0], maneL2[m2][1], maneL2[m2][2],
        1.0, 1.08, 0.92);
    }

    // 第三层：外层深鬃（最大最厚，从两侧和头顶定义轮廓，不遮挡吻部）
    var maneL3 = [
      [-0.38, 1.32, 0.48], [0.38, 1.32, 0.48],
      [-0.46, 1.22, 0.68], [0.46, 1.22, 0.68],
      [-0.50, 1.10, 0.88], [0.50, 1.10, 0.88],
      [-0.48, 0.96, 1.08], [0.48, 0.96, 1.08],
      [0, 1.46, 0.42], [0, 1.42, 0.30],
      [-0.26, 1.44, 0.38], [0.26, 1.44, 0.38]
    ];
    for (var m3 = 0; m3 < maneL3.length; m3++) {
      sph(g, 0.20, matManeDark, maneL3[m3][0], maneL3[m3][1], maneL3[m3][2],
        1.0, 1.1, 0.95);
    }

    // 第四层：后颈/胸部下垂鬃毛（雄狮标志性的胸毛）
    var maneL4 = [
      [-0.30, 1.10, 0.32], [0.30, 1.10, 0.32],
      [-0.34, 0.96, 0.22], [0.34, 0.96, 0.22],
      [-0.32, 0.82, 0.14], [0.32, 0.82, 0.14],
      [-0.26, 0.68, 0.08], [0.26, 0.68, 0.08],
      [-0.18, 0.56, 0.04], [0.18, 0.56, 0.04],
      [0, 0.50, 0.02],
      // 胸前下垂鬃
      [-0.20, 0.62, 0.52], [0.20, 0.62, 0.52],
      [-0.14, 0.54, 0.58], [0.14, 0.54, 0.58],
      [0, 0.48, 0.56]
    ];
    for (var m4 = 0; m4 < maneL4.length; m4++) {
      sph(g, 0.16, matManeDark, maneL4[m4][0], maneL4[m4][1], maneL4[m4][2],
        0.95, 1.15, 0.88);
    }

    /* ================================================================
     *  胡须
     * ================================================================ */
    for (var ws = -1; ws <= 1; ws += 2) {
      for (var wr = 0; wr < 4; wr++) {
        var wAngle = ws * (0.18 + wr * 0.14);
        var wMesh = addMesh(g,
          new THREE.CylinderGeometry(0.0025, 0.001, 0.20 + wr * 0.02, 4),
          matWhisker,
          ws * (0.10 + wr * 0.015), 0.88 - wr * 0.025, 1.28 + wr * 0.015,
          0, 0, wAngle
        );
        wMesh.rotation.x = 0.18;
      }
    }

    /* ================================================================
     *  四肢（雄狮前肢极粗，关节明显）
     * ================================================================ */
    var legDefs = [
      { x: -0.32, z: 0.38, front: true },
      { x:  0.32, z: 0.38, front: true },
      { x: -0.30, z: -0.52, front: false },
      { x:  0.30, z: -0.52, front: false }
    ];
    legDefs.forEach(function (ld) {
      var r = ld.front ? 0.13 : 0.14;
      // 肩/髋肌肉球
      sph(g, r * 1.5, matBody, ld.x, 0.60, ld.z, 0.92, 1.02, 0.88);
      // 上段
      addMesh(g, new THREE.CylinderGeometry(r, r * 0.82, 0.38, 14),
        matBody, ld.x, 0.40, ld.z);
      // 关节
      sph(g, r * 0.82, matBody, ld.x, 0.22, ld.z + (ld.front ? 0.015 : -0.01),
        0.88, 0.72, 0.92);
      // 下段
      addMesh(g, new THREE.CylinderGeometry(r * 0.78, r * 0.62, 0.28, 12),
        matBody, ld.x, 0.10, ld.z + (ld.front ? 0.02 : -0.015));
      // 脚掌（雄狮掌特别宽）
      sph(g, 0.115, matBody, ld.x, 0.04, ld.z + 0.04, 1.08, 0.42, 1.38);
      // 脚趾
      for (var toe = -1; toe <= 1; toe++) {
        sph(g, 0.028, matBelly, ld.x + toe * 0.048, 0.035, ld.z + 0.10,
          0.6, 0.38, 0.72);
      }
      // 爪尖
      for (var cl = -1; cl <= 1; cl += 2) {
        sph(g, 0.013, matClaw, ld.x + cl * 0.065, 0.025, ld.z + 0.12,
          0.5, 0.4, 0.8);
      }
      // 脚垫
      sph(g, 0.04, matPad, ld.x, 0.015, ld.z + 0.04, 0.8, 0.35, 0.9);
    });

    /* ================================================================
     *  尾巴（CatmullRom曲线 + 尾尖毛球）
     * ================================================================ */
    var tailPts = [
      new THREE.Vector3(0, 0.62, -0.82),
      new THREE.Vector3(0, 0.68, -1.15),
      new THREE.Vector3(0.03, 0.78, -1.48),
      new THREE.Vector3(0.05, 0.92, -1.78),
      new THREE.Vector3(0.02, 1.02, -2.05),
      new THREE.Vector3(-0.02, 1.08, -2.25)
    ];
    var tailCurve = new THREE.CatmullRomCurve3(tailPts);
    var tailGeo = new THREE.TubeGeometry(tailCurve, 28, 0.048, 10, false);
    var tailMesh = new THREE.Mesh(tailGeo, matBody);
    tailMesh.castShadow = true;
    g.add(tailMesh);

    // 尾尖毛球（狮子标志性特征）
    var tipP = tailCurve.getPointAt(0.97);
    sph(g, 0.12, matTailTip, tipP.x, tipP.y, tipP.z, 0.85, 0.85, 1.2);
    // 毛球蓬松层次
    sph(g, 0.08, matManeDark, tipP.x + 0.04, tipP.y + 0.03, tipP.z - 0.04,
      0.8, 0.8, 0.9);
    sph(g, 0.07, matManeDark, tipP.x - 0.03, tipP.y - 0.02, tipP.z - 0.03,
      0.75, 0.75, 0.85);
    sph(g, 0.06, matManeMid, tipP.x, tipP.y + 0.05, tipP.z + 0.02,
      0.7, 0.7, 0.8);

    /* ================================================================
     *  整体姿态
     * ================================================================ */
    g.rotation.x = -0.04;   // 微抬头（雄狮威严感）
    g.rotation.y = -0.06;   // 微侧身

    return g;
  }
});