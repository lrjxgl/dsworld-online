window.SG = window.SG || {};
window.SG.MODELS = window.SG.MODELS || {};

SG.MODELS.buildRedMaple = function(opts = {}) {
    const group = new THREE.Group();

    // ---------- 参数（大枫树：粗干、矮冠、浓密圆冠） ----------
    const config = {
        trunkHeight: opts.height || 5.0,       // 枫树主干较长
        trunkRadius: opts.radius || 0.42,      // 粗壮主干
        branchLevels: opts.detail || 4,
        leafDensity: opts.leafDensity || 30,
        trunkTaper: 0.62
    };

    // ---------- 材质 ----------
    const barkMat = new THREE.MeshStandardMaterial({
        color: 0x4a3020, roughness: 0.92, metalness: 0.0
    });

    // 枫叶 Shape：五裂掌状轮廓（加大，匹配大枫树叶片）
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.lineTo(0.09, 0.18);
    leafShape.lineTo(0.22, 0.15);
    leafShape.lineTo(0.15, 0.30);
    leafShape.lineTo(0.21, 0.45);
    leafShape.lineTo(0, 0.36);
    leafShape.lineTo(-0.21, 0.45);
    leafShape.lineTo(-0.15, 0.30);
    leafShape.lineTo(-0.22, 0.15);
    leafShape.lineTo(-0.09, 0.18);
    leafShape.closePath();
    const leafGeo = new THREE.ShapeGeometry(leafShape);

    const leafMat = new THREE.MeshStandardMaterial({
        color: 0xffffff, side: THREE.DoubleSide, roughness: 0.45, metalness: 0.0
    });

    const maxLeaves = Math.pow(3, config.branchLevels) * config.leafDensity * 2;
    const leafMesh = new THREE.InstancedMesh(leafGeo, leafMat, maxLeaves);
    let leafIdx = 0;
    const dummy = new THREE.Object3D();
    const _color = new THREE.Color();

    // ---------- 递归生成（粗壮主干 + 宽阔平展树冠） ----------
    const branchSegs = [];
    const crownPts = [];
    const _v3a = new THREE.Vector3();
    const _v3b = new THREE.Vector3();
    const _quat = new THREE.Quaternion();
    const _up = new THREE.Vector3(0, 1, 0);

    function buildMergedCylinders(cylTemplate, segList) {
        const tPos = cylTemplate.attributes.position;
        const tNorm = cylTemplate.attributes.normal;
        const tIdx = cylTemplate.index;
        const positions = [], normals = [], indices = [];
        let vertOffset = 0;
        segList.forEach(b => {
            const dir = _v3a.subVectors(b.end, b.start);
            const len = dir.length() || 0.001;
            dir.normalize();
            const q = _quat.setFromUnitVectors(_up, dir);
            const mid = _v3b.addVectors(b.start, b.end).multiplyScalar(0.5);
            for (let i = 0; i < tPos.count; i++) {
                const x = tPos.getX(i), y = tPos.getY(i), z = tPos.getZ(i);
                const t = y + 0.5;
                const r = b.r0 + (b.r1 - b.r0) * t;
                _v3a.set(x * r, y * len, z * r).applyQuaternion(q).add(mid);
                positions.push(_v3a.x, _v3a.y, _v3a.z);
                _v3a.set(tNorm.getX(i), tNorm.getY(i), tNorm.getZ(i)).applyQuaternion(q);
                normals.push(_v3a.x, _v3a.y, _v3a.z);
            }
            for (let j = 0; j < tIdx.count; j++) indices.push(tIdx.getX(j) + vertOffset);
            vertOffset += tPos.count;
        });
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
        geo.setIndex(indices);
        return geo;
    }

    function growBranch(origin, dir, length, radius, depth, maxDepth) {
        const segLen = length * (0.82 + Math.random() * 0.3);
        const endRadius = radius * (depth < maxDepth - 1 ? 0.58 : 0.28);
        const endPos = _v3a.copy(origin).add(_v3b.copy(dir).normalize().multiplyScalar(segLen)).clone();
        branchSegs.push({ start: origin.clone(), end: endPos.clone(), r0: radius, r1: endRadius });

        if (depth >= maxDepth) { crownPts.push(endPos.clone()); return; }

        const forks = depth === 0 ? 3 : (3 + Math.floor(Math.random() * 2));
        const quat = _quat.setFromUnitVectors(_up, dir.clone().normalize());
        for (let f = 0; f < forks; f++) {
            // 大枫树分枝趋平宽展
            const spread = (Math.PI / 3) + Math.random() * (Math.PI / 4);
            const twist = (f / forks) * Math.PI * 2 + (Math.random() - 0.5) * 0.8;
            const perp = _v3b.set(Math.cos(twist), 0, Math.sin(twist)).applyQuaternion(quat).normalize();
            const newDir = dir.clone().normalize()
                .applyAxisAngle(perp, spread)
                .add(_v3b.set((Math.random() - 0.5) * 0.3, 0.1 + Math.random() * 0.3, (Math.random() - 0.5) * 0.3))
                .normalize();
            growBranch(endPos, newDir,
                length * (0.58 + Math.random() * 0.24),
                endRadius * (0.62 + Math.random() * 0.34),
                depth + 1, maxDepth);
        }
    }

    const trunkH = config.trunkHeight;
    const trunkR = config.trunkRadius;
    growBranch(new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, 1, 0), trunkH, trunkR, 0, config.branchLevels);

    const cylTemplate = new THREE.CylinderGeometry(1, 1, 1, 6, 1);
    group.add(new THREE.Mesh(buildMergedCylinders(cylTemplate, branchSegs), barkMat));

    // ---------- 枫叶：挂载在末级枝条末端（沿枝分布成团） ----------
    const totalLeaves = crownPts.length * config.leafDensity;
    for (let i = 0; i < totalLeaves && leafIdx < maxLeaves; i++) {
        // 随机选一个枝末端，叶片在末端附近聚集成团
        const pos = crownPts[Math.floor(Math.random() * crownPts.length)];
        const a = Math.random() * Math.PI * 2;
        const ro = 0.05 + Math.random() * 0.55;
        const up = -0.1 + Math.random() * 0.5;
        dummy.position.set(
            pos.x + Math.cos(a) * ro,
            Math.max(0.05, pos.y + up),
            pos.z + Math.sin(a) * ro
        );

        // 叶片朝外略下垂，随机朝向
        dummy.rotation.set(
            0.35 + (Math.random() - 0.5) * 0.4,
            Math.random() * Math.PI * 2,
            (Math.random() - 0.5) * 0.5
        );
        dummy.scale.setScalar(0.9 + Math.random() * 0.7);
        dummy.updateMatrix();

        leafMesh.setMatrixAt(leafIdx, dummy.matrix);
        const hue = 0.0 + Math.random() * 0.05;
        const sat = 0.68 + Math.random() * 0.32;
        const light = 0.30 + Math.random() * 0.30;
        _color.setHSL(hue, sat, light);
        leafMesh.setColorAt(leafIdx, _color);
        leafIdx++;
    }

    leafMesh.count = leafIdx;
    leafMesh.instanceMatrix.needsUpdate = true;
    if (leafMesh.instanceColor) leafMesh.instanceColor.needsUpdate = true;
    group.add(leafMesh);

    // ---------- 地面散落枫叶（平躺在地面上） ----------
    const groundCount = 18 + Math.floor(Math.random() * 12);
    const groundLeaf = new THREE.InstancedMesh(leafGeo, leafMat, groundCount);
    groundLeaf.setColorAt(0, new THREE.Color().setHSL(0.0, 0.7, 0.4));
    for (let gi = 0; gi < groundCount; gi++) {
        const ga = Math.random() * Math.PI * 2;
        const gr = 0.3 + Math.random() * 2.4;
        dummy.position.set(Math.cos(ga) * gr, 0.02, Math.sin(ga) * gr);
        // 平躺地面，绕Y随机旋转
        dummy.rotation.set(Math.PI / 2, Math.random() * Math.PI * 2, 0);
        dummy.scale.setScalar(0.7 + Math.random() * 0.6);
        dummy.updateMatrix();
        groundLeaf.setMatrixAt(gi, dummy.matrix);
        const hue = 0.0 + Math.random() * 0.05;
        const sat = 0.5 + Math.random() * 0.3;
        const light = 0.32 + Math.random() * 0.22;
        _color.setHSL(hue, sat, light);
        groundLeaf.setColorAt(gi, _color);
    }
    groundLeaf.instanceMatrix.needsUpdate = true;
    if (groundLeaf.instanceColor) groundLeaf.instanceColor.needsUpdate = true;
    group.add(groundLeaf);

    cylTemplate.dispose();
    group.userData.boundingRadius = trunkH * 1.5;
    return group;
};

// ---------- 注册 ----------
SG.FLORA_MODELS.register({
    id: 'red_maple',
    name: '红叶枫树',
    category: '植被森林',
    description: '写实大枫树：粗壮主干 + 宽阔圆冠 + 密集五裂枫叶 + 秋季红橙渐变',
    use: '秋季/红叶林场景/大树/单株展示',
    flat: false,
    tags: ['autumn', 'maple', 'fractal', 'instanced', 'single'],
    fn: (opts) => SG.MODELS.buildRedMaple(opts),
    params: [
        { key: 'height', label: '树高', type: 'number', min: 3, max: 12, default: 5.0 },
        { key: 'radius', label: '树干半径', type: 'number', min: 0.1, max: 0.8, default: 0.42 },
        { key: 'detail', label: '分枝层级', type: 'number', min: 3, max: 6, default: 4 },
        { key: 'leafDensity', label: '叶片密度', type: 'number', min: 8, max: 40, default: 30 }
    ]
});
