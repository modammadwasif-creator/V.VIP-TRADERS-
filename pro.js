/* VIP-TRADERS pro: side cart, wishlist, instant search, dark mode, recently viewed */
(function () {
  var actions = document.querySelector(".header-actions");
  if (!actions || typeof VIP_PRODUCTS === "undefined") return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
  var esc = function (v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var rs = function (n) { return "Rs. " + Number(n || 0).toLocaleString("en-PK"); };
  var read = function (k) { try { var v = JSON.parse(localStorage.getItem(k) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  var write = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var CART = "vip_traders_cart", WISH = "vip_wishlist", SEEN = "vip_recent", THEME = "vip_theme";
  var photo = function (p, s) { return esc(vipNormalizeImagePath(s || (p.images || [])[0] || "")); };
  var url = function (id) { return "product.html?id=" + encodeURIComponent(id); };
  var idOf = function (a) { return a && new URL(a.href, location.href).searchParams.get("id"); };

  /* header buttons */
  var button = function (cls, label, text) {
    var b = el("button", "pro-icon " + cls, text); b.type = "button"; b.setAttribute("aria-label", label); actions.prepend(b); return b;
  };
  var themeBtn = button("pro-theme", "Dark mode", "🌙");
  var wishBtn = button("pro-wishbtn", "Wishlist", "♡<i>0</i>");
  var searchBtn = button("pro-searchbtn", "Search", "🔍");

  function theme(dark) {
    document.documentElement.classList.toggle("pro-dark", dark);
    themeBtn.textContent = dark ? "☀️" : "🌙";
  }
  theme(localStorage.getItem(THEME) === "dark");
  themeBtn.onclick = function () {
    var dark = !document.documentElement.classList.contains("pro-dark");
    theme(dark); localStorage.setItem(THEME, dark ? "dark" : "light");
  };

  /* drawer (cart + wishlist) */
  var shade = el("div", "pro-shade"), drawer = el("aside", "pro-drawer"), mode = "cart";
  drawer.setAttribute("aria-label", "Cart and wishlist");
  document.body.append(shade, drawer);
  function counts() {
    var n = read(CART).reduce(function (s, x) { return s + Number(x.quantity || 1); }, 0);
    if ($("#cartCount")) $("#cartCount").textContent = n;
    $("i", wishBtn).textContent = read(WISH).length;
  }
  function row(p, image, extra) {
    return '<div class="pro-row"><img alt="" src="' + photo(p, image) + '"><div><a data-full href="' + url(p.id) + '">' + esc(p.name) + "</a>" + extra + "</div></div>";
  }
  function draw() {
    var html = "", total = 0;
    if (mode === "cart") {
      read(CART).forEach(function (item, i) {
        var p = getProductById(item.id);
        if (!p) return;
        var price = Number(item.unitPrice || p.price);
        total += price * Number(item.quantity || 1);
        html += row(p, item.selectedImage, "<b>" + rs(price) + '</b><span class="pro-qty"><button type="button" data-q="-1" data-i="' + i + '" aria-label="Decrease quantity">−</button>' +
          Number(item.quantity || 1) + '<button type="button" data-q="1" data-i="' + i + '" aria-label="Increase quantity">+</button><button type="button" data-del="' + i + '">Remove</button></span>');
      });
    } else {
      read(WISH).forEach(function (id) {
        var p = getProductById(id);
        if (p) html += row(p, "", "<b>" + rs(p.price) + '</b><span class="pro-qty"><button type="button" data-unwish="' + esc(p.id) + '">Remove</button></span>');
      });
    }
    drawer.innerHTML = '<header><h3>' + (mode === "cart" ? "🛍️ Your Cart" : "♥ Wishlist") + '</h3><button type="button" class="pro-close" aria-label="Close">✕</button></header><div class="pro-list">' +
      (html || '<p class="pro-empty">Nothing here yet.</p>') + "</div>" +
      (mode === "cart" && html ? "<footer><p>Subtotal <b>" + rs(total) + '</b></p><a href="checkout.html" class="pro-go">Checkout →</a><a href="cart.html">View full cart</a></footer>' : "");
    counts();
  }
  function show(m) { mode = m; draw(); drawer.classList.add("open"); shade.classList.add("open"); $(".pro-close", drawer).focus({ preventScroll: true }); }
  function hide() { drawer.classList.remove("open"); shade.classList.remove("open"); }
  shade.onclick = hide;
  wishBtn.onclick = function () { show("wish"); };
  drawer.addEventListener("click", function (e) {
    var t = e.target, cart = read(CART);
    if (t.closest(".pro-close")) return hide();
    if (t.dataset.q) { var x = cart[t.dataset.i]; x.quantity = Math.max(1, Number(x.quantity || 1) + Number(t.dataset.q)); write(CART, cart); draw(); }
    else if (t.dataset.del) { cart.splice(Number(t.dataset.del), 1); write(CART, cart); draw(); }
    else if (t.dataset.unwish) { write(WISH, read(WISH).filter(function (i) { return i !== t.dataset.unwish; })); draw(); hearts(true); }
  });
  var cartLink = $(".cart-button");
  if (cartLink && !/(cart|checkout)(\.html)?$/.test(location.pathname)) cartLink.addEventListener("click", function (e) { e.preventDefault(); show("cart"); });

  /* hearts on every product card */
  function hearts(refresh) {
    var wish = read(WISH);
    document.querySelectorAll("div.fx-card, article.fx-card, article.product-card").forEach(function (card) {
      var heart = $(".pro-heart", card);
      if (heart && refresh !== true) return;
      var id = idOf($('a[href^="product.html?id="]', card));
      if (!id) return;
      if (!heart) {
        heart = el("button", "pro-heart"); heart.type = "button"; heart.setAttribute("aria-label", "Add to wishlist"); card.appendChild(heart);
        heart.onclick = function () {
          var list = read(WISH), at = list.indexOf(id);
          if (at < 0) list.push(id); else list.splice(at, 1);
          write(WISH, list); hearts(true); counts();
          heart.animate([{ transform: "scale(1)" }, { transform: "scale(1.5)" }, { transform: "scale(1)" }], 350);
        };
      }
      var on = wish.indexOf(id) > -1;
      heart.textContent = on ? "♥" : "♡"; heart.classList.toggle("on", on);
    });
  }
  hearts();
  new MutationObserver(function () { hearts(); }).observe(document.body, { childList: true, subtree: true });

  /* instant search: button or Ctrl+K */
  var search = el("div", "pro-search", '<div><input type="search" placeholder="Type a product name..." aria-label="Search products"><div class="pro-results"></div></div>');
  document.body.appendChild(search);
  var input = $("input", search), results = $(".pro-results", search);
  function find() {
    var words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    var list = VIP_PRODUCTS.filter(function (p) {
      var text = (p.name + " " + p.category + (p.category === "gadjets" ? " gadgets power bank" : "")).toLowerCase();
      return words.every(function (w) { return text.indexOf(w) > -1; });
    }).slice(0, 8);
    results.innerHTML = list.map(function (p) { return row(p, "", "<b>" + rs(p.price) + "</b>"); }).join("") || '<p class="pro-empty">No products found.</p>';
  }
  function openSearch() { hide(); search.classList.add("open"); find(); setTimeout(function () { input.focus(); }, 50); }
  searchBtn.onclick = openSearch;
  input.oninput = find;
  search.onclick = function (e) { if (e.target === search) search.classList.remove("open"); };
  addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openSearch(); }
    if (e.key === "Escape") { hide(); search.classList.remove("open"); }
  });

  /* recently viewed */
  function remember(id) {
    if (!id || !getProductById(id)) return;
    write(SEEN, [id].concat(read(SEEN).filter(function (i) { return i !== id; })).slice(0, 8));
  }
  document.addEventListener("click", function (e) { remember(idOf(e.target.closest('a[href^="product.html?id="]'))); }, true);
  var here = new URLSearchParams(location.search).get("id");
  var host = $("#fxGrid") ? $("#allProducts") : $(".product-details-section");
  var seen = read(SEEN).filter(function (i) { return i !== here && getProductById(i); });
  if (host && seen.length) {
    var strip = el("section", "pro-recent", "<h2>Recently Viewed</h2><div>" + seen.map(function (i) {
      var p = getProductById(i);
      return '<a href="' + url(p.id) + '"><img loading="lazy" alt="' + esc(p.name) + '" src="' + photo(p) + '"><span>' + esc(p.name) + "</span><b>" + rs(p.price) + "</b></a>";
    }).join("") + "</div>");
    host.after(strip);
  }
  if (here) remember(here);

  /* floating WhatsApp */
  var wa = el("a", "pro-wa", "💬");
  wa.href = "https://wa.me/923322100970"; wa.target = "_blank"; wa.rel = "noopener noreferrer"; wa.setAttribute("aria-label", "WhatsApp");
  document.body.appendChild(wa);
  counts();
})();
