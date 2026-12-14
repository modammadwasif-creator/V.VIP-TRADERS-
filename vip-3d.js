/* VIP TRADERS - 3D upgrade. Use: <script src="vip-3d.js" defer></script> */
(function () {
  "use strict";
  var THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var css = document.createElement("style");
  css.textContent =
    ".vip3d-stage{pointer-events:none;width:100%;height:100%;position:relative}" +
    ".vip3d-stage canvas{display:block;width:100%!important;height:100%!important}" +
    "@media (min-width:1001px){.hero-decoration.vip3d-on{width:440px;height:480px}}" +
    "@media (max-width:700px){.hero-decoration.vip3d-on{height:340px}}" +
    ".vip3d-tilt{transition:transform .18s ease,box-shadow .18s ease;transform-style:preserve-3d;will-change:transform}" +
    ".vip3d-tilt:hover{box-shadow:0 22px 45px rgba(0,0,0,.45),0 0 0 1px rgba(212,175,55,.65)}";
  document.head.appendChild(css);

  /* ---------- 3D tilt on category + product cards ---------- */
  var CARDS = ".fx-card,.fx-cat,.product-card,.category-card,.benefit-card";
  function addTilt() {
    if (calm || !window.matchMedia("(hover: hover)").matches) return;
    document.querySelectorAll(CARDS).forEach(function (el) {
      if (el.dataset.vip3d || el.closest("nav,header,footer") || el.offsetHeight < 90) return;
      el.dataset.vip3d = "1";
      el.classList.add("vip3d-tilt");
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = "perspective(800px) rotateX(" + (-y * 12) + "deg) rotateY(" + (x * 14) + "deg) translateY(-6px)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
  }
  addTilt();
  new MutationObserver(addTilt).observe(document.body, { childList: true, subtree: true });

  /* ---------- 3D gold watch in the hero (home page) ---------- */
  var box = document.querySelector(".hero-decoration");
  if (!box) return;

  import(THREE_URL).then(function (T) {
    var renderer;
    try { renderer = new T.WebGLRenderer({ alpha: true, antialias: true }); }
    catch (e) { return; }

    var stage = document.createElement("div");
    stage.className = "vip3d-stage";
    stage.setAttribute("aria-hidden", "true");
    stage.appendChild(renderer.domElement);

    box.textContent = "";
    box.classList.add("vip3d-on");
    box.appendChild(stage);

    var scene = new T.Scene();
    var camera = new T.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.z = 10;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

    var gold = new T.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.85, roughness: 0.28, emissive: 0x2a1f05 });
    var black = new T.MeshStandardMaterial({ color: 0x0c0c0e, metalness: 0.4, roughness: 0.35 });
    var white = new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0x444444 });
    var watch = new T.Group();
    function add(geo, mat, x, y, z, parent) {
      var m = new T.Mesh(geo, mat);
      m.position.set(x || 0, y || 0, z || 0);
      (parent || watch).add(m);
      return m;
    }
    add(new T.CylinderGeometry(1.6, 1.6, 0.45, 72), gold).rotation.x = Math.PI / 2;
    add(new T.CircleGeometry(1.42, 72), black, 0, 0, 0.231);
    add(new T.TorusGeometry(1.5, 0.11, 20, 90), gold, 0, 0, 0.25);
    for (var i = 0; i < 12; i++) {
      var a = (i / 12) * Math.PI * 2;
      var tick = add(new T.BoxGeometry(0.06, i % 3 ? 0.14 : 0.28, 0.04), i % 3 ? gold : white,
        Math.sin(a) * 1.18, Math.cos(a) * 1.18, 0.26);
      tick.rotation.z = -a;
    }
    function hand(len, w, z, mat) {
      var pivot = new T.Group();
      watch.add(pivot);
      add(new T.BoxGeometry(w, len, 0.03), mat, 0, len / 2 - 0.1, z, pivot);
      return pivot;
    }
    var hh = hand(0.75, 0.1, 0.29, white), mm = hand(1.1, 0.07, 0.33, white), ss = hand(1.25, 0.025, 0.37, gold);
    add(new T.SphereGeometry(0.09, 24, 24), gold, 0, 0, 0.38);
    add(new T.CylinderGeometry(0.17, 0.17, 0.3, 24), gold, 1.72, 0, 0).rotation.z = Math.PI / 2;
    [1, -1].forEach(function (d) {
      for (var k = 0; k < 6; k++) {
        var link = add(new T.BoxGeometry(1.25 - k * 0.04, 0.34, 0.2), k % 2 ? black : gold,
          0, d * (1.7 + k * 0.33), -k * k * 0.055);
        link.rotation.x = -d * k * 0.11;
      }
    });
    scene.add(watch);

    var pos = new Float32Array(600);
    for (var p = 0; p < 600; p++) pos[p] = (Math.random() - 0.5) * 11;
    var dustGeo = new T.BufferGeometry();
    dustGeo.setAttribute("position", new T.BufferAttribute(pos, 3));
    var dust = new T.Points(dustGeo, new T.PointsMaterial({ color: 0xd4af37, size: 0.045, transparent: true, opacity: 0.7 }));
    scene.add(dust);

    scene.add(new T.HemisphereLight(0xffffff, 0x3a2c0a, 1.6));
    [[0xffffff, 3, 4, 5, 6], [0xffd36b, 2.5, -6, 1, 3], [0xffffff, 2, 0, -4, 4]].forEach(function (l) {
      var light = new T.DirectionalLight(l[0], l[1]);
      light.position.set(l[2], l[3], l[4]);
      scene.add(light);
    });

    var mx = 0, my = 0;
    addEventListener("pointermove", function (e) {
      mx = e.clientX / innerWidth - 0.5;
      my = e.clientY / innerHeight - 0.5;
    }, { passive: true });

    function resize() {
      var w = stage.clientWidth || 300, h = stage.clientHeight || 300;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = Math.max(12, 8 / camera.aspect);
      camera.updateProjectionMatrix();
    }
    resize();
    addEventListener("resize", resize);

    var visible = true;
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(stage);

    function frame(t) {
      if (visible) {
        var now = new Date(), s = now.getSeconds() + now.getMilliseconds() / 1000;
        var m = now.getMinutes() + s / 60, h = (now.getHours() % 12) + m / 60;
        ss.rotation.z = -s / 60 * Math.PI * 2;
        mm.rotation.z = -m / 60 * Math.PI * 2;
        hh.rotation.z = -h / 12 * Math.PI * 2;
        var time = calm ? 0 : t / 1000;
        watch.rotation.y = Math.sin(time * 0.6) * 0.55 + mx * 0.8;
        watch.rotation.x = -0.15 + my * 0.5;
        watch.position.y = Math.sin(time * 1.2) * 0.12;
        dust.rotation.y = time * 0.05;
        renderer.render(scene, camera);
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }).catch(function (e) { console.warn("VIP 3D failed to load:", e); });
})();
