/**
 * 山贼 / 山贼头领 — 人形野怪兵种
 * 山贼：褐色头巾持刀劫匪；山贼头领：高大人形 + 大刀 + 红披风 + 金冠
 */
(function () {
  window.SG = window.SG || {};

  function addMesh(g, geo, mat, x, y, z) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  }

  function shade(hex, amt) {
    const c = new THREE.Color(hex);
    if (amt >= 0) c.offsetHSL(0, 0, amt);
    else c.offsetHSL(0, 0, amt * 0.55);
    return c;
  }

  // 山贼：人形持刀
  function buildBandit() {
    const g = new THREE.Group();
    const col = 0x8a5a3a;
    const mat = new THREE.MeshLambertMaterial({ color: col });
    const dark = new THREE.MeshLambertMaterial({ color: shade(col, -0.3) });
    addMesh(g, new THREE.SphereGeometry(0.25, 6, 5), mat, 0, 1.5, 0);            // 头
    addMesh(g, new THREE.BoxGeometry(0.35, 0.2, 0.35), dark, 0, 1.72, 0);        // 头巾
    addMesh(g, new THREE.BoxGeometry(0.4, 0.6, 0.25), mat, 0, 1.0, 0);           // 身
    addMesh(g, new THREE.BoxGeometry(0.12, 0.45, 0.12), mat, 0.28, 1.0, 0);      // 右臂
    addMesh(g, new THREE.BoxGeometry(0.1, 0.4, 0.1), mat, -0.28, 1.0, 0);        // 左臂
    addMesh(g, new THREE.BoxGeometry(0.15, 0.5, 0.15), dark, 0.12, 0.25, 0);     // 右腿
    addMesh(g, new THREE.BoxGeometry(0.15, 0.5, 0.15), dark, -0.12, 0.25, 0);    // 左腿
    addMesh(g, new THREE.BoxGeometry(0.05, 0.5, 0.02), new THREE.MeshLambertMaterial({ color: 0xcccccc }), 0.35, 1.0, 0.1); // 刀
    return g;
  }

  // 山贼头领：高大人形 + 大刀 + 红披风 + 头领冠
  function buildBanditChief() {
    const g = new THREE.Group();
    const col = 0x3a2a1a;
    const mat = new THREE.MeshLambertMaterial({ color: col });
    const dark = new THREE.MeshLambertMaterial({ color: shade(col, -0.3) });
    const bladeMat = new THREE.MeshLambertMaterial({ color: 0xd0d0d0 });
    addMesh(g, new THREE.SphereGeometry(0.3, 8, 6), mat, 0, 1.7, 0);             // 头
    addMesh(g, new THREE.CylinderGeometry(0.3, 0.32, 0.12, 8), new THREE.MeshLambertMaterial({ color: 0xd4af37 }), 0, 1.92, 0); // 金冠
    addMesh(g, new THREE.BoxGeometry(0.55, 0.9, 0.35), mat, 0, 1.05, 0);         // 身躯
    const capeMat = new THREE.MeshLambertMaterial({ color: 0x8a1a1a, side: THREE.DoubleSide });
    const cape = addMesh(g, new THREE.PlaneGeometry(0.7, 1.1), capeMat, 0, 1.2, -0.18); // 红披风
    cape.rotation.x = 0.2;
    addMesh(g, new THREE.BoxGeometry(0.16, 0.7, 0.16), mat, 0.4, 1.05, 0);       // 双臂
    addMesh(g, new THREE.BoxGeometry(0.16, 0.7, 0.16), mat, -0.4, 1.05, 0);
    addMesh(g, new THREE.BoxGeometry(0.2, 0.7, 0.2), dark, 0.16, 0.35, 0);       // 双腿
    addMesh(g, new THREE.BoxGeometry(0.2, 0.7, 0.2), dark, -0.16, 0.35, 0);
    addMesh(g, new THREE.BoxGeometry(0.06, 1.0, 0.04), bladeMat, 0.5, 1.4, 0.15);   // 大刀
    addMesh(g, new THREE.ConeGeometry(0.07, 0.2, 4), bladeMat, 0.5, 1.95, 0.15);
    addMesh(g, new THREE.BoxGeometry(0.22, 0.18, 0.22), new THREE.MeshLambertMaterial({ color: 0x6a5a44 }), 0.32, 1.4, 0);  // 肩甲
    addMesh(g, new THREE.BoxGeometry(0.22, 0.18, 0.22), new THREE.MeshLambertMaterial({ color: 0x6a5a44 }), -0.32, 1.4, 0);
    return g;
  }

  SG.SOLDIER_MODELS.register({
    id: 'bandit',
    name: '山贼',
    icon: '🥷',
    desc: '占山为王的劫匪，持刀劫道',
    stats: { hp: 150, atk: 16, def: 5, atkRange: 1.8, atkArea: 1, moveSpeed: 3.6 },
    fn: function (opts) {
      opts = opts || {};
      opts.unitClass = 'bandit';
      return buildBandit();
    }
  });

  SG.SOLDIER_MODELS.register({
    id: 'bandit_chief',
    name: '山贼头领',
    icon: '👹',
    desc: '山贼之王，手持大刀、披红披风，武力强悍',
    stats: { hp: 320, atk: 30, def: 12, atkRange: 2.2, atkArea: 1.5, moveSpeed: 3.2 },
    fn: function (opts) {
      opts = opts || {};
      opts.unitClass = 'bandit_chief';
      return buildBanditChief();
    }
  });
})();
