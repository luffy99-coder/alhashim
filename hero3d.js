/* AL-HASHIM - hero3d.js : scene 3D temps reel (Three.js r128)
   Dome, croissant dore, Coran ouvert, anneaux, particules de lumiere */
(function () {
  'use strict';
  var host = document.getElementById('hero3d');
  if (!host || typeof THREE === 'undefined') return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mobile = window.innerWidth < 860;
  var weak = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
             (navigator.deviceMemory && navigator.deviceMemory <= 2) || mobile;

  /* Renderer (avec repli si WebGL indisponible) */
  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: !weak, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { host.style.display = 'none'; return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, weak ? 1.25 : 2));
  renderer.setClearColor(0x000000, 0);
  host.appendChild(renderer.domElement);

  var scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x071436, 0.045);
  var camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0.6, 11);

  /* Couleurs de la charte */
  var GOLD = 0xE0B04A, GOLD2 = 0xF3D58A, CYAN = 0x2EC4C6, MINT = 0x7FD6B8, ROYAL = 0x1553C7, CREAM = 0xFAF6EC;

  /* Lumieres */
  scene.add(new THREE.AmbientLight(0x6f8ad8, 0.55));
  var key = new THREE.DirectionalLight(0xffffff, 0.9); key.position.set(4, 6, 6); scene.add(key);
  var goldLight = new THREE.PointLight(GOLD, 2.2, 22); goldLight.position.set(-4, 2, 4); scene.add(goldLight);
  var cyanLight = new THREE.PointLight(CYAN, 1.8, 22); cyanLight.position.set(5, -2, 3); scene.add(cyanLight);

  /* Groupe principal */
  var world = new THREE.Group();
  scene.add(world);

  var goldMat = new THREE.MeshStandardMaterial({ color: GOLD, metalness: 0.9, roughness: 0.25, emissive: 0x4a3200, emissiveIntensity: 0.5 });
  var mintMat = new THREE.MeshStandardMaterial({ color: MINT, metalness: 0.35, roughness: 0.4, emissive: 0x0a3a30, emissiveIntensity: 0.4 });
  var royalMat = new THREE.MeshStandardMaterial({ color: ROYAL, metalness: 0.5, roughness: 0.35 });

  /* ---------- Dome en oignon + tambour + fleuron ---------- */
  var mosque = new THREE.Group();
  var domeProfile = [];
  for (var i = 0; i <= 28; i++) {
    var t = i / 28;
    var r = Math.sin(t * Math.PI * 0.95) * (1 - t * 0.15) * 1.15 + (t < 0.15 ? 0.25 * (1 - t / 0.15) : 0);
    domeProfile.push(new THREE.Vector2(Math.max(r, 0.001), t * 1.9));
  }
  var dome = new THREE.Mesh(new THREE.LatheGeometry(domeProfile, weak ? 36 : 64), mintMat);
  dome.position.y = 0.55;
  mosque.add(dome);

  var drum = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 1.1, 0.7, weak ? 24 : 48), royalMat);
  drum.position.y = 0.2; mosque.add(drum);
  var ring = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.05, 12, weak ? 36 : 72), goldMat);
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.58; mosque.add(ring);
  var spire = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.05, 0.6, 12), goldMat);
  spire.position.y = 2.75; mosque.add(spire);
  var ball = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 20), goldMat);
  ball.position.y = 3.08; mosque.add(ball);

  /* Arches (fenetres) sur le tambour */
  var archMat = new THREE.MeshBasicMaterial({ color: GOLD2 });
  for (var a = 0; a < 8; a++) {
    var ang = (a / 8) * Math.PI * 2;
    var win = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.04), archMat);
    win.position.set(Math.cos(ang) * 1.04, 0.2, Math.sin(ang) * 1.04);
    win.rotation.y = -ang + Math.PI / 2;
    mosque.add(win);
  }
  mosque.position.set(0, 0.9, 0);
  world.add(mosque);

  /* ---------- Croissant dore + etoile ---------- */
  var cs = new THREE.Shape();
  cs.absarc(0, 0, 1.0, 0, Math.PI * 2, false);
  var hole = new THREE.Path();
  hole.absarc(0.38, 0, 0.82, 0, Math.PI * 2, true);
  cs.holes.push(hole);
  var crescent = new THREE.Mesh(
    new THREE.ExtrudeGeometry(cs, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 3, curveSegments: weak ? 24 : 48 }),
    goldMat
  );
  crescent.scale.setScalar(0.62);
  var crescentPivot = new THREE.Group();
  crescentPivot.add(crescent);
  crescentPivot.position.set(0, 5.1, 0);
  world.add(crescentPivot);

  var starShape = new THREE.Shape();
  for (var s = 0; s < 10; s++) {
    var rr = s % 2 === 0 ? 0.3 : 0.13, aa = (s / 10) * Math.PI * 2 - Math.PI / 2;
    var px = Math.cos(aa) * rr, py = Math.sin(aa) * rr;
    if (s === 0) starShape.moveTo(px, py); else starShape.lineTo(px, py);
  }
  starShape.closePath();
  var star = new THREE.Mesh(new THREE.ExtrudeGeometry(starShape, { depth: 0.08, bevelEnabled: false }), goldMat);
  star.position.set(0.1, 5.1, 0.1);
  world.add(star);

  /* ---------- Coran ouvert ---------- */
  var book = new THREE.Group();
  var coverMat = new THREE.MeshStandardMaterial({ color: 0x0B1F4D, metalness: 0.3, roughness: 0.5 });
  var pageMat = new THREE.MeshStandardMaterial({ color: CREAM, roughness: 0.9, side: THREE.DoubleSide });

  function makePage(w, h, curve) {
    var g = new THREE.PlaneGeometry(w, h, 18, 1);
    var pos = g.attributes.position;
    for (var k = 0; k < pos.count; k++) {
      var x = pos.getX(k) / (w / 2);
      pos.setZ(k, Math.sin(Math.abs(x) * Math.PI * 0.5) * curve);
    }
    g.computeVertexNormals();
    return g;
  }
  var left = new THREE.Mesh(makePage(2.3, 3, 0.35), pageMat);
  left.position.set(-1.16, 0, 0); left.rotation.x = -Math.PI / 2 + 0.05;
  var right = new THREE.Mesh(makePage(2.3, 3, 0.35), pageMat);
  right.position.set(1.16, 0, 0); right.rotation.x = -Math.PI / 2 + 0.05;
  right.scale.x = -1;
  var cover = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.08, 3.2), coverMat);
  cover.position.y = -0.12;
  var spine = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 3.2), goldMat);
  spine.position.y = -0.05;
  book.add(cover, left, right, spine);

  /* Page qui se tourne en boucle */
  var turnPivot = new THREE.Group();
  var turning = new THREE.Mesh(makePage(2.3, 3, 0.3), pageMat);
  turning.position.set(1.16, 0, 0);
  turning.rotation.x = -Math.PI / 2;
  turnPivot.add(turning);
  turnPivot.position.y = 0.04;
  book.add(turnPivot);

  /* Lignes de texte dorees stylisees sur les pages */
  var lineMat = new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.7 });
  [-1, 1].forEach(function (side) {
    for (var l = 0; l < 9; l++) {
      var pts = [new THREE.Vector3(side * 0.35, 0.2, -1.1 + l * 0.27), new THREE.Vector3(side * 1.95, 0.2, -1.1 + l * 0.27)];
      var ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat);
      ln.position.y = 0.02;
      book.add(ln);
    }
  });
  book.rotation.x = 0.28;
  book.position.set(0, -1.9, 0.6);
  world.add(book);

  /* ---------- Anneaux orbitaux (geometrie islamique) ---------- */
  var rings = new THREE.Group();
  for (var q = 0; q < 3; q++) {
    var tor = new THREE.Mesh(
      new THREE.TorusGeometry(3.4 + q * 0.75, 0.018, 8, weak ? 80 : 160),
      new THREE.MeshBasicMaterial({ color: q === 1 ? CYAN : GOLD, transparent: true, opacity: 0.55 - q * 0.1 })
    );
    tor.rotation.x = Math.PI / 2 + q * 0.35; tor.rotation.y = q * 0.6;
    rings.add(tor);
  }
  rings.position.y = 0.9;
  world.add(rings);

  /* Etoiles a 8 branches flottantes (deux carres) */
  var floaters = [];
  var oct = new THREE.OctahedronGeometry(0.22, 0);
  for (var f = 0; f < (weak ? 6 : 12); f++) {
    var m = new THREE.Mesh(oct, new THREE.MeshStandardMaterial({ color: f % 2 ? GOLD : CYAN, metalness: 0.8, roughness: 0.25, emissive: f % 2 ? 0x3a2800 : 0x063a3c, emissiveIntensity: 0.6 }));
    var ang2 = Math.random() * Math.PI * 2, rad = 3.6 + Math.random() * 2.6;
    m.position.set(Math.cos(ang2) * rad, (Math.random() - 0.5) * 6, Math.sin(ang2) * rad * 0.6 - 1);
    m.userData = { sp: 0.3 + Math.random() * 0.6, ph: Math.random() * 6.28, y0: m.position.y };
    floaters.push(m); world.add(m);
  }

  /* ---------- Particules de lumiere doree ---------- */
  var N = weak ? 260 : 700;
  var pg = new THREE.BufferGeometry();
  var pp = new Float32Array(N * 3), pv = [];
  for (var n = 0; n < N; n++) {
    pp[n * 3] = (Math.random() - 0.5) * 22;
    pp[n * 3 + 1] = (Math.random() - 0.5) * 14;
    pp[n * 3 + 2] = (Math.random() - 0.5) * 14 - 2;
    pv.push(0.003 + Math.random() * 0.009);
  }
  pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  var sprite = (function () {
    var c = document.createElement('canvas'); c.width = c.height = 64;
    var x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,236,170,1)'); g.addColorStop(0.35, 'rgba(224,176,74,.55)'); g.addColorStop(1, 'rgba(224,176,74,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  var points = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.16, map: sprite, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(points);

  /* ---------- Placement selon l'ecran ---------- */
  function layout() {
    var w = host.clientWidth || window.innerWidth, h = host.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    var portrait = w / h < 1;
    if (portrait) { world.position.set(0, 2.4, -2); world.scale.setScalar(0.62); camera.position.z = 12; }
    else { world.position.set(w > 1100 ? 3.3 : 2.6, 0.2, 0); world.scale.setScalar(w > 1100 ? 0.95 : 0.8); camera.position.z = 11; }
  }
  layout();
  window.addEventListener('resize', layout);

  /* ---------- Boucle d'animation ---------- */
  var clock = new THREE.Clock(), running = true, scrollFade = 1;
  var tx = 0, ty = 0;

  function frame() {
    if (!running) return;
    requestAnimationFrame(frame);
    var t = clock.getElapsedTime();
    var ptr = (window.ALH && window.ALH.pointer) || { x: 0, y: 0 };

    tx += (ptr.x - tx) * 0.05; ty += (ptr.y - ty) * 0.05;
    world.rotation.y = tx * 0.35 + Math.sin(t * 0.3) * 0.12;
    world.rotation.x = ty * 0.12;
    mosque.position.y = 0.9 + Math.sin(t * 0.9) * 0.12;
    crescentPivot.rotation.y = t * 0.8;
    crescentPivot.position.y = 5.1 + Math.sin(t * 0.9 + 1) * 0.1;
    star.rotation.z = t * 0.5;
    star.position.y = 5.1 + Math.sin(t * 0.9 + 1) * 0.1;
    book.position.y = -1.9 + Math.sin(t * 0.7) * 0.08;

    /* tourne-page : 0 -> PI en 3.2 s puis pause */
    var cyc = (t % 5.2) / 3.2;
    var p = Math.min(cyc, 1), ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    turnPivot.rotation.z = ease * Math.PI;
    turning.position.y = Math.sin(ease * Math.PI) * 0.6;

    rings.rotation.y = t * 0.12; rings.rotation.z = Math.sin(t * 0.2) * 0.15;
    floaters.forEach(function (m) {
      m.rotation.x += 0.01 * m.userData.sp; m.rotation.y += 0.014 * m.userData.sp;
      m.position.y = m.userData.y0 + Math.sin(t * m.userData.sp + m.userData.ph) * 0.4;
    });
    var arr = pg.attributes.position.array;
    for (var j = 0; j < N; j++) {
      arr[j * 3 + 1] += pv[j];
      if (arr[j * 3 + 1] > 7) arr[j * 3 + 1] = -7;
    }
    pg.attributes.position.needsUpdate = true;
    goldLight.position.x = -4 + Math.sin(t * 0.6) * 2;
    cyanLight.position.y = -2 + Math.cos(t * 0.5) * 2;

    renderer.render(scene, camera);
  }

  /* Image fixe si animations reduites */
  if (reduce) { renderer.render(scene, camera); window.addEventListener('resize', function () { renderer.render(scene, camera); }); return; }

  /* Pause quand le hero n'est plus visible ou l'onglet cache */
  function setRun(v) { if (v && !running) { running = true; frame(); } else if (!v) running = false; }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { setRun(e[0].isIntersecting && !document.hidden); }, { threshold: 0.02 }).observe(host);
  }
  document.addEventListener('visibilitychange', function () { setRun(!document.hidden); });

  frame();
})();
