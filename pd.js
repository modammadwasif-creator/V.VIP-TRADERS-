/* VIP-TRADERS product page: colors, full details, zoom, related */
document.addEventListener("DOMContentLoaded", function () {
  if (typeof getProductById !== "function") return;
  var p = getProductById(new URLSearchParams(location.search).get("id"));
  var info = document.querySelector(".product-details-info"), thumbs = document.querySelector("#productThumbnails");
  if (!p || !info || !thumbs) return;
  var el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  var rs = function (n) { return "Rs. " + Number(n).toLocaleString("en-PK"); };
  var total = (p.images || []).length, main = document.querySelector("#mainProductImage");

  /* colors */
  var head = el("h3", "pd-colors-title", "Colors / Designs (" + total + ") - select your favourite");
  var chosen = el("p", "pd-chosen");
  if (total > 1) {
    thumbs.before(head); thumbs.after(chosen);
    var control = document.querySelector("#productVariantControl");
    if (control && getVIPProductVariants(p).length < 2) control.remove();
  }
  function current() {
    var a = thumbs.querySelector(".active");
    return a ? Number(a.dataset.imageIndex) + 1 : 1;
  }
  function sync() { chosen.textContent = "✓ Selected: Color / Design " + current() + " of " + total; }
  new MutationObserver(sync).observe(thumbs, { childList: true });
  sync();

  /* description with line breaks */
  var desc = document.querySelector("#productDescription");
  desc.textContent = String(p.description || "").split("\n").map(function (l) { return l.trim(); }).join("\n").replace(/\n{2,}/g, "\n").trim();

  /* full details */
  var box = el("div", "pd-details");
  box.appendChild(el("h3", "", "Complete Details"));
  if ((p.features || []).length) {
    var ul = el("ul");
    p.features.forEach(function (f) { ul.appendChild(el("li", "", f)); });
    box.appendChild(ul);
  }
  var table = el("dl");
  [["Category", p.category === "gadjets" ? "Gadgets" : p.category],
   ["Price", p.price > 0 ? rs(p.price) : "Price coming soon"],
   ["You Save", p.oldPrice > p.price ? rs(p.oldPrice - p.price) : ""],
   ["Availability", p.inStock === false ? "Out of Stock" : "In Stock"],
   ["Delivery", p.delivery || "Charges will be confirmed on WhatsApp"],
   ["Payment", p.paymentMethod || "Cash on Delivery"],
   ["Product Code", p.id.toUpperCase()]].forEach(function (row) {
    if (!row[1]) return;
    table.appendChild(el("dt", "", row[0])); table.appendChild(el("dd", "", String(row[1])));
  });
  box.appendChild(table);
  var note = info.querySelector(".product-delivery-note");
  info.insertBefore(box, note);

  var wa = el("button", "pd-wa", "💬 Ask on WhatsApp"); wa.type = "button";
  wa.onclick = function () {
    var text = "Hello, I would like to order this product:\n" + p.name + " (" + p.id + ")\nColor / Design: " + current() + "\n" + location.href;
    window.open("https://wa.me/923322100970?text=" + encodeURIComponent(text), "_blank");
  };
  info.insertBefore(wa, box);

  /* zoom */
  main.style.cursor = "zoom-in";
  main.addEventListener("click", function () {
    var z = el("div", "pd-zoom"), img = el("img");
    img.src = main.src; img.alt = main.alt; z.appendChild(img);
    z.onclick = function () { z.remove(); };
    document.body.appendChild(z);
  });

  /* related */
  var rel = VIP_PRODUCTS.filter(function (x) { return x.category === p.category && x.id !== p.id; }).slice(0, 4);
  if (rel.length) {
    var sec = el("div", "pd-related"), grid = el("div", "fx-grid");
    sec.appendChild(el("h2", "", "You May Also Like"));
    rel.forEach(function (x) {
      var a = el("a", "fx-card"), ph = el("span", "fx-photo"), img = el("img"), t = el("span", "fx-info");
      a.href = "product.html?id=" + encodeURIComponent(x.id);
      img.src = vipNormalizeImagePath(x.images[0]); img.alt = x.name; img.loading = "lazy";
      ph.appendChild(img); t.appendChild(el("b", "", x.name)); t.appendChild(el("span", "", x.price > 0 ? rs(x.price) : ""));
      a.appendChild(ph); a.appendChild(t); grid.appendChild(a);
    });
    sec.appendChild(grid);
    document.querySelector(".product-details-section").appendChild(sec);
  }
});
