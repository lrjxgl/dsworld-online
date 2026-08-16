window.SG = window.SG || {};

var addMesh = SG.MODELS.addMesh;

function buildCanyon() {
  const g = new THREE.Group();

  // 真实岩石材质：粗糙、多色、带风化感
  const rockColors = [0x7a5c3e, 0x6b4f35, 0x8c6a48, 0x5e422a, 0x9a7a58];
  const mossColors = [0x3d5a2e, 0x4a6a3a, 0x2f4a22];
  const crackColor = 0x3a2a1a;

  function getRockMat() {
    return new THREE.MeshStandardMaterial({
      color: rockColors[Math.floor(Math.random() * rockColors.length)],
      roughness: 0.92,
      metalness: 0.05,
      flatShading: true
    });
  }

  function getMossMat() {
    return new THREE.MeshStandardMaterial({
      color: mossColors[Math.floor(Math.random() * mossColors.length)],
      roughness: 0.95,
      metalness: 0.0,
      flatShading: true
    });
  }

  const crackMat = new THREE.MeshStandardMaterial({
    color: crackColor,
    roughness: 1.0,
    metalness: 0.0,
    flatShading: true
  });

  // 峡谷参数
  const totalLength = 40;
  const segDepth = 2.5;
  const numSegs = Math.ceil(totalLength / segDepth);
  const baseWidth = 7;
  const maxWallHeight = 18;
  const minWallHeight = 6;

  // 生成自然起伏的崖壁轮廓
  function generateProfile(side) {
    const points = [];
    for (let i = 0; i <= numSegs; i++) {
      const t = i / numSegs;
      const z = (t - 0.5) * totalLength;
      // 宽度随z变化：中间窄两端略宽，加噪声
      const widthNoise = Math.sin(t * Math.PI * 3.7) * 1.2 + Math.cos(t * Math.PI * 7.3) * 0.6;
      const heightNoise = Math.sin(t * Math.PI * 2.1 + side) * 3 + Math.cos(t * Math.PI * 5.4) * 2;
      const w = baseWidth + widthNoise + (Math.random() - 0.5) * 1.5;
      const h = (minWallHeight + maxWallHeight) / 2 + heightNoise + (Math.random() - 0.5) * 2;
      points.push({ z, w: Math.max(4, w), h: Math.max(minWallHeight, Math.min(maxWallHeight, h)) });
    }
    return points;
  }

  const leftProfile = generateProfile(-1);
  const rightProfile = generateProfile(1);

  // 构建每段崖壁（用变形Box模拟侵蚀岩层）
  function buildWallSide(profile, side) {
    for (let i = 0; i < profile.length - 1; i++) {
      const p0 = profile[i];
      const p1 = profile[i + 1];
      const avgH = (p0.h + p1.h) / 2;
      const avgW = (p0.w + p1.w) / 2;
      const zMid = (p0.z + p1.z) / 2;
      const depth = segDepth + (Math.random() - 0.5) * 0.4;

      // 主岩体
      const geo = new THREE.BoxGeometry(avgW, avgH, depth, 2, 3, 1);
      // 顶点扰动模拟风化侵蚀
      const pos = geo.attributes.position;
      for (let v = 0; v < pos.count; v++) {
        const x = pos.getX(v);
        const y = pos.getY(v);
        const z = pos.getZ(v);
        // 越靠近顶部和外侧，扰动越大
        const edgeFactor = (Math.abs(x) / (avgW / 2)) * (y / avgH + 0.5);
        const noise = (Math.random() - 0.5) * 0.8 * (0.3 + edgeFactor);
        pos.setX(v, x + noise);
        pos.setY(v, y + (Math.random() - 0.5) * 0.3);
        pos.setZ(v, z + (Math.random() - 0.5) * 0.25);
      }
      geo.computeVertexNormals();

      const wall = addMesh(g, geo, getRockMat(), side * (avgW / 2 + 1.5), avgH / 2, zMid);
      wall.rotation.y = (Math.random() - 0.5) * 0.15;
      wall.rotation.z = side * (Math.random() * 0.06);

      // 岩层裂缝（薄片嵌入）
      if (Math.random() > 0.4) {
        const crackGeo = new THREE.BoxGeometry(avgW * 0.9, 0.08, depth * 0.85);
        const crackY = avgH * (0.2 + Math.random() * 0.5);
        addMesh(g, crackGeo, crackMat, side * (avgW / 2 + 1.5), crackY, zMid);
      }

      // 苔藓斑块（仅在较高且朝内侧的面）
      if (avgH > 9 && Math.random() > 0.35) {
        const mossW = avgW * (0.3 + Math.random() * 0.4);
        const mossH = 0.15 + Math.random() * 0.25;
        const mossD = depth * (0.4 + Math.random() * 0.4);
        const mossX = side * (avgW / 2 + 1.5 - mossW / 2 * 0.3);
        const mossY = avgH * (0.6 + Math.random() * 0.35);
        addMesh(g, new THREE.BoxGeometry(mossW, mossH, mossD), getMossMat(), mossX, mossY, zMid + (Math.random() - 0.5) * 0.5);
      }

      // 崖底碎石堆
      const rubbleCount = 1 + Math.floor(Math.random() * 3);
      for (let r = 0; r < rubbleCount; r++) {
        const size = 0.3 + Math.random() * 0.7;
        const rubbleGeo = new THREE.DodecahedronGeometry(size, 0);
        // 扁平化碎石
        rubbleGeo.scale(1, 0.5 + Math.random() * 0.4, 1);
        const rx = side * (2 + Math.random() * 3);
        const rz = zMid + (Math.random() - 0.5) * depth;
        addMesh(g, rubbleGeo, getRockMat(), rx, size * 0.25, rz);
      }
    }
  }

  buildWallSide(leftProfile, -1);
  buildWallSide(rightProfile, 1);

  // 谷底地面（不平整）
  const groundGeo = new THREE.PlaneGeometry(12, totalLength, 8, 16);
  const gPos = groundGeo.attributes.position;
  for (let v = 0; v < gPos.count; v++) {
    const x = gPos.getX(v);
    const y = gPos.getY(v);
    // 中间低两侧高，加随机凹凸
    const bowl = (x * x) * 0.02;
    const bump = (Math.random() - 0.5) * 0.3;
    gPos.setZ(v, bowl + bump);
  }
  groundGeo.computeVertexNormals();
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x5a4a38,
    roughness: 0.98,
    metalness: 0.02,
    flatShading: true
  });
  const ground = addMesh(g, groundGeo, groundMat, 0, 0.01, 0);
  ground.rotation.x = -Math.PI / 2;

  // 零星大石块
  for (let b = 0; b < 4; b++) {
    const bSize = 0.8 + Math.random() * 1.2;
    const bGeo = new THREE.DodecahedronGeometry(bSize, 1);
    const bPosAttr = bGeo.attributes.position;
    for (let v = 0; v < bPosAttr.count; v++) {
      bPosAttr.setX(v, bPosAttr.getX(v) + (Math.random() - 0.5) * 0.3);
      bPosAttr.setY(v, bPosAttr.getY(v) * (0.6 + Math.random() * 0.3));
      bPosAttr.setZ(v, bPosAttr.getZ(v) + (Math.random() - 0.5) * 0.3);
    }
    bGeo.computeVertexNormals();
    const bx = (Math.random() - 0.5) * 6;
    const bz = (Math.random() - 0.5) * totalLength * 0.8;
    addMesh(g, bGeo, getRockMat(), bx, bSize * 0.3, bz);
  }

  return g;
}

SG.MODELS.buildCanyon = buildCanyon;

SG.LANDFORM_MODELS.register({
  id: 'canyon',
  name: '峡谷',
  category: '地形地貌',
  description: '深谷沟壑，用于焦土与冰雪关',
  use: '2关×15 · 6关×12',
  flat: false,
  fn: function(opts) {
    return buildCanyon();
  }
});