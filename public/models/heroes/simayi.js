/**
 * 英雄素材：司马懿
 * 设计语言：玄黑长袍、鹰视狼顾、蓄长须、拂尘、阴鸷深沉，魏权术家的隐忍阴影
 */
window.SG = window.SG || {};
SG.HERO_MODELS = SG.HERO_MODELS || { _list: [], _map: {}, register: function (d) { this._map[d.id] = d; this._list.push(d); } };

SG.HERO_MODELS.register({
  id: 'simayi',
  name: '司马懿·冢虎',
  category: '英雄',
  description: '魏之名将谋主，隐忍如蛰虎，鹰视狼顾，善洞察人心。手持拂尘，蓄长须，阴鸷深沉，终成晋室之基。',
  use: '曹魏/司马氏 · 谋略/隐忍型英雄',

  stats: { iq: 98, force: 55, charm: 70, hp: 900, mp: 420, magicDef: 40, physDef: 25 },

  fn: function (opts) {
    opts = opts || {};

    /* ---------- 辅助工具 ---------- */
    function pivot() { return new THREE.Group(); }
    function createMat(color, metalness, roughness, emissive) {
      return new THREE.MeshStandardMaterial({
        color: color,
        metalness: metalness || 0,
        roughness: roughness || 0.8,
        emissive: emissive || 0x000000,
        side: THREE.DoubleSide
      });
    }
    function addMesh(parent, geo, mat, x, y, z, rx, ry, rz, sx, sy, sz) {
      var mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x || 0, y || 0, z || 0);
      if (rx) mesh.rotation.x = rx;
      if (ry) mesh.rotation.y = ry;
      if (rz) mesh.rotation.z = rz;
      if (sx) mesh.scale.set(sx, sy || sx, sz || sx);
      parent.add(mesh);
      return mesh;
    }

    /* ---------- 材质定义 (PBR) ---------- */
    var skinMat    = createMat(0xd8b890, 0.05, 0.6);          // 中年深沉肤色
    var hairMat    = createMat(0x0a0a0a, 0.0, 0.9);           // 乌黑长须
    var robeBlack  = createMat(0x141414, 0.0, 0.7);           // 玄黑长袍
    var robeDarkGray = createMat(0x2a2a2a, 0.0, 0.7);         // 深灰内衬
    var goldDim    = createMat(0x9a7b2f, 0.7, 0.35);          // 暗金饰（低调）
    var jadeDark   = createMat(0x2f4a3a, 0.3, 0.4, 0x08140c); // 墨玉
    var eyeMat     = createMat(0x100604, 0.0, 0.3);           // 鹰目深邃
    var whiskMat   = createMat(0x111111, 0.0, 0.9);           // 拂尘须
    var furMat     = createMat(0x2a1a10, 0.0, 0.95);          // 玄色毛领

    var g = new THREE.Group();
    var scaleF = 2.2;
    var hipY = 1.0;
    var torsoH = 0.9;
    var legLen = 1.0;

    /* ========== 1. 下肢：沉稳内敛 ========== */
    var legGeo = new THREE.CylinderGeometry(0.11, 0.13, legLen, 8);
    var bootGeo = new THREE.BoxGeometry(0.20, 0.14, 0.32);
    var bootMat = createMat(0x0a0a0a, 0.3, 0.6);

    var legL = pivot(); legL.position.set(-0.17, hipY, 0);
    addMesh(legL, legGeo, robeBlack, 0, -legLen / 2, 0);
    addMesh(legL, bootGeo, bootMat, 0, -legLen - 0.05, 0.01);
    g.add(legL);

    var legR = pivot(); legR.position.set(0.17, hipY, 0);
    addMesh(legR, legGeo, robeBlack, 0, -legLen / 2, 0);
    addMesh(legR, bootGeo, bootMat, 0, -legLen - 0.05, 0.01);
    g.add(legR);

    /* ========== 2. 躯干：玄黑长袍，内敛权臣 ========== */
    var torsoGeo = new THREE.CylinderGeometry(0.26, 0.21, torsoH, 8);
    var torso = addMesh(g, torsoGeo, robeBlack, 0, hipY + torsoH / 2, 0);

    // 深灰对襟领
    addMesh(g, new THREE.BoxGeometry(0.10, 0.16, 0.02), robeDarkGray, 0, hipY + torsoH * 0.75, 0.24);
    // 暗金腰带
    addMesh(g, new THREE.TorusGeometry(0.23, 0.025, 8, 16), goldDim, 0, hipY + 0.12, 0, Math.PI / 2);
    addMesh(g, new THREE.BoxGeometry(0.05, 0.05, 0.02), jadeDark, 0, hipY + 0.12, 0.23); // 墨玉带扣

    // 玄色宽袖披垂（平面示意）
    addMesh(g, new THREE.PlaneGeometry(0.5, 0.5), robeBlack, -0.30, hipY + torsoH * 0.4, -0.1, 0, 0, 0.35);
    addMesh(g, new THREE.PlaneGeometry(0.5, 0.5), robeBlack, 0.30, hipY + torsoH * 0.4, -0.1, 0, 0, -0.35);

    // 玄色毛领（冬日权臣）
    addMesh(g, new THREE.TorusGeometry(0.22, 0.045, 8, 16), furMat, 0, hipY + torsoH - 0.02, 0.02, Math.PI / 2);

    /* ========== 3. 头部：鹰视狼顾+长须 ========== */
    var headGrp = pivot();
    headGrp.position.set(0, hipY + torsoH + 0.20, 0);

    // 脸型瘦削、长脸（阴鸷）
    addMesh(headGrp, new THREE.SphereGeometry(0.19, 12, 10), skinMat, 0, 0, 0, 0, 0, 0, 0.9, 1.12, 0.95);
    addMesh(headGrp, new THREE.ConeGeometry(0.12, 0.14, 8), skinMat, 0, -0.13, 0.04, 0, 0, 0, 1, 1, 0.9);

    // ★ 鹰视狼顾：细长上挑、间距近的锐利鹰眼
    addMesh(headGrp, new THREE.BoxGeometry(0.07, 0.016, 0.02), hairMat, -0.07, 0.07, 0.155, 0, 0, 0.25);
    addMesh(headGrp, new THREE.BoxGeometry(0.07, 0.016, 0.02), hairMat, 0.07, 0.07, 0.155, 0, 0, -0.25);
    addMesh(headGrp, new THREE.SphereGeometry(0.024, 6, 6), eyeMat, -0.07, 0.03, 0.165);
    addMesh(headGrp, new THREE.SphereGeometry(0.024, 6, 6), eyeMat, 0.07, 0.03, 0.165);
    // 眼下阴翳（多疑）
    addMesh(headGrp, new THREE.BoxGeometry(0.045, 0.008, 0.015), createMat(0xb8a080), -0.07, 0.008, 0.16);
    addMesh(headGrp, new THREE.BoxGeometry(0.045, 0.008, 0.015), createMat(0xb8a080), 0.07, 0.008, 0.16);

    addMesh(headGrp, new THREE.BoxGeometry(0.03, 0.01, 0.015), createMat(0x9a6f5f), 0, -0.055, 0.17); // 薄抿唇

    // ★ 蓄长须（标志性，须及胸）
    addMesh(headGrp, new THREE.ConeGeometry(0.05, 0.16, 6), hairMat, 0, -0.20, 0.08, 0.12);
    addMesh(headGrp, new THREE.BoxGeometry(0.09, 0.02, 0.02), hairMat, 0, -0.10, 0.14);       // 上唇须
    addMesh(headGrp, new THREE.BoxGeometry(0.05, 0.34, 0.02), hairMat, 0, -0.30, 0.06);      // 长垂须
    addMesh(headGrp, new THREE.BoxGeometry(0.05, 0.30, 0.02), hairMat, 0, -0.30, -0.02, 0, 0, 0.1); // 须侧摆

    // 玄黑进贤冠（低调，暗金梁）
    addMesh(headGrp, new THREE.CylinderGeometry(0.17, 0.19, 0.14, 10), robeBlack, 0, 0.17, -0.02);
    addMesh(headGrp, new THREE.BoxGeometry(0.04, 0.18, 0.16), goldDim, 0, 0.24, -0.02);
    addMesh(headGrp, new THREE.CylinderGeometry(0.008, 0.008, 0.22, 4), jadeDark, 0, 0.22, 0, 0, 0, Math.PI / 2);

    g.add(headGrp);

    /* ========== 4. 手臂 ========== */
    var armGeo = new THREE.CylinderGeometry(0.07, 0.085, 0.65, 8);
    var shoulderY = hipY + torsoH - 0.06;

    var armL = pivot(); armL.position.set(-0.30, shoulderY, 0);
    addMesh(armL, new THREE.SphereGeometry(0.10, 8, 8), robeBlack, 0, 0, 0, 0, 0, 0, 1, 0.75, 0.9);
    addMesh(armL, armGeo, robeBlack, 0, -0.36, 0);
    addMesh(armL, new THREE.SphereGeometry(0.038, 6, 6), skinMat, 0, -0.72, 0);
    g.add(armL);

    var armR = pivot(); armR.position.set(0.30, shoulderY, 0);
    addMesh(armR, new THREE.SphereGeometry(0.10, 8, 8), robeBlack, 0, 0, 0, 0, 0, 0, 1, 0.75, 0.9);
    addMesh(armR, armGeo, robeBlack, 0, -0.36, 0);
    addMesh(armR, new THREE.SphereGeometry(0.038, 6, 6), skinMat, 0, -0.72, 0);
    g.add(armR);

    /* ========== 5. 拂尘 (右手持，谋士标志) ========== */
    var whisk = pivot();
    // 竹柄
    addMesh(whisk, new THREE.CylinderGeometry(0.012, 0.014, 0.5, 6), jadeDark, 0, -0.25, 0);
    // 拂尘首（青玉）
    addMesh(whisk, new THREE.SphereGeometry(0.02, 6, 6), jadeDark, 0, 0.0, 0);
    // 拂尘须（向两侧披散的白色细须束）
    var whiskGeo = new THREE.ConeGeometry(0.03, 0.3, 6);
    addMesh(whisk, whiskGeo, whiskMat, -0.05, 0.16, 0, Math.PI / 2, 0, 0);
    addMesh(whisk, whiskGeo, whiskMat, 0.05, 0.16, 0, Math.PI / 2, 0, 0);
    addMesh(whisk, whiskGeo, whiskMat, 0, 0.18, -0.04, Math.PI / 2, 0, 0);
    // 拂尘柄顶小穗
    addMesh(whisk, new THREE.ConeGeometry(0.012, 0.12, 5), whiskMat, 0, -0.51, 0, 0, 0, 0);

    // 持拂尘姿态：右手抬起，拂尘斜向上
    whisk.rotation.z = -0.5;
    whisk.position.set(0, -0.72, 0.12);
    armR.add(whisk);
    armR.rotation.z = -0.35;

    // 左手负于身后（隐忍蓄势）
    armL.rotation.x = -0.3;
    armL.rotation.z = 0.15;

    /* ========== 6. 披风 & 气场 ========== */
    var capeOuter = addMesh(g, new THREE.PlaneGeometry(0.82, 1.18), robeBlack, 0, hipY + torsoH * 0.65, -0.23, 0.22);
    var capeInner = addMesh(g, new THREE.PlaneGeometry(0.74, 1.12), robeDarkGray, 0, hipY + torsoH * 0.65, -0.22, 0.22);
    g.userData.cape = capeOuter;
    g.userData.capeInner = capeInner;

    // 脚下气场：暗黑+墨绿（蛰伏毒影）
    var auraBlack = new THREE.MeshBasicMaterial({ color: 0x0a0a0a, transparent: true, opacity: 0.5, side: THREE.DoubleSide });
    var auraGreen = new THREE.MeshBasicMaterial({ color: 0x1a3a2a, transparent: true, opacity: 0.35, side: THREE.DoubleSide });
    addMesh(g, new THREE.RingGeometry(0.50, 0.62, 32), auraBlack, 0, 0.02, 0, -Math.PI / 2);
    addMesh(g, new THREE.RingGeometry(0.68, 0.74, 32), auraGreen, 0, 0.02, 0, -Math.PI / 2);

    /* ========== 数据绑定 ========== */
    g.userData.anim = { legL, legR, armL, armR, body: torso, head: headGrp };
    g.userData.scaleF = scaleF;
    g.userData.isHero = true;

    return g;
  }
});