(function () {
  var SW = [
    { name: 'أنثراسايت', hex: '#3A3F44' }, { name: 'فضي ألومنيوم', hex: '#B7BBBE' },
    { name: 'شامبين', hex: '#B9A57E' }, { name: 'أبيض ثلجي', hex: '#EEEEEA' },
    { name: 'أزرق كوبالت', hex: '#1D4F9C' }, { name: 'أحمر طوبي', hex: '#8E3B2E' }
  ];
  var nameEls = document.querySelectorAll('[data-swatch-name]');
  var buttons = document.querySelectorAll('[data-swatch]');
  var paint = null;
  function select(i) {
    buttons.forEach(function (b, j) {
      b.setAttribute('aria-pressed', i === j ? 'true' : 'false');
      b.style.border = i === j ? '3px solid #2B2F33' : '1px solid #A9ADB0';
    });
    nameEls.forEach(function (el) { el.textContent = SW[i].name; });
    var cv = document.getElementById('facade');
    if (cv) cv.setAttribute('aria-label', 'واجهة محل بألواح كلادينج باللون ' + SW[i].name);
    if (paint) paint(SW[i].hex);
  }
  buttons.forEach(function (b, i) { b.addEventListener('click', function () { select(i); }); });

  // before / after
  var range = document.getElementById('ba-range');
  if (range) {
    var after = document.getElementById('ba-after'), line = document.getElementById('ba-line');
    var upd = function () { var v = range.value; after.style.clipPath = 'inset(0 0 0 ' + v + '%)'; line.style.left = v + '%'; };
    range.addEventListener('input', upd); upd();
  }

  // 3D facade
  var cv = document.getElementById('facade');
  var T = window.THREE;
  if (!cv || !T) return;
  if (T.ColorManagement) T.ColorManagement.legacyMode = false;
  var renderer;
  try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true }); } catch (e) { return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.setClearColor(0xf3f3f1, 1);
  var scene = new T.Scene();
  var env = new T.Scene(); env.background = new T.Color(0xd9dbdc);
  function box(w, h, x, y, z, c) { var m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); }
  box(12, 4, 0, 9, 5, 0xffffff); box(5, 9, -9, 2, 4, 0xf1f4f8); box(5, 9, 9, 2, -3, 0xfff6ea);
  scene.environment = new T.PMREMGenerator(renderer).fromScene(env, 0.03).texture;
  scene.add(new T.HemisphereLight(0xffffff, 0xb8bbbe, 0.5));
  var sun = new T.DirectionalLight(0xfff3e2, 1.6);
  sun.position.set(6, 9, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 });
  sun.shadow.bias = -0.0006; scene.add(sun);
  var cam = new T.PerspectiveCamera(32, 1.25, 0.1, 60);
  var root = new T.Group(); scene.add(root);
  var ground = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: 0.18 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; root.add(ground);
  var backing = new T.Mesh(new T.BoxGeometry(6.3, 5.3, 0.3), new T.MeshStandardMaterial({ color: 0x1f2226, roughness: 0.8 }));
  backing.position.set(0, 2.65, -0.25); backing.castShadow = true; backing.receiveShadow = true; root.add(backing);
  var glass = new T.MeshStandardMaterial({ color: 0x1a2530, metalness: 0.2, roughness: 0.08, emissive: 0x3a2a14, emissiveIntensity: 0.6 });
  var shop = new T.Mesh(new T.PlaneGeometry(4.4, 2.0), glass); shop.position.set(0, 1.08, -0.09); root.add(shop);
  var door = new T.Mesh(new T.PlaneGeometry(1.1, 2.0), new T.MeshStandardMaterial({ color: 0x2a2f35, metalness: 0.6, roughness: 0.35 })); door.position.set(1.4, 1.08, -0.08); root.add(door);
  var winMat = new T.MeshStandardMaterial({ color: 0x23303c, metalness: 0.3, roughness: 0.1, emissive: 0x2b1f10, emissiveIntensity: 0.4 });
  [-1.786, 0, 1.786].forEach(function (x) { var w = new T.Mesh(new T.PlaneGeometry(0.85, 1.08), winMat); w.position.set(x, 4.18, -0.09); root.add(w); });
  var pmat = new T.MeshStandardMaterial({ color: SW[0].hex, metalness: 0.25, roughness: 0.42, envMapIntensity: 0.6 });
  var signMat = new T.MeshStandardMaterial({ color: 0xf3f3f1, metalness: 0.4, roughness: 0.3 });
  var panels = [];
  function addPanel(x, y, w, h, mat) {
    var m = new T.Mesh(new T.BoxGeometry(w, h, 0.06), mat.clone());
    m.geometry.translate(0, -h / 2, 0);
    m.position.set(x, y + h / 2, 0); m.castShadow = true; m.receiveShadow = true;
    m.userData = { x: x, delay: 0.1 + (x + 3) * 0.12 + y * 0.05, tint: mat === pmat };
    root.add(m); panels.push(m);
  }
  var g = 0.045;
  [-2.75, 2.75].forEach(function (x) { for (var r = 0; r < 3; r++) addPanel(x, 0.08 + r * 0.7, 0.75 - g, 0.7 - g, pmat); });
  addPanel(0, 2.18, 6.25 - g, 0.85 - g, signMat);
  var cols = 7, cw = 6.25 / cols;
  for (var c = 0; c < cols; c++) {
    var x = -3.125 + cw / 2 + c * cw;
    for (var r = 0; r < 4; r++) {
      var y = 3.08 + r * 0.55;
      var inWin = [-1.786, 0, 1.786].some(function (wx) { return Math.abs(x - wx) < 0.3; }) && y > 3.5 && y < 4.6;
      if (!inWin) addPanel(x, y, cw - g, 0.55 - g, pmat);
    }
  }
  var letters = new T.Mesh(new T.BoxGeometry(2.6, 0.34, 0.08), new T.MeshStandardMaterial({ color: 0x2b2f33, metalness: 0.5, roughness: 0.4 }));
  letters.position.set(0, 2.6, 0.07); letters.castShadow = true; root.add(letters);

  var target = new T.Color(SW[0].hex), paintAt = -10, still = false;
  paint = function (hex) {
    panels.forEach(function (p) { if (p.userData.tint) p.userData.from = p.material.color.clone(); });
    target.set(hex); paintAt = performance.now() / 1000;
    if (still) frame(true);
  };
  var mx = 0, tx = 0;
  cv.addEventListener('pointermove', function (e) { var b = cv.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width - 0.5; });
  function layout() {
    var w = cv.clientWidth || 1, h = cv.clientHeight || 1;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    if (still) frame(true);
  }
  function ease(t) { t = Math.min(1, Math.max(0, t)); return 1 - Math.pow(1 - t, 3); }
  var t0 = performance.now() / 1000;
  function frame(isStill) {
    var now = performance.now() / 1000, t = isStill ? 99 : now - t0;
    panels.forEach(function (p) {
      var d = p.userData;
      p.rotation.x = -(1 - ease((t - d.delay) / 0.9)) * 1.45;
      if (d.tint) {
        var k = isStill ? 1 : ease((now - paintAt - (d.x + 3.2) * 0.07) / 0.5);
        if (d.from) p.material.color.copy(d.from).lerp(target, k); else p.material.color.copy(target);
      }
    });
    tx += (mx - tx) * 0.06;
    var a = -0.32 + tx * 0.45 + (isStill ? 0 : Math.sin(t * 0.25) * 0.06);
    cam.position.set(Math.sin(a) * 11.5, 3.2, Math.cos(a) * 11.5);
    cam.lookAt(0, 2.5, 0);
    renderer.render(scene, cam);
  }
  var raf = 0, visible = true;
  function loop() { frame(false); raf = requestAnimationFrame(loop); }
  var mql = window.matchMedia('(prefers-reduced-motion: reduce)');
  function run() {
    cancelAnimationFrame(raf);
    still = mql.matches || !visible;
    if (still) frame(true); else raf = requestAnimationFrame(loop);
  }
  // pause rendering when the hero is off screen
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (!mql.matches) { if (visible) run(); else cancelAnimationFrame(raf); } }).observe(cv);
  }
  new ResizeObserver(layout).observe(cv);
  layout();
  mql.addEventListener('change', run);
  run();
})();
