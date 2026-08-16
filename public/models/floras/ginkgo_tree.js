window.SG = window.SG || {};
window.SG.MODELS = window.SG.MODELS || {};

// ==========================================
// 大型古银杏生成器：粗壮树干 + 庞大伞盖 + 苍劲姿态
// ==========================================
SG.MODELS.buildGinkgo = function(opts = {}) {
    const group = new THREE.Group();

    // ✅ 大型银杏专属参数（默认值已调大）
    const config = {
        trunkHeight: opts.height || 14.0,       // 古树高度12-18m
        trunkRadius: opts.radius || 0.65,       // 胸径1.3m级别
        branchLevels: opts.detail || 5,         // 5级分叉支撑庞大树冠
        leafDensity: opts.leafDensity || 28,    // 大树叶量显著增加
        crownShape: opts.crownShape || 'umbrella', // 古树典型伞形冠
        colorVariation: true,
        trunkTaper: 0.55,                       // 古树基部膨大、顶部渐细
        buttressScale: 1.8,                     // 板根/基部隆起系数
        gnarlIntensity: 0.12                    // 枝干扭曲程度（古树特征）
    };

    // ---------- 材质 ----------
    const barkMat = new THREE.MeshStandardMaterial({
        color: 0x4a3c2e,
        roughness: 0.95,
        metalness: 0.0
    });

    // 银杏扇形叶片（尺寸略大于普通银杏，匹配大树比例）
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.quadraticCurveTo(0.10, 0.15, 0.22, 0.28);
    leafShape.quadraticCurveTo(0.14, 0.38, 0, 0.40);
    leafShape.quadraticCurveTo(-0.14, 0.38, -0.22, 0.28);
    leafShape.quadraticCurveTo(-0.10, 0.15, 0, 0);
    const leafGeo = new THREE.ShapeGeometry(leafShape);

    const leafMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        side: THREE.DoubleSide,
        roughness: 0.4,
        metalness: 0.05
    });

    const maxLeaves = Math.pow(3, config.branchLevels) * config.leafDensity * 3;
    const leafMesh = new THREE.InstancedMesh(leafGeo, leafMat, maxLeaves);
    let leafIdx = 0;
    const dummy = new THREE.Object3D();
    const _color = new THREE.Color();

    // ---------- 递归生长（大型古树特征）----------
    function growBranch(parent, depth, length, radius) {
        // ✅ 古树树干锥度更明显，基部膨大
        const taper = depth >= config.branchLevels - 1
            ? config.trunkTaper
            : 0.70;
        const geo = new THREE.CylinderGeometry(radius * taper, radius, length, 8, 1);
        geo.translate(0, length / 2, 0);
        const mesh = new THREE.Mesh(geo, barkMat);

        // ✅ 古树主干微弯+枝干扭曲，体现岁月感
        if (depth >= config.branchLevels - 1) {
            mesh.rotation.z = (Math.random() - 0.5) * config.gnarlIntensity;
            mesh.rotation.x = (Math.random() - 0.5) * config.gnarlIntensity * 0.6;
        } else {
            mesh.rotation.z = (Math.random() - 0.5) * 0.03;
        }
        parent.add(mesh);

        // ✅ 基部添加板根/隆起装饰（仅主干底部）
        if (depth === config.branchLevels - 1 && config.buttressScale > 1.0) {
            const buttressGeo = new THREE.ConeGeometry(
                radius * config.buttressScale, length * 0.15, 6
            );
            buttressGeo.translate(0, length * 0.075, 0);
            const buttress = new THREE.Mesh(buttressGeo, barkMat);
            buttress.rotation.z = Math.PI; // 倒置贴合地面
            mesh.add(buttress);
        }

        // 末级挂叶
        if (depth <= 1) {
            mesh.updateWorldMatrix(true, false);
            const wq = new THREE.Quaternion();
            mesh.getWorldQuaternion(wq);

            for (let i = 0; i < config.leafDensity; i++) {
                const t = 0.25 + Math.random() * 0.75;
                const ly = length * t;
                const a = Math.random() * Math.PI * 2;
                const ro = radius * 1.2 * Math.random();

                dummy.position.set(Math.cos(a) * ro, ly, Math.sin(a) * ro);
                dummy.position.applyMatrix4(mesh.matrixWorld);

                dummy.quaternion.copy(wq);
                dummy.rotateX(-0.15 + Math.random() * 0.35);
                dummy.rotateY(Math.random() * Math.PI * 2);
                dummy.rotateZ((Math.random() - 0.5) * 0.35);
                dummy.scale.setScalar(0.9 + Math.random() * 0.6);
                dummy.updateMatrix();

                leafMesh.setMatrixAt(leafIdx, dummy.matrix);

                if (config.colorVariation) {
                    // ✅ 大树叶色更丰富：金黄为主，夹杂浅黄/橙黄/少量褐斑
                    const r = Math.random();
                    let hue, sat, light;
                    if (r < 0.7) {
                        hue = 0.12 + Math.random() * 0.05;
                        sat = 0.80 + Math.random() * 0.20;
                        light = 0.48 + Math.random() * 0.22;
                    } else if (r < 0.9) {
                        hue = 0.10 + Math.random() * 0.04;
                        sat = 0.65 + Math.random() * 0.20;
                        light = 0.55 + Math.random() * 0.15;
                    } else {
                        hue = 0.08 + Math.random() * 0.03;
                        sat = 0.50 + Math.random() * 0.20;
                        light = 0.35 + Math.random() * 0.15;
                    }
                    _color.setHSL(hue, sat, light);
                } else {
                    _color.setHex(0xdaa520);
                }
                leafMesh.setColorAt(leafIdx, _color);
                leafIdx++;
            }
        }

        // 递归子枝
        if (depth > 1) {
            // ✅ 大树分枝更多：主干3-4叉，中层3叉，外层2-3叉
            const branches = depth > 3 ? 3 + Math.floor(Math.random() * 2) :
                             depth > 2 ? 3 :
                             2 + Math.floor(Math.random() * 2);
            for (let i = 0; i < branches; i++) {
                const cg = new THREE.Group();
                cg.position.y = length * (0.70 + Math.random() * 0.30);

                const ay = (i / branches) * Math.PI * 2 + Math.random() * 0.4;
                // ✅ 伞形树冠：中层最开张，顶层回拢
                let spreadFactor;
                if (config.crownShape === 'umbrella') {
                    const ratio = depth / config.branchLevels;
                    spreadFactor = ratio < 0.5
                        ? 0.55 + ratio * 0.3
                        : 0.70 - (ratio - 0.5) * 0.4;
                } else {
                    spreadFactor = 0.45;
                }
                const ax = spreadFactor * (0.7 + Math.random() * 0.3);

                cg.rotation.y = ay;
                cg.rotation.x = ax;

                mesh.add(cg);
                growBranch(cg, depth - 1,
                    length * (0.55 + Math.random() * 0.12),
                    radius * 0.55
                );
            }
        }
    }

    const root = new THREE.Group();
    group.add(root);
    growBranch(root, config.branchLevels, config.trunkHeight, config.trunkRadius);

    leafMesh.count = leafIdx;
    leafMesh.instanceMatrix.needsUpdate = true;
    if (leafMesh.instanceColor) leafMesh.instanceColor.needsUpdate = true;
    group.add(leafMesh);

    group.userData.boundingRadius = config.trunkHeight * 1.3;
    return group;
};

// ==========================================
// 模型注册（接口完全兼容，默认值指向大型古树）
// ==========================================
SG.FLORA_MODELS.register({
    id: 'ginkgo_tree',
    name: '银杏树',
    category: '植被森林',
    description: '金黄扇形叶片树冠，笔直树干，秋日银杏林',
    use: '秋季/银杏林场景 · 装饰树',
    flat: false,
    tags: ['autumn', 'ginkgo', 'golden', 'instanced', 'ancient', 'large'],
    fn: function(opts) {
        return SG.MODELS.buildGinkgo(opts);
    },
    params: [
        { key: 'height', label: '树高', type: 'number', min: 8, max: 22, default: 14.0 },
        { key: 'radius', label: '树干半径', type: 'number', min: 0.3, max: 1.2, default: 0.65 },
        { key: 'detail', label: '分枝层级', type: 'number', min: 4, max: 6, default: 5 },
        { key: 'leafDensity', label: '叶片密度', type: 'number', min: 15, max: 45, default: 28 },
        { key: 'crownShape', label: '树冠形态', type: 'select', options: ['umbrella', 'pyramidal', 'rounded'], default: 'umbrella' }
    ]
});