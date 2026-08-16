/**
 * 动物素材：虎（写实增强版 v3）
 * 核心改进：Canvas程序化虎皮纹理 + 解剖级体型 + 多层眼睛 + 曲线尾巴
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'tiger',
  name: '虎',
  category: '动物',
  description: '写实孟加拉虎：程序化虎皮纹理、解剖级肌肉、多层眼部、自然姿态。',
  use: '森林/山林 · 猛兽 · 百兽之王',
  flat: false,
  stats: { hp: 300, atk: 30, def: 10, atkRange: 1.9, atkArea: 1, atkCd: 1.0, moveSpeed: 4.0 },
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(2.8); // 体型缩放：老虎比人大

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
      var m = addMesh(parent,
        new THREE.SphereGeometry(r, 28, 20), mat, x, y, z);
      m.scale.set(sx || 1, sy || 1, sz || 1);
      return m;
    }

    /* ================================================================
     *  ★ Canvas 程序化虎皮纹理（核心突破）
     * ================================================================ */
    function makeCanvas(w, h) {
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      return { c: c, x: c.getContext('2d') };
    }

    // ---- 身体纹理（橙底 + 黑色竖纹 + 毛发噪点）----
    function bodyTexture() {
      var o = makeCanvas(1024, 512);
      var ctx = o.x, W = o.c.width, H = o.c.height;

      // 底色渐变（背部深橙 → 腹部浅橙）
      var grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#b8641a');
      grad.addColorStop(0.35, '#d4822e');
      grad.addColorStop(0.6, '#e09040');
      grad.addColorStop(1, '#f0e8d8');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // 毛发噪点（上千个微小笔触模拟毛流感）
      for (var i = 0; i < 12000; i++) {
        var nx = Math.random() * W;
        var ny = Math.random() * H;
        var na = Math.random() * 0.12;
        ctx.strokeStyle = Math.random() > 0.5
          ? 'rgba(220,150,60,' + na + ')'
          : 'rgba(160,95,25,' + na + ')';
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(nx, ny);
        ctx.lineTo(nx + (Math.random() - 0.5) * 3, ny + Math.random() * 4);
        ctx.stroke();
      }

      // ★ 虎纹（贝塞尔曲线，从背部向下延伸，两侧对称但带随机偏移）
      ctx.lineCap = 'round';
      var stripeCount = 14;
      for (var s = 0; s < stripeCount; s++) {
        var t = s / stripeCount;
        var baseX = t * W;
        var jitter = (Math.random() - 0.5) * 18;
        var lw = 10 + Math.random() * 14; // 条纹宽度变化

        // 左半
        ctx.strokeStyle = 'rgba(20,14,5,' + (0.85 + Math.random() * 0.15) + ')';
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(baseX + jitter, H * 0.05);
        ctx.bezierCurveTo(
          baseX + jitter + 15 + Math.random() * 20, H * 0.3,
          baseX + jitter - 10 - Math.random() * 15, H * 0.6,
          baseX + jitter + (Math.random() - 0.5) * 25, H * 0.85
        );
        ctx.stroke();

        // 条纹分叉（真实虎纹常有分叉）
        if (Math.random() > 0.5) {
          ctx.lineWidth = lw * 0.5;
          ctx.beginPath();
          ctx.moveTo(baseX + jitter, H * 0.4);
          ctx.quadraticCurveTo(
            baseX + jitter + 30, H * 0.55,
            baseX + jitter + 20 + Math.random() * 15, H * 0.75
          );
          ctx.stroke();
        }
      }

      // 腹部白色区域
      var bellyGrad = ctx.createLinearGradient(0, H * 0.7, 0, H);
      bellyGrad.addColorStop(0, 'rgba(245,240,230,0)');
      bellyGrad.addColorStop(0.4, 'rgba(245,240,230,0.6)');
      bellyGrad.addColorStop(1, 'rgba(248,244,236,0.9)');
      ctx.fillStyle = bellyGrad;
      ctx.fillRect(0, H * 0.7, W, H * 0.3);

      var tex = new THREE.CanvasTexture(o.c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      return tex;
    }

    // ---- 面部纹理（白底 + 额纹 + 面颊）----
    function faceTexture() {
      var o = makeCanvas(512, 512);
      var ctx = o.x, W = 512, H = 512;

      // 底色：浅橙
      ctx.fillStyle = '#d88a35';
      ctx.fillRect(0, 0, W, H);

      // 面颊白色（左右两大块）
      ctx.fillStyle = 'rgba(248,244,236,0.85)';
      ctx.beginPath();
      ctx.ellipse(W * 0.22, H * 0.6, 90, 110, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(W * 0.78, H * 0.6, 90, 110, -0.2, 0, Math.PI * 2);
      ctx.fill();

      // 吻部白色
      ctx.fillStyle = 'rgba(250,246,240,0.9)';
      ctx.beginPath();
      ctx.ellipse(W * 0.5, H * 0.72, 70, 55, 0, 0, Math.PI * 2);
      ctx.fill();

      // 额头"王"纹（三条竖纹）
      ctx.strokeStyle = 'rgba(18,12,4,0.9)';
      ctx.lineCap = 'round';
      // 中竖
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(W * 0.5, H * 0.08);
      ctx.lineTo(W * 0.5, H * 0.28);
      ctx.stroke();
      // 左竖
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(W * 0.38, H * 0.1);
      ctx.quadraticCurveTo(W * 0.36, H * 0.2, W * 0.39, H * 0.3);
      ctx.stroke();
      // 右竖
      ctx.beginPath();
      ctx.moveTo(W * 0.62, H * 0.1);
      ctx.quadraticCurveTo(W * 0.64, H * 0.2, W * 0.61, H * 0.3);
      ctx.stroke();
      // 横纹
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(W * 0.32, H * 0.18);
      ctx.quadraticCurveTo(W * 0.5, H * 0.15, W * 0.68, H * 0.18);
      ctx.stroke();

      // 眼下泪痕
      ctx.strokeStyle = 'rgba(15,10,3,0.7)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(W * 0.32, H * 0.42);
      ctx.quadraticCurveTo(W * 0.28, H * 0.55, W * 0.24, H * 0.65);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(W * 0.68, H * 0.42);
      ctx.quadraticCurveTo(W * 0.72, H * 0.55, W * 0.76, H * 0.65);
      ctx.stroke();

      // 毛发噪点
      for (var i = 0; i < 6000; i++) {
        var fx = Math.random() * W, fy = Math.random() * H;
        ctx.strokeStyle = 'rgba(200,140,50,' + (Math.random() * 0.08) + ')';
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.lineTo(fx + (Math.random() - 0.5) * 2, fy + Math.random() * 3);
        ctx.stroke();
      }

      var tex = new THREE.CanvasTexture(o.c);
      return tex;
    }

    // ---- 腹部/四肢内侧白色纹理 ----
    function bellyTexture() {
      var o = makeCanvas(256, 256);
      var ctx = o.x;
      ctx.fillStyle = '#f5f0e6';
      ctx.fillRect(0, 0, 256, 256);
      for (var i = 0; i < 3000; i++) {
        ctx.fillStyle = 'rgba(230,220,200,' + (Math.random() * 0.15) + ')';
        ctx.fillRect(Math.random() * 256, Math.random() * 256, 1, 2);
      }
      var tex = new THREE.CanvasTexture(o.c);
      return tex;
    }

    // ---- 尾巴纹理（橙底+黑环）----
    function tailTexture() {
      var o = makeCanvas(256, 64);
      var ctx = o.x;
      ctx.fillStyle = '#d07828';
      ctx.fillRect(0, 0, 256, 64);
      // 黑环
      for (var r = 0; r < 7; r++) {
        var rx = 20 + r * 34;
        ctx.fillStyle = 'rgba(18,12,4,0.9)';
        ctx.fillRect(rx, 0, 10 + Math.random() * 6, 64);
      }
      // 尾尖黑
      ctx.fillStyle = 'rgba(10,8,3,0.95)';
      ctx.fillRect(230, 0, 26, 64);
      var tex = new THREE.CanvasTexture(o.c);
      tex.wrapS = THREE.RepeatWrapping;
      return tex;
    }

    /* ================================================================
     *  材质
     * ================================================================ */
    var texBody = bodyTexture();
    var texFace = faceTexture();
    var texBelly = bellyTexture();
    var texTail = tailTexture();

    var matBody = new THREE.MeshStandardMaterial({
      map: texBody, roughness: 0.88, metalness: 0,
      bumpMap: texBody, bumpScale: 0.015
    });
    var matFace = new THREE.MeshStandardMaterial({
      map: texFace, roughness: 0.85, metalness: 0,
      bumpMap: texFace, bumpScale: 0.01
    });
    var matBelly = new THREE.MeshStandardMaterial({
      map: texBelly, roughness: 0.92, metalness: 0
    });
    var matNose = new THREE.MeshStandardMaterial({
      color: 0x3a2518, roughness: 0.5, metalness: 0.05
    });
    var matEyeWhite = new THREE.MeshStandardMaterial({
      color: 0xf5f0e0, roughness: 0.3
    });
    var matIris = new THREE.MeshStandardMaterial({
      color: 0xd4a020, emissive: 0x443300, roughness: 0.2, metalness: 0.1
    });
    var matPupil = new THREE.MeshBasicMaterial({ color: 0x050505 });
    var matHighlight = new THREE.MeshBasicMaterial({ color: 0xffffff });
    var matEarIn = new THREE.MeshStandardMaterial({
      color: 0x1a1a1a, roughness: 0.9
    });
    var matEarSpot = new THREE.MeshStandardMaterial({
      color: 0xf0ece0, roughness: 0.9
    });
    var matWhisker = new THREE.MeshBasicMaterial({ color: 0xf5f0e8 });
    var matClaw = new THREE.MeshStandardMaterial({
      color: 0xd8d0c0, roughness: 0.4
    });
    var matTail = new THREE.MeshStandardMaterial({
      map: texTail, roughness: 0.88, metalness: 0
    });

    /* ================================================================
     *  躯干（解剖结构：胸腔大、腰细、臀高）
     * ================================================================ */
    // 胸腔（前胸宽大）
    sph(g, 0.52, matBody, 0, 0.68, 0.42, 1.02, 0.82, 1.1);
    // 背部（略高）
    sph(g, 0.48, matBody, 0, 0.76, 0.15, 0.92, 0.65, 1.15);
    // 腰部（收窄）
    sph(g, 0.36, matBody, 0, 0.62, -0.12, 0.78, 0.62, 0.95);
    // 臀部（高耸）
    sph(g, 0.46, matBody, 0, 0.72, -0.52, 0.95, 0.82, 1.0);
    // 肩胛隆起
    sph(g, 0.2, matBody, 0, 0.85, 0.35, 1.2, 0.5, 0.8);

    // 白色腹底
    sph(g, 0.38, matBelly, 0, 0.44, 0.15, 0.72, 0.42, 1.25);
    sph(g, 0.3, matBelly, 0, 0.52, 0.55, 0.65, 0.48, 0.8);
    // 喉胸白
    sph(g, 0.22, matBelly, 0, 0.58, 0.72, 0.6, 0.5, 0.6);

    /* ================================================================
     *  头部（宽颧骨、短吻、猫科比例）
     * ================================================================ */
    // 颅骨
    sph(g, 0.33, matFace, 0, 0.95, 0.95, 1.05, 0.92, 1.0);
    // 额顶
    sph(g, 0.25, matFace, 0, 1.08, 0.88, 0.9, 0.6, 0.85);
    // 颧弓（宽脸关键）
    sph(g, 0.2, matFace, -0.22, 0.9, 1.0, 0.65, 0.55, 0.7);
    sph(g, 0.2, matFace, 0.22, 0.9, 1.0, 0.65, 0.55, 0.7);
    // 面颊白毛（多层蓬松）
    for (var c = -1; c <= 1; c += 2) {
      sph(g, 0.17, matBelly, c * 0.27, 0.86, 1.04, 0.55, 0.6, 0.45);
      sph(g, 0.14, matBelly, c * 0.31, 0.82, 0.98, 0.45, 0.5, 0.4);
      sph(g, 0.11, matBelly, c * 0.33, 0.78, 0.92, 0.4, 0.45, 0.35);
    }
    // 吻部（短而宽）
    sph(g, 0.17, matBelly, 0, 0.85, 1.2, 0.85, 0.68, 0.85);
    // 下颚
    sph(g, 0.12, matBelly, 0, 0.78, 1.15, 0.7, 0.45, 0.7);
    // 鼻头
    sph(g, 0.065, matNose, 0, 0.88, 1.36, 1.15, 0.7, 0.75);
    // 鼻孔暗示
    sph(g, 0.018, matPupil, -0.025, 0.875, 1.39, 1, 0.7, 0.5);
    sph(g, 0.018, matPupil, 0.025, 0.875, 1.39, 1, 0.7, 0.5);
    // 鼻梁
    sph(g, 0.05, matFace, 0, 0.96, 1.18, 0.35, 0.5, 0.45);

    /* ================================================================
     *  眼睛（五层结构：眼窝→巩膜→虹膜→瞳孔→高光）
     * ================================================================ */
    for (var e = -1; e <= 1; e += 2) {
      var ex = e * 0.155;
      // 眼窝阴影
      sph(g, 0.06, matEarIn, ex, 1.0, 1.12, 0.85, 0.65, 0.45);
      // 巩膜
      var eyeball = addMesh(g,
        new THREE.SphereGeometry(0.046, 16, 12), matEyeWhite, ex, 1.0, 1.13);
      eyeball.scale.set(1.1, 0.85, 0.45);
      // 虹膜
      var iris = addMesh(g,
        new THREE.SphereGeometry(0.035, 14, 10), matIris, ex, 1.0, 1.155);
      iris.scale.set(0.9, 0.9, 0.4);
      // 瞳孔（竖瞳）
      var pupil = addMesh(g,
        new THREE.SphereGeometry(0.018, 8, 6), matPupil, ex, 1.0, 1.165);
      pupil.scale.set(0.55, 1.15, 0.35);
      // 高光（两个点，增加灵动感）
      addMesh(g, new THREE.SphereGeometry(0.007, 6, 4), matHighlight,
        ex - 0.012, 1.015, 1.175);
      addMesh(g, new THREE.SphereGeometry(0.004, 4, 4), matHighlight,
        ex + 0.008, 0.99, 1.175);
      // 上眼睑线条
      sph(g, 0.04, matEarIn, ex, 1.035, 1.13, 0.9, 0.25, 0.4);
      // 泪痕
      sph(g, 0.028, matEarIn, ex + e * 0.02, 0.94, 1.14, 0.2, 0.55, 0.3);
    }

    /* ================================================================
     *  耳朵（圆耳 + 耳背黑斑 + 白斑 + 耳簇毛）
     * ================================================================ */
    for (var er = -1; er <= 1; er += 2) {
      // 耳壳
      sph(g, 0.095, matFace, er * 0.2, 1.27, 0.9, 0.85, 1.05, 0.65);
      // 耳背黑斑
      sph(g, 0.065, matEarIn, er * 0.2, 1.29, 0.88, 0.75, 0.85, 0.4);
      // 耳背白斑
      sph(g, 0.032, matEarSpot, er * 0.2, 1.3, 0.9, 0.55, 0.6, 0.3);
      // 耳内
      sph(g, 0.05, matBelly, er * 0.19, 1.27, 0.93, 0.6, 0.7, 0.35);
      // 耳尖簇毛
      sph(g, 0.02, matFace, er * 0.2, 1.35, 0.9, 0.35, 0.7, 0.35);
      sph(g, 0.015, matFace, er * 0.21, 1.37, 0.89, 0.3, 0.5, 0.3);
    }

    /* ================================================================
     *  胡须（细圆柱，三排）
     * ================================================================ */
    for (var ws = -1; ws <= 1; ws += 2) {
      for (var wr = 0; wr < 4; wr++) {
        var angle = ws * (0.15 + wr * 0.12);
        var wMesh = addMesh(g,
          new THREE.CylinderGeometry(0.0025, 0.001, 0.22 + wr * 0.02, 4),
          matWhisker,
          ws * (0.1 + wr * 0.015), 0.84 - wr * 0.025, 1.3 + wr * 0.015,
          0, 0, angle
        );
        wMesh.rotation.x = 0.15;
      }
    }

    /* ================================================================
     *  四肢（肌肉分段 + 关节 + 宽掌 + 爪）
     * ================================================================ */
    var legDefs = [
      { x: -0.3,  z: 0.42,  front: true },
      { x:  0.3,  z: 0.42,  front: true },
      { x: -0.28, z: -0.52, front: false },
      { x:  0.28, z: -0.52, front: false }
    ];
    legDefs.forEach(function (ld) {
      var r = ld.front ? 0.115 : 0.13;
      // 肩/髋肌肉球
      sph(g, r * 1.45, matBody, ld.x, 0.56, ld.z, 0.9, 1.0, 0.85);
      // 上段（粗）
      addMesh(g, new THREE.CylinderGeometry(r, r * 0.85, 0.35, 14),
        matBody, ld.x, 0.38, ld.z);
      // 膝关节
      sph(g, r * 0.8, matBody, ld.x, 0.2, ld.z + (ld.front ? 0.015 : -0.01),
        0.85, 0.7, 0.9);
      // 下段（略细）
      addMesh(g, new THREE.CylinderGeometry(r * 0.8, r * 0.65, 0.28, 12),
        matBody, ld.x, 0.1, ld.z + (ld.front ? 0.02 : -0.015));
      // 脚掌（宽大）
      sph(g, 0.1, matBody, ld.x, 0.04, ld.z + 0.04, 1.05, 0.4, 1.35);
      // 脚趾分隔
      for (var toe = -1; toe <= 1; toe++) {
        sph(g, 0.025, matBelly, ld.x + toe * 0.045, 0.035, ld.z + 0.1,
          0.6, 0.35, 0.7);
      }
      // 爪尖暗示
      for (var cl = -1; cl <= 1; cl += 2) {
        sph(g, 0.012, matClaw, ld.x + cl * 0.06, 0.025, ld.z + 0.12,
          0.5, 0.4, 0.8);
      }
    });

    /* ================================================================
     *  尾巴（CatmullRom曲线管道 + 环纹贴图）
     * ================================================================ */
    var tailPts = [
      new THREE.Vector3(0, 0.72, -0.85),
      new THREE.Vector3(0, 0.78, -1.2),
      new THREE.Vector3(0.04, 0.9, -1.55),
      new THREE.Vector3(0.07, 1.05, -1.9),
      new THREE.Vector3(0.04, 1.15, -2.2),
      new THREE.Vector3(-0.02, 1.2, -2.45),
      new THREE.Vector3(-0.05, 1.15, -2.6)
    ];
    var tailCurve = new THREE.CatmullRomCurve3(tailPts);
    var tailGeo = new THREE.TubeGeometry(tailCurve, 32, 0.055, 10, false);
    var tailMesh = new THREE.Mesh(tailGeo, matTail);
    tailMesh.castShadow = true;
    g.add(tailMesh);
    // 尾尖黑球
    var tipP = tailCurve.getPointAt(0.98);
    sph(g, 0.05, matEarIn, tipP.x, tipP.y, tipP.z, 0.85, 0.85, 1.3);

    /* ================================================================
     *  整体姿态微调
     * ================================================================ */
    g.rotation.x = 0.03;   // 微低头
    g.rotation.y = -0.08;  // 微侧身，增加动感

    return g;
  }
});