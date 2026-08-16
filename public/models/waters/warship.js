window.SG = window.SG || {};
SG.WATER_MODELS.register({
  id: 'warship',
  name: '战船',
  category: '水面战船',
  description: '水战战船布阵，赤壁专属',
  use: '5关×6艘（军队分乘）',
  flat: false,
  fn: function(opts) {
    var g = new THREE.Group();
    var wood = new THREE.MeshLambertMaterial({ color: 0x6b4a2a });
    var dark = new THREE.MeshLambertMaterial({ color: 0x4a2f1a });
    var hull = new THREE.Mesh(new THREE.BoxGeometry(3, 1.2, 8), wood);
    hull.position.y = 0.6; g.add(hull);
    var bow = new THREE.Mesh(new THREE.ConeGeometry(1.5, 2, 4), wood);
    bow.rotation.x = Math.PI / 2; bow.rotation.y = Math.PI / 4;
    bow.position.set(0, 0.6, 5); g.add(bow);
    var mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 5, 6), dark);
    mast.position.set(0, 3.5, 0); g.add(mast);
    var sail = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 3),
      new THREE.MeshLambertMaterial({ color: 0xc9a050, side: THREE.DoubleSide }));
    sail.position.set(0, 3.5, 0.3); g.add(sail);
    return g;
  }
});