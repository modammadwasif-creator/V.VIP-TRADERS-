/* VIP-TRADERS home: saare products, filter, 3D ring */
(function () {
  if (typeof VIP_PRODUCTS === "undefined") return;
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var rs = function (n) { return n > 0 ? "Rs. " + Number(n).toLocaleString("en-PK") : "Price coming soon"; };
  var LABEL = { "gadjets": "Gadgets", "watches": "Men Watches" };
  var label = function (c) { return LABEL[c.toLowerCase()] || c; };
  var img = function (p, i) { return esc(vipNormalizeImagePath((p.images || [])[i || 0] || "")); };
  var off = function (p) { return p.oldPrice > p.price && p.price > 0 ? Math.round((1 - p.price / p.oldPrice) * 100) : 0; };
  var link = function (p) { return "product.html?id=" + encodeURIComponent(p.id); };
  var all = VIP_PRODUCTS, cats = [], current = "All";
  all.forEach(function (p) { if (cats.indexOf(p.category) < 0) cats.push(p.category); });

  $('[data-count="products"]').textContent = all.length;
  var words = cats.map(label).concat("Cash on Delivery", "WhatsApp Order").map(function (w) { return "<span>✦ " + esc(w) + "</span>"; }).join("");
  $("#fxMarquee").innerHTML = words + words;

  $("#fxCats").innerHTML = cats.map(function (c) {
    var list = all.filter(function (p) { return p.category === c; });
    return '<button type="button" class="fx-cat fx-reveal" data-cat="' + esc(c) + '"><img src="' + img(list[0]) + '" alt="" loading="lazy">' +
      "<span><b>" + esc(label(c)) + "</b>" + list.length + " items</span></button>";
  }).join("");

  $("#fxChips").innerHTML = ["All"].concat(cats).map(function (c) {
    return '<button type="button" data-cat="' + esc(c) + '">' + esc(label(c)) + "</button>";
  }).join("");

  function card(p, i) {
    var many = getVIPProductVariants(p).length > 1 || (p.images || []).length > 1, d = off(p), second = (p.images || []).length > 1;
    return '<article class="fx-card fx-reveal" style="--d:' + (i % 4) * 90 + 'ms">' +
      '<a class="fx-photo' + (second ? " swap" : "") + '" href="' + link(p) + '">' +
      (d ? '<em class="fx-off">-' + d + "%</em>" : "") + (p.badge ? '<em class="fx-badge">' + esc(p.badge) + "</em>" : "") +
      '<img src="' + img(p) + '" alt="' + esc(p.name) + '" loading="lazy">' +
      (second ? '<img src="' + img(p, 1) + '" alt="" loading="lazy" onerror="this.parentNode.classList.remove(\'swap\');this.remove()">' : "") +
      "</a><div class=\"fx-info\"><small>" + esc(label(p.category)) + "</small>" +
      '<h3><a href="' + link(p) + '">' + esc(p.name) + "</a></h3>" +
      "<p><strong>" + rs(p.price) + "</strong>" + (d ? " <del>" + rs(p.oldPrice) + "</del>" : "") + "</p>" +
      (p.inStock === false ? '<button type="button" disabled>Out of Stock</button>'
        : many ? '<a class="fx-buy" href="' + link(p) + '">Colors &amp; Details</a>'
        : '<button type="button" class="fx-buy" data-add="' + esc(p.id) + '">Add to Cart</button>') +
      "</div></article>";
  }

  function render() {
    var q = $("#fxSearch").value.trim().toLowerCase(), sort = $("#fxSort").value;
    var list = all.filter(function (p) {
      return (current === "All" || p.category === current) && (p.name + " " + label(p.category)).toLowerCase().indexOf(q) > -1;
    });
    if (sort === "low") list.sort(function (a, b) { return a.price - b.price; });
    if (sort === "high") list.sort(function (a, b) { return b.price - a.price; });
    if (sort === "off") list.sort(function (a, b) { return off(b) - off(a); });
    $("#fxGrid").innerHTML = list.length ? list.map(card).join("") : '<p class="fx-hint">No products found.</p>';
    $("#fxCount").textContent = list.length;
    document.querySelectorAll("#fxChips button").forEach(function (b) { b.classList.toggle("on", b.dataset.cat === current); });
    if (window.fxReveal) window.fxReveal();
  }
  $("#fxSearch").addEventListener("input", render);
  $("#fxSort").addEventListener("change", render);

  document.addEventListener("click", function (e) {
    var c = e.target.closest("[data-cat]"), a = e.target.closest("[data-add]");
    if (c) {
      current = c.dataset.cat; render();
      if (c.classList.contains("fx-cat")) $("#allProducts").scrollIntoView({ behavior: "smooth" });
    }
    if (!a) return;
    var p = getProductById(a.dataset.add), v = getVIPProductVariants(p)[0], cart;
    try { cart = JSON.parse(localStorage.getItem("vip_traders_cart") || "[]"); } catch (x) { cart = []; }
    var found = cart.filter(function (x) { return x.id === p.id && String(x.variantId) === String(v.id); })[0];
    if (found) found.quantity = Number(found.quantity || 1) + 1;
    else cart.push({ id: p.id, quantity: 1, variantId: v.id, variantName: v.name,
      selectedImage: v.image || (v.images || [])[0] || (p.images || [])[0] || "", unitPrice: Number(v.price || p.price) });
    localStorage.setItem("vip_traders_cart", JSON.stringify(cart));
    $("#cartCount").textContent = cart.reduce(function (s, x) { return s + Number(x.quantity || 1); }, 0);
    if (window.fxFly) window.fxFly(a.closest(".fx-card").querySelector("img"));
    a.textContent = "✓ Added";
    setTimeout(function () { a.textContent = "Add to Cart"; }, 1400);
  });

  /* 3D ring */
  var pick = cats.map(function (c) { return all.filter(function (p) { return p.category === c; })[0]; });
  all.forEach(function (p) {
    if (pick.length < 10 && pick.indexOf(p) < 0 && !/rolex|tissot|armani|arhani|^ap /i.test(p.name)) pick.push(p);
  });
  var ring = $("#fxRing"), step = 360 / pick.length, angle = 0, drag = null, moved = 0, seen = false;
  ring.innerHTML = pick.map(function (p, i) {
    return '<a href="' + link(p) + '" draggable="false" style="transform:rotateY(' + i * step + 'deg) translateZ(var(--r))"><img src="' + img(p) + '" alt="' + esc(p.name) + '" loading="lazy" draggable="false"></a>';
  }).join("");
  var view = ring.parentNode;
  view.addEventListener("pointerdown", function (e) { drag = e.clientX; moved = 0; });
  addEventListener("pointermove", function (e) {
    if (drag === null) return;
    angle += (e.clientX - drag) * 0.3; moved += Math.abs(e.clientX - drag); drag = e.clientX;
  });
  addEventListener("pointerup", function () { drag = null; });
  addEventListener("pointercancel", function () { drag = null; });
  view.addEventListener("click", function (e) { if (moved > 8) e.preventDefault(); }, true);
  new IntersectionObserver(function (en) { seen = en[0].isIntersecting; }).observe(view);
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  (function spin() {
    if (seen) {
      if (drag === null && !still) angle += 0.18;
      ring.style.transform = "translateZ(calc(var(--r) * -1)) rotateY(" + angle + "deg)";
    }
    requestAnimationFrame(spin);
  })();

  render();
})();
