/**
 * 动物素材：狼（写实增强版）
 * 形象：灰狼——程序化毛皮纹理、解剖级流线体型、尖吻立耳、蓬松垂尾
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'wolf',
  name: '狼',
  category: '动物',
  description: '写实灰狼：程序化灰棕毛皮、流线型躯干、五层眼部、自然垂尾。',
  use: '森林/荒野 · 野生动物 · 狼群',
  flat: false,
  stats: { hp: 120, atk: 14, def: 3, atkRange: 1.6, atkArea: 1, atkCd: 1.0, moveSpeed: 4.5 },
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(1.5); // 体型缩放：狼为中型猛兽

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
     *  ★ Canvas 程序化狼毛皮纹理
     * ================================================================ */
    function makeCanvas(w, h) {
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      return { c: c, x: c.getContext('2d') };
    }

    // 身体纹理（灰棕底色 + 背深腹浅 + 毛发噪点）
    function bodyTexture() {
      var o = makeCanvas(512, 512);
      var ctx = o.x, W = 512, H = 512;

      // 底色渐变（背深灰棕 → 腹浅灰白）
      var grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#5a5e64');
      grad.addColorStop(0.25, '#787c82');
      grad.addColorStop(0.5, '#8a8e94');
      grad.addColorStop(0.75, '#a8acb2');
      grad.addColorStop(1, '#c8ccd2');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // 背部深色杂毛
      for (var i = 0; i < 8000; i++) {
        var mx = Math.random() * W;
        var my = Math.random() * H * 0.5;
        ctx.strokeStyle = 'rgba(50,48,44,' + (Math.random() * 0.12) + ')';
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(mx + (Math.random() - 0.5) * 2, my + Math.random() * 5);
        ctx.stroke();
      }

      // 全身毛发笔触
      for (var j = 0; j < 14000; j++) {
        var fx = Math.random() * W;
        var fy = Math.random() * H;
        var fa = Math.random() * 0.09;
        ctx.strokeStyle = Math.random() > 0.5
          ? 'rgba(160,164,170,' + fa + ')'
          : 'rgba(100,104,110,' + fa + ')';
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.lineTo(fx + (Math.random() - 0.5) * 2, fy + Math.random() * 4);
        ctx.stroke();
      }

      // 腹部浅色过渡
      var bellyGrad = ctx.createLinearGradient(0, H * 0.6, 0, H);
      bellyGrad.addColorStop(0, 'rgba(210,214,220,0)');
      bellyGrad.addColorStop(0.5, 'rgba(210,214,220,0.35)');
      bellyGrad.addColorStop(1, 'rgba(220,224,230,0.6)');
      ctx.fillStyle = bellyGrad;
      ctx.fillRect(0, H * 0.6, W, H * 0.4);

      var tex = new THREE.CanvasTexture(o.c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      return tex;
    }

    // 面部纹理（灰棕 + 吻部浅区 + 眼周深色）
    function faceTexture() {
      var o = makeCanvas(512, 512);
      var ctx = o.x, W = 512, H = 512;

      ctx.fillStyle = '#808488';
      ctx.fillRect(0, 0, W, H);

      // 吻部/下巴浅色
      ctx.fillStyle = 'rgba(200,204,210,0.7)';
      ctx.beginPath();
      ctx.ellipse(W * 0.5, H * 0.7, 70, 55, 0, 0, Math.PI * 2);
      ctx.fill();

      // 面颊浅色
      ctx.fillStyle = 'rgba(190,194,200,0.4)';
      ctx.beginPath();
      ctx.ellipse(W * 0.28, H * 0.55, 45, 38, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(W * 0.72, H * 0.55, 45, 38, -0.15, 0, Math.PI * 2);
      ctx.fill();

      // 眼周至额深色面具纹
      ctx.fillStyle = 'rgba(55,52,48,0.35)';
      ctx.beginPath();
      ctx.ellipse(W * 0.35, H * 0.38, 40, 28, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(W * 0.65, H * 0.38, 40, 28, -0.3, 0, Math.PI * 2);
      ctx.fill();

      // 额头中央深色纵纹
      ctx.fillStyle = 'rgba(50,48,44,0.25)';
      ctx.beginPath();
      ctx.ellipse(W * 0.5, H * 0.28, 18, 50, 0, 0, Math.PI * 2);
      ctx.fill();

      // 毛发噪点
      for (var i = 0; i < 7000; i++) {
        var px = Math.random() * W, py = Math.random() * H;
        ctx.strokeStyle = 'rgba(130,134,140,' + (Math.random() * 0.08) + ')';
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + (Math.random() - 0.5) * 2, py + Math.random() * 3);
        ctx.stroke();
      }

      return new THREE.CanvasTexture(o.c);
    }

    // 尾巴纹理（灰底+尖端浅白）
    function tailTexture() {
      var o = makeCanvas(256, 64);
      var ctx = o.x;
      var grad = ctx.createLinearGradient(0, 0, 256, 0);
      grad.addColorStop(0, '#6a6e74');
      grad.addColorStop(0.6, '#7a7e84');
      grad.addColorStop(0.85, '#b0b4ba');
      grad.addColorStop(1, '#d0d4da');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 64);
      for (var i = 0; i < 3000; i++) {
        ctx.strokeStyle = 'rgba(140,144,150,' + (Math.random() * 0.1) + ')';
        ctx.lineWidth = 0.5;
        var tx = Math.random() * 256, ty = Math.random() * 64;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx + (Math.random() - 0.5) * 2, ty + Math.random() * 3);
        ctx.stroke();
      }
      var tex = new THREE.CanvasTexture(o.c);
      tex.wrapS = THREE.ClampToEdgeWrapping;
      return tex;
    }

    /* ================================================================
     *  材质
     * ================================================================ */
    var texBody = bodyTexture();
    var texFace = faceTexture();
    var texTail = tailTexture();

    var matBody = new THREE.MeshStandardMaterial({
      map: texBody, roughness: 0.92, metalness: 0,
      bumpMap: texBody, bumpScale: 0.012
    });
    var matFace = new THREE.MeshStandardMaterial({
      map: texFace, roughness: 0.88, metalness: 0,
      bumpMap: texFace, bumpScale: 0.008
    });
    var matBelly = new THREE.MeshStandardMaterial({
      color: 0xc0c4ca, roughness: 0.94, metalness: 0
    });
    var matDark = new THREE.MeshStandardMaterial({
      color: 0x2e3033, roughness: 0.85, metalness: 0
    });
    var matNose = new THREE.MeshStandardMaterial({
      color: 0x1a1a1a, roughness: 0.45, metalness: 0.05
    });
    var matEyeWhite = new THREE.MeshStandardMaterial({
      color: 0xf0ece0, roughness: 0.3
    });
    var matIris = new THREE.MeshStandardMaterial({
      color: 0xc89020, emissive: 0x332200, roughness: 0.2, metalness: 0.1
    });
    var matPupil = new THREE.MeshBasicMaterial({ color: 0x050505 });
    var matHighlight = new THREE.MeshBasicMaterial({ color: 0xffffff });
    var matEarIn = new THREE.MeshStandardMaterial({
      color: 0x9a8878, roughness: 0.9
    });
    var matWhisker = new THREE.MeshBasicMaterial({ color: 0xe0dcd4 });
    var matPad = new THREE.MeshStandardMaterial({
      color: 0x3a3632, roughness: 0.7
    });
    var matClaw = new THREE.MeshStandardMaterial({
      color: 0xd0ccc4, roughness: 0.4
    });
    var matTail = new THREE.MeshStandardMaterial({
      map: texTail, roughness: 0.92, metalness: 0
    });
    var matTooth = new THREE.MeshStandardMaterial({
      color: 0xf0ece8, roughness: 0.35
    });

    /* ================================================================
     *  躯干（狼特征：流线型、胸深腰细、肩高臀低）
     * ================================================================ */
    // 胸腔（深而窄，狼不像狮那样宽）
    sph(g, 0.46, matBody, 0, 0.62, 0.35, 0.88, 0.78, 1.05);
    // 背部
    sph(g, 0.42, matBody, 0, 0.70, 0.08, 0.85, 0.62, 1.15);
    // 腰部（明显收窄，狼的标志性线条）
    sph(g, 0.32, matBody, 0, 0.58, -0.18, 0.72, 0.55, 0.9);
    // 臀部
    sph(g, 0.38, matBody, 0, 0.56, -0.48, 0.9, 0.72, 0.92);
    // 肩胛
    sph(g, 0.18, matBody, 0, 0.78, 0.28, 1.1, 0.5, 0.8);

    // 白色/浅灰腹底
    sph(g, 0.36, matBelly, 0, 0.42, 0.08, 0.68, 0.4, 1.15);
    sph(g, 0.26, matBelly, 0, 0.48, 0.42, 0.6, 0.42, 0.75);
    // 喉部浅色
    sph(g, 0.2, matBelly, 0, 0.55, 0.60, 0.55, 0.48, 0.55);

    /* ================================================================
     *  头部（楔形长吻、窄颅、立耳）
     * ================================================================ */
    // 颅骨（比犬更窄更长）
    sph(g, 0.28, matFace, 0, 0.88, 0.78, 0.92, 0.88, 1.0);
    // 额顶
    sph(g, 0.22, matFace, 0, 0.98, 0.72, 0.85, 0.6, 0.88);
    // 颧弓（窄）
    sph(g, 0.16, matFace, -0.18, 0.86, 0.82, 0.55, 0.5, 0.65);
    sph(g, 0.16, matFace, 0.18, 0.86, 0.82, 0.55, 0.5, 0.65);
    // 吻部（长而尖，狼的核心特征）
    sph(g, 0.14, matFace, 0, 0.82, 1.08, 0.72, 0.62, 1.3);
    sph(g, 0.11, matFace, 0, 0.80, 1.22, 0.6, 0.52, 1.1);
    // 下颚
    sph(g, 0.1, matBelly, 0, 0.76, 1.05, 0.6, 0.4, 0.9);
    // 鼻梁
    sph(g, 0.06, matFace, 0, 0.88, 1.05, 0.4, 0.45, 0.7);
    // 鼻头（黑色、小而圆）
    sph(g, 0.048, matNose, 0, 0.82, 1.34, 1.0, 0.75, 0.8);
    // 鼻孔
    sph(g, 0.014, matPupil, -0.018, 0.818, 1.36, 1, 0.6, 0.5);
    sph(g, 0.014, matPupil, 0.018, 0.818, 1.36, 1, 0.6, 0.5);
    // 嘴线
    sph(g, 0.018, matDark, 0, 0.78, 1.28, 1.2, 0.25, 0.35);

    // 犬齿暗示（微露）
    for (var ct = -1; ct <= 1; ct += 2) {
      var canine = addMesh(g,
        new THREE.ConeGeometry(0.012, 0.04, 5), matTooth,
        ct * 0.04, 0.76, 1.22, Math.PI, 0, 0);
      canine.rotation.x = Math.PI + 0.15;
    }

    /* ================================================================
     *  眼睛（五层结构，琥珀色，略斜挑）
     * ================================================================ */
    for (var e = -1; e <= 1; e += 2) {
      var ex = e * 0.13;
      // 眼窝阴影
      sph(g, 0.052, matDark, ex, 0.92, 0.92, 0.82, 0.62, 0.42);
      // 巩膜
      var eyeball = addMesh(g,
        new THREE.SphereGeometry(0.04, 16, 12), matEyeWhite, ex, 0.92, 0.94);
      eyeball.scale.set(1.05, 0.82, 0.42);
      // 虹膜（琥珀黄）
      var iris = addMesh(g,
        new THREE.SphereGeometry(0.03, 14, 10), matIris, ex, 0.92, 0.96);
      iris.scale.set(0.88, 0.88, 0.38);
      // 瞳孔
      var pupil = addMesh(g,
        new THREE.SphereGeometry(0.015, 8, 6), matPupil, ex, 0.92, 0.97);
      pupil.scale.set(0.85, 0.85, 0.32);
      // 双高光
      addMesh(g, new THREE.SphereGeometry(0.006, 6, 4), matHighlight,
        ex - 0.01, 0.935, 0.978);
      addMesh(g, new THREE.SphereGeometry(0.003, 4, 4), matHighlight,
        ex + 0.007, 0.91, 0.978);
      // 上眼睑
      sph(g, 0.035, matDark, ex, 0.952, 0.93, 0.85, 0.25, 0.38);
      // 眼下浅色
      sph(g, 0.025, matBelly, ex + e * 0.01, 0.88, 0.94, 0.2, 0.45, 0.28);
    }

    /* ================================================================
     *  耳朵（直立三角尖耳，狼的标志）
     * ================================================================ */
    for (var er = -1; er <= 1; er += 2) {
      // 耳壳外层
      var earOuter = addMesh(g,
        new THREE.ConeGeometry(0.065, 0.24, 8), matFace,
        er * 0.14, 1.10, 0.72, 0.2, 0, er * 0.15);
      // 耳内粉色
      addMesh(g,
        new THREE.ConeGeometry(0.038, 0.18, 6), matEarIn,
        er * 0.14, 1.10, 0.73, 0.2, 0, er * 0.15);
      // 耳尖深色
      addMesh(g,
        new THREE.ConeGeometry(0.025, 0.08, 5), matDark,
        er * 0.14, 1.18, 0.71, 0.2, 0, er * 0.15);
      // 耳根毛簇
      sph(g, 0.04, matBody, er * 0.13, 1.0, 0.72, 0.7, 0.6, 0.5);
    }

    /* ================================================================
     *  胡须
     * ================================================================ */
    for (var ws = -1; ws <= 1; ws += 2) {
      for (var wr = 0; wr < 3; wr++) {
        var wAngle = ws * (0.2 + wr * 0.15);
        var wMesh = addMesh(g,
          new THREE.CylinderGeometry(0.002, 0.0008, 0.18 + wr * 0.02, 4),
          matWhisker,
          ws * (0.06 + wr * 0.012), 0.80 - wr * 0.02, 1.24 + wr * 0.012,
          0, 0, wAngle
        );
        wMesh.rotation.x = 0.2;
      }
    }

    /* ================================================================
     *  四肢（细长有力，关节分明，狼腿比犬更长）
     * ================================================================ */
    var legDefs = [
      { x: -0.24, z: 0.32, front: true },
      { x:  0.24, z: 0.32, front: true },
      { x: -0.22, z: -0.48, front: false },
      { x:  0.22, z: -0.48, front: false }
    ];
    legDefs.forEach(function (ld) {
      var r = ld.front ? 0.075 : 0.085;
      // 肩/髋肌肉球
      sph(g, r * 1.5, matBody, ld.x, 0.52, ld.z, 0.88, 0.95, 0.85);
      // 上段
      addMesh(g, new THREE.CylinderGeometry(r, r * 0.78, 0.32, 12),
        matBody, ld.x, 0.36, ld.z);
      // 关节
      sph(g, r * 0.75, matBody, ld.x, 0.20, ld.z + (ld.front ? 0.012 : -0.008),
        0.82, 0.68, 0.88);
      // 下段（狼的小腿特别长）
      addMesh(g, new THREE.CylinderGeometry(r * 0.72, r * 0.55, 0.26, 10),
        matBody, ld.x, 0.08, ld.z + (ld.front ? 0.015 : -0.012));
      // 脚掌（紧凑椭圆）
      sph(g, 0.065, matBody, ld.x, 0.03, ld.z + 0.03, 0.85, 0.4, 1.25);
      // 脚趾
      for (var toe = -1; toe <= 1; toe++) {
        sph(g, 0.018, matBelly, ld.x + toe * 0.032, 0.025, ld.z + 0.07,
          0.55, 0.35, 0.65);
      }
      // 爪尖
      for (var cl = -1; cl <= 1; cl += 2) {
        sph(g, 0.009, matClaw, ld.x + cl * 0.042, 0.02, ld.z + 0.085,
          0.45, 0.35, 0.7);
      }
      // 脚垫
      sph(g, 0.028, matPad, ld.x, 0.012, ld.z + 0.03, 0.7, 0.3, 0.8);
    });

    /* ================================================================
     *  尾巴（蓬松下垂，CatmullRom曲线，尾尖浅白）
     * ================================================================ */
    var tailPts = [
      new THREE.Vector3(0, 0.56, -0.72),
      new THREE.Vector3(0, 0.50, -0.95),
      new THREE.Vector3(0, 0.42, -1.18),
      new THREE.Vector3(0.02, 0.36, -1.38),
      new THREE.Vector3(0.03, 0.34, -1.52),
      new THREE.Vector3(0.02, 0.36, -1.62)
    ];
    var tailCurve = new THREE.CatmullRomCurve3(tailPts);
    // 尾部从粗到细
    var tailFrames = [];
    for (var tf = 0; tf <= 24; tf++) {
      var tRatio = tf / 24;
      var tPt = tailCurve.getPointAt(tRatio);
      var tTan = tailCurve.getTangentAt(tRatio);
      var radius = 0.10 * (1 - tRatio * 0.6); // 根粗尖细
      tailFrames.push({ point: tPt, tangent: tTan, radius: radius });
    }
    // 用多段圆柱近似变径管
    for (var ts = 0; ts < tailFrames.length - 1; ts++) {
      var f0 = tailFrames[ts];
      var f1 = tailFrames[ts + 1];
      var segLen = f0.point.distanceTo(f1.point);
      var midPt = f0.point.clone().lerp(f1.point, 0.5);
      var avgR = (f0.radius + f1.radius) / 2;
      var seg = addMesh(g,
        new THREE.CylinderGeometry(f0.radius, f1.radius, segLen, 10),
        matTail, midPt.x, midPt.y, midPt.z);
      seg.lookAt(f1.point);
      seg.rotateX(Math.PI / 2);
    }
    // 尾尖浅白毛簇
    var tipP = tailCurve.getPointAt(0.98);
    sph(g, 0.055, matBelly, tipP.x, tipP.y, tipP.z, 0.8, 0.8, 1.1);
    sph(g, 0.035, matBelly, tipP.x, tipP.y + 0.02, tipP.z - 0.03, 0.7, 0.7, 0.9);

    /* ================================================================
     *  整体姿态
     * ================================================================ */
    g.rotation.x = 0.02;   // 微低头（狼的自然警觉姿态）
    g.rotation.y = -0.05;  // 微侧身

    return g;
  }
});