/* VIP-TRADERS wow: intro loader, hover zoom, quick-view popup, counters, scroll effects */
(function () {
  if (typeof VIP_PRODUCTS === "undefined") return;
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
  var esc = function (v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var rs = function (n) { return n > 0 ? "Rs. " + Number(n).toLocaleString("en-PK") : "Price coming soon"; };

  /* 1. intro loader with percentage (once per visit) */
  var home = !!document.querySelector("#fxGrid");
  if (home && !still && !sessionStorage.getItem("vip_wow")) {
    sessionStorage.setItem("vip_wow", "1");
    var intro = el("div", "wow-intro", '<i class="l"></i><i class="r"></i><div><span class="wow-rings"><b>VIP</b></span><h2>TRADERS</h2><strong>0%</strong><u><s></s></u></div>');
    document.body.appendChild(intro);
    document.documentElement.classList.add("wow-lock");
    var start = performance.now();
    (function tick(t) {
      var k = Math.min((t - start) / 2000, 1), pct = Math.max(0, Math.round(k * 100));
      intro.querySelector("strong").textContent = pct + "%";
      intro.querySelector("s").style.width = pct + "%";
      if (k < 1) return requestAnimationFrame(tick);
      intro.classList.add("open");
      document.documentElement.classList.remove("wow-lock");
      setTimeout(function () { intro.remove(); }, 1100);
    })(start);
  }

  /* 2. zoom where the mouse is */
  document.addEventListener("pointermove", function (e) {
    var box = e.target.closest(".fx-photo,.product-image-wrap,.main-product-image-wrap,.wow-stage");
    if (!box || e.pointerType !== "mouse") return;
    var r = box.getBoundingClientRect();
    box.style.setProperty("--zx", (e.clientX - r.left) / r.width * 100 + "%");
    box.style.setProperty("--zy", (e.clientY - r.top) / r.height * 100 + "%");
  }, { passive: true });

  /* 3. quick-view popup */
  var modal = null, lastFocus = null;
  function close() {
    if (!modal) return;
    var m = modal; modal = null;
    m.classList.remove("show");
    document.documentElement.classList.remove("wow-lock");
    setTimeout(function () { m.remove(); }, 350);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  function open(p) {
    close();
    lastFocus = document.activeElement;
    var m = modal = el("div", "wow-modal", '<div class="wow-box" role="dialog" aria-modal="true" tabindex="-1"><button type="button" class="wow-x" aria-label="Close">✕</button><div class="wow-spin"><i></i><p>Loading...</p></div></div>');
    document.body.appendChild(m);
    document.documentElement.classList.add("wow-lock");
    requestAnimationFrame(function () { m.classList.add("show"); });
    m.querySelector(".wow-box").focus();
    m.addEventListener("click", function (e) { if (e.target === m || e.target.closest(".wow-x")) close(); });

    var photos = (p.images || []).map(vipNormalizeImagePath).filter(Boolean), chosen = 0;
    var first = new Image(), done = false;
    function fill() {
      if (done || modal !== m) return;
      done = true;
      var variant = getVIPProductVariants(p)[0];
      var text = String(p.description || "").split("\n").map(function (l) { return l.trim(); }).filter(Boolean).join("\n");
      var body = el("div", "wow-body",
        '<div><div class="wow-stage"><img alt="' + esc(p.name) + '" src="' + esc(photos[0]) + '"></div><div class="wow-thumbs">' +
        photos.map(function (s, i) { return '<button type="button" style="--i:' + i + '" data-i="' + i + '" aria-label="Color / design ' + (i + 1) + '"><img loading="lazy" alt="" src="' + esc(s) + '"></button>'; }).join("") +
        '</div></div><div class="wow-info"><small>' + esc(p.category === "gadjets" ? "Gadgets" : p.category) + "</small><h2>" + esc(p.name) + "</h2>" +
        '<p class="wow-price">' + rs(p.price) + (p.oldPrice > p.price ? " <del>" + rs(p.oldPrice) + "</del> <em>Save " + rs(p.oldPrice - p.price) + "</em>" : "") + "</p>" +
        '<p class="wow-pick"></p><p class="wow-desc">' + esc(text) + "</p><ul>" +
        (p.features || []).concat("Cash on Delivery").map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul>" +
        (p.inStock === false ? "<p><b>Out of Stock</b></p>" : '<button type="button" class="wow-add">Add to Cart</button>') +
        '<a class="wow-wa" target="_blank" rel="noopener noreferrer">WhatsApp Order</a>' +
        '<a class="wow-full" data-full href="product.html?id=' + encodeURIComponent(p.id) + '">View full page →</a></div>');
      m.querySelector(".wow-spin").remove();
      m.querySelector(".wow-box").appendChild(body);
      var big = body.querySelector(".wow-stage img"), thumbs = body.querySelectorAll(".wow-thumbs button");
      function pick(i) {
        chosen = i;
        big.src = photos[i];
        if (!still) big.animate([{ opacity: 0, transform: "scale(1.15)" }, { opacity: 1, transform: "none" }], 400);
        thumbs.forEach(function (b, n) { b.classList.toggle("on", n === i); });
        body.querySelector(".wow-pick").textContent = "Color / Design " + (i + 1) + " of " + photos.length;
        body.querySelector(".wow-wa").href = "https://wa.me/923322100970?text=" + encodeURIComponent(
          "Hello, I would like to order this product:\n" + p.name + " (" + p.id + ")\nColor / Design: " + (i + 1));
      }
      pick(0);
      body.addEventListener("click", function (e) {
        var t = e.target.closest(".wow-thumbs button"), add = e.target.closest(".wow-add");
        if (t) pick(Number(t.dataset.i));
        if (e.target === big) big.parentNode.classList.toggle("zoomed");
        if (!add) return;
        var cart;
        try { cart = JSON.parse(localStorage.getItem("vip_traders_cart") || "[]"); } catch (x) { cart = []; }
        var item = cart.filter(function (x) { return x.id === p.id && String(x.variantId) === String(variant.id); })[0];
        if (item) { item.quantity = Number(item.quantity || 1) + 1; item.selectedImage = photos[chosen]; }
        else cart.push({ id: p.id, quantity: 1, variantId: variant.id, variantName: variant.name, selectedImage: photos[chosen], unitPrice: Number(variant.price || p.price) });
        localStorage.setItem("vip_traders_cart", JSON.stringify(cart));
        var count = document.querySelector("#cartCount");
        if (count) count.textContent = cart.reduce(function (s, x) { return s + Number(x.quantity || 1); }, 0);
        if (window.fxFly) window.fxFly(big);
        add.textContent = "✓ Added to cart";
        setTimeout(function () { add.textContent = "Add to Cart"; }, 1500);
      });
    }
    var shown = performance.now();
    var ready = function () { setTimeout(fill, Math.max(0, 600 - (performance.now() - shown))); };
    first.onload = first.onerror = ready;
    first.src = photos[0] || "";
    setTimeout(fill, 4000);
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="product.html?id="]');
    if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || a.hasAttribute("data-full")) return;
    var p = getProductById(new URL(a.href).searchParams.get("id"));
    if (!p) return;
    e.preventDefault();
    open(p);
  });
  addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });

  if (!home) return;

  /* 4. animated figures (real numbers from the product list) */
  var photosTotal = VIP_PRODUCTS.reduce(function (s, p) { return s + (p.images || []).length; }, 0);
  var cats = VIP_PRODUCTS.map(function (p) { return p.category; }).filter(function (c, i, a) { return a.indexOf(c) === i; }).length;
  var best = Math.max.apply(null, VIP_PRODUCTS.map(function (p) { return p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0; }));
  var stats = el("section", "wow-stats", [[VIP_PRODUCTS.length, "", "Products"], [photosTotal, "", "Product Photos"], [cats, "", "Categories"], [best, "%", "Max Discount"]]
    .map(function (s) { return '<div class="fx-reveal"><b data-to="' + s[0] + '" data-suffix="' + s[1] + '">0' + s[1] + "</b><span>" + s[2] + "</span></div>"; }).join(""));
  document.querySelector(".fx-marquee").after(stats);
  var counter = new IntersectionObserver(function (list) {
    list.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var b = entry.target, to = Number(b.dataset.to), t0 = performance.now();
      (function run(t) {
        var k = Math.min(Math.max((t - t0) / 1400, 0), 1);
        b.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))) + b.dataset.suffix;
        if (k < 1) requestAnimationFrame(run);
      })(t0);
    });
  }, { threshold: 0.6 });
  stats.querySelectorAll("b").forEach(function (b) { counter.observe(b); });

  /* 5. headings come word by word; hero parallax */
  document.querySelectorAll(".section-heading h2").forEach(function (h) {
    h.innerHTML = h.textContent.split(" ").map(function (w, i) { return '<span class="wow-word" style="--i:' + i + '">' + esc(w) + "</span>"; }).join(" ");
  });
  var hero = document.querySelector(".hero-content"), art = document.querySelector(".hero-decoration");
  if (!still && hero) addEventListener("scroll", function () {
    if (scrollY > innerHeight * 1.3) return;
    hero.style.translate = "0 " + scrollY * 0.25 + "px";
    hero.style.opacity = Math.max(0, 1 - scrollY / 650);
    art.style.scale = 1 + Math.min(scrollY, 600) / 2000;
  }, { passive: true });
})();
