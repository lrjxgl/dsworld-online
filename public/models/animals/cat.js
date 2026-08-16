/**
 * 动物素材：猫（写实重绘版）
 * 形象：家猫——灰色虎斑，身体柔顺，尖立耳带内耳粉色，细长上翘尾，
 *       小头圆脸，绿/黄眼睛带瞳孔高光，四腿修长带关节肌肉过渡，虎斑纹理。
 */
window.SG = window.SG || {};

SG.ANIMAL_MODELS.register({
  id: 'cat',
  name: '猫',
  category: '动物',
  description: '家猫：小型灰虎斑，柔顺身体，尖立耳，细长上翘尾，绿/黄眼睛。',
  use: '村庄/宅院 · 家猫 · 田园',
  flat: false,
  fn: function (opts) {
    opts = opts || {};
    var g = new THREE.Group();
    g.scale.setScalar(1.0); // 体型缩放：家猫小于人

    // ========== 自包含底层工具 ==========
    function addMesh(parent, geo, mat, x, y, z, rx, ry, rz) {
      var m = new THREE.Mesh(geo, mat);
      m.position.set(x || 0, y || 0, z || 0);
      if (rx) m.rotation.x = rx;
      if (ry) m.rotation.y = ry;
      if (rz) m.rotation.z = rz;
      parent.add(m);
      return m;
    }
    function sph(parent, r, mat, x, y, z, sx, sy, sz) {
      var m = addMesh(parent, new THREE.SphereGeometry(r, 20, 16), mat, x, y, z);
      m.scale.set(sx || 1, sy || 1, sz || 1);
      return m;
    }
    function cyl(parent, rTop, rBot, h, seg, mat, x, y, z, rx, ry, rz) {
      return addMesh(parent, new THREE.CylinderGeometry(rTop, rBot, h, seg), mat, x, y, z, rx, ry, rz);
    }

    // ========== 材质 ==========
    var fur       = new THREE.MeshLambertMaterial({ color: 0x7a7a82 }); // 灰毛主体
    var furLight  = new THREE.MeshLambertMaterial({ color: 0xc8c8ce }); // 口鼻/胸腹浅色
    var stripe    = new THREE.MeshLambertMaterial({ color: 0x4a4a52 }); // 虎斑深纹
    var dark      = new THREE.MeshLambertMaterial({ color: 0x2e2e34 }); // 鼻/耳尖/爪尖
    var earInner  = new THREE.MeshLambertMaterial({ color: 0xd4a0a0 }); // 耳内粉
    var eyeIris   = new THREE.MeshBasicMaterial({ color: 0x4da64d });   // 绿色虹膜
    var eyePupil  = new THREE.MeshBasicMaterial({ color: 0x080808 });   // 瞳孔
    var eyeHighlight = new THREE.MeshBasicMaterial({ color: 0xffffff }); // 高光
    var pawPad    = new THREE.MeshLambertMaterial({ color: 0xc49898 }); // 肉垫粉
    var whisker   = new THREE.MeshBasicMaterial({ color: 0xe0e0e0 });   // 胡须白

    // ========== 躯干（柔顺纺锤形，头朝+Z，脚底y=0）==========
    // 主躯干
    sph(g, 0.25, fur, 0, 0.33, 0.0, 1.0, 0.88, 1.6);
    // 胸腔（前段略粗）
    sph(g, 0.22, fur, 0, 0.34, 0.28, 0.95, 0.9, 0.8);
    // 臀部（后段圆润）
    sph(g, 0.21, fur, 0, 0.33, -0.30, 0.95, 0.88, 0.85);
    // 腹部浅色
    sph(g, 0.22, furLight, 0, 0.24, 0.05, 0.72, 0.48, 1.25);
    // 胸口浅色V区
    sph(g, 0.12, furLight, 0, 0.30, 0.42, 0.7, 0.6, 0.6);

    // 虎斑背纹（中央脊线 + 两侧斜纹）
    addMesh(g, new THREE.BoxGeometry(0.06, 0.04, 0.9), stripe, 0, 0.52, 0.0);
    for (var si = 0; si < 5; si++) {
      var sz = 0.30 - si * 0.16;
      // 左侧斜纹
      addMesh(g, new THREE.BoxGeometry(0.14, 0.03, 0.04), stripe,
        -0.10, 0.48, sz, 0, 0, 0.35);
      // 右侧斜纹
      addMesh(g, new THREE.BoxGeometry(0.14, 0.03, 0.04), stripe,
        0.10, 0.48, sz, 0, 0, -0.35);
    }

    // ========== 头部（小头圆脸，略楔形）==========
    // 头颅主体
    sph(g, 0.19, fur, 0, 0.56, 0.64, 1.02, 0.96, 0.88);
    // 颧骨宽度（猫脸特征：宽颧窄下巴）
    sph(g, 0.10, fur, -0.12, 0.54, 0.66, 0.7, 0.8, 0.7);
    sph(g, 0.10, fur,  0.12, 0.54, 0.66, 0.7, 0.8, 0.7);
    // 口鼻部浅色凸出
    sph(g, 0.105, furLight, 0, 0.50, 0.74, 1.0, 0.78, 0.85);
    // 下巴
    sph(g, 0.06, furLight, 0, 0.44, 0.76, 0.8, 0.6, 0.7);

    // 鼻子（深色倒三角扁球）
    addMesh(g, new THREE.SphereGeometry(0.032, 8, 6), dark, 0, 0.535, 0.835, 1.0, 0.55, 0.9);
    // 人中沟
    cyl(g, 0.004, 0.004, 0.04, 4, dark, 0, 0.51, 0.84, 0.3, 0, 0);

    // 眼睛（杏仁形，稍上翘）
    function addEye(xSign) {
      // 虹膜
      addMesh(g, new THREE.SphereGeometry(0.044, 10, 8), eyeIris,
        xSign * 0.105, 0.585, 0.78, 0.85, 0.75, 0.6);
      // 竖瞳
      addMesh(g, new THREE.SphereGeometry(0.022, 8, 6), eyePupil,
        xSign * 0.105, 0.585, 0.805, 0.35, 0.85, 0.4);
      // 高光点
      addMesh(g, new THREE.SphereGeometry(0.010, 5, 4), eyeHighlight,
        xSign * 0.095, 0.598, 0.815);
      // 眼睑上缘深色线
      addMesh(g, new THREE.BoxGeometry(0.065, 0.008, 0.02), dark,
        xSign * 0.105, 0.615, 0.79, 0.1, 0, xSign * -0.08);
    }
    addEye(-1);
    addEye(1);

    // 尖立耳（外层灰+内层粉+尖端深色）
    function addEar(xSign) {
      var earG = new THREE.Group();
      earG.position.set(xSign * 0.12, 0.70, 0.58);
      earG.rotation.set(-0.18, 0, xSign * 0.22);
      g.add(earG);
      // 外耳壳
      addMesh(earG, new THREE.ConeGeometry(0.058, 0.18, 8), fur, 0, 0.08, 0, 0, 0, 0);
      // 内耳粉色
      addMesh(earG, new THREE.ConeGeometry(0.038, 0.13, 8), earInner, 0, 0.07, 0.015, 0.05, 0, 0);
      // 耳尖深色
      addMesh(earG, new THREE.ConeGeometry(0.025, 0.06, 6), dark, 0, 0.15, 0, 0, 0, 0);
      // 耳根毛发过渡球
      sph(earG, 0.04, fur, 0, -0.02, 0, 1.2, 0.6, 1.0);
    }
    addEar(-1);
    addEar(1);

    // 胡须（每侧3根，从口鼻侧面伸出）
    function addWhiskers(xSign) {
      for (var w = 0; w < 3; w++) {
        var wy = 0.50 + (w - 1) * 0.025;
        var wz = 0.78 + w * 0.01;
        var wRot = (w - 1) * 0.12;
        cyl(g, 0.002, 0.001, 0.22, 3, whisker,
          xSign * 0.16, wy, wz, 0.05, 0, xSign * (-0.6 + wRot));
      }
    }
    addWhiskers(-1);
    addWhiskers(1);

    // ========== 四条腿（修长，带关节肌肉过渡）==========
    function buildLeg(xSign, zPos, isFront) {
      var legG = new THREE.Group();
      legG.position.set(xSign * 0.14, 0.32, zPos);
      g.add(legG);

      var upperLen = isFront ? 0.18 : 0.20;
      var lowerLen = isFront ? 0.16 : 0.17;

      // 肩/髋肌肉球（与躯干无缝衔接）
      sph(legG, 0.075, fur, 0, 0, 0, 1.0, 1.1, 0.9);

      // 上臂/大腿
      cyl(legG, 0.042, 0.035, upperLen, 8, fur,
        0, -upperLen * 0.5, 0, 0, 0, 0);

      // 肘/膝关节球
      sph(legG, 0.038, fur, 0, -upperLen, 0, 1, 1, 1);

      // 前臂/小腿（微向前弯）
      cyl(legG, 0.035, 0.028, lowerLen, 8, fur,
        0, -upperLen - lowerLen * 0.5, isFront ? 0.01 : -0.01,
        isFront ? 0.08 : -0.06, 0, 0);

      // 腕/踝关节
      sph(legG, 0.030, fur, 0, -upperLen - lowerLen, isFront ? 0.02 : -0.02, 1, 0.8, 1);

      // 脚掌（椭圆扁球）
      var footY = -upperLen - lowerLen - 0.02;
      var footZ = isFront ? 0.04 : -0.02;
      sph(legG, 0.038, furLight, 0, footY, footZ, 0.9, 0.5, 1.3);
      // 肉垫
      sph(legG, 0.022, pawPad, 0, footY - 0.01, footZ + 0.01, 0.8, 0.3, 1.0);
      // 趾尖深色
      for (var t = -1; t <= 1; t++) {
        sph(legG, 0.010, dark, t * 0.018, footY - 0.005, footZ + 0.035, 1, 0.5, 1);
      }
    }

    // 前腿
    buildLeg(-1, 0.26, true);
    buildLeg( 1, 0.26, true);
    // 后腿
    buildLeg(-1, -0.28, false);
    buildLeg( 1, -0.28, false);

    // ========== 尾巴（多段弯曲，根部贴臀，自然上翘S形）==========
    var tailRoot = new THREE.Group();
    tailRoot.position.set(0, 0.42, -0.42);
    tailRoot.rotation.x = -0.3;
    g.add(tailRoot);

    // 尾根段（粗）
    var seg1 = new THREE.Group();
    seg1.rotation.x = 0;
    tailRoot.add(seg1);
    cyl(seg1, 0.048, 0.042, 0.22, 8, fur, 0, 0, -0.11, Math.PI / 2, 0, 0);
    sph(seg1, 0.048, fur, 0, 0, 0, 1, 1, 1); // 根部球

    // 尾中段（微弯）
    var seg2 = new THREE.Group();
    seg2.position.set(0, 0, -0.22);
    seg2.rotation.x = -0.25;
    seg1.add(seg2);
    cyl(seg2, 0.042, 0.034, 0.22, 8, fur, 0, 0, -0.11, Math.PI / 2, 0, 0);

    // 尾上段（上翘）
    var seg3 = new THREE.Group();
    seg3.position.set(0, 0, -0.22);
    seg3.rotation.x = -0.4;
    seg2.add(seg3);
    cyl(seg3, 0.034, 0.024, 0.20, 8, fur, 0, 0, -0.10, Math.PI / 2, 0, 0);

    // 尾尖段（细，深色环纹）
    var seg4 = new THREE.Group();
    seg4.position.set(0, 0, -0.20);
    seg4.rotation.x = -0.3;
    seg3.add(seg4);
    cyl(seg4, 0.024, 0.014, 0.16, 8, fur, 0, 0, -0.08, Math.PI / 2, 0, 0);
    // 尾尖深色
    sph(seg4, 0.018, dark, 0, 0, -0.17, 1, 1, 1.2);
    // 尾尖前一道深色环
    cyl(seg4, 0.026, 0.026, 0.03, 8, stripe, 0, 0, -0.12, Math.PI / 2, 0, 0);

    return g;
  }
});