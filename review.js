/* VIP-TRADERS reviews: summary of real reviews + customer review form (sent on WhatsApp) */
(function () {
  if (typeof VIP_REVIEWS === "undefined") return;
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
  var esc = function (v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var stars = function (n) { return "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n); };
  var n = VIP_REVIEWS.length;
  var avg = n ? VIP_REVIEWS.reduce(function (s, r) { return s + r.rating; }, 0) / n : 0;
  var summary = n ? '<div class="rv-summary"><b>' + avg.toFixed(1) + "</b><span>" + stars(Math.round(avg)) + "</span><small>" + n + " customer reviews</small></div>" : "";
  var home = document.querySelector("#fxGrid"), grid = document.querySelector("#reviewGrid"), product = document.querySelector(".product-details-section");

  if (home) {
    var sec = el("section", "rv-section", "<h2>What Our Customers Say</h2>" + summary + '<div class="rv-cards">' +
      VIP_REVIEWS.slice(-3).reverse().map(function (r) {
        return "<article><span>" + stars(r.rating) + "</span><p>" + esc(r.comment) + "</p><b>" + esc(r.customerName) + "</b><small>" + esc(r.productName) + "</small></article>";
      }).join("") + '</div><a class="rv-btn" href="reviews.html">Write your review →</a>');
    document.querySelector("#allProducts").after(sec);
  }
  if (product) {
    var link = el("a", "rv-btn", "★ Review this product");
    var p = typeof getProductById === "function" && getProductById(new URLSearchParams(location.search).get("id"));
    link.href = "reviews.html" + (p ? "?product=" + encodeURIComponent(p.name) : "") + "#write";
    var info = document.querySelector(".product-details-info");
    if (info) info.appendChild(link);
  }
  if (grid) {
    var form = el("form", "rv-form", "<h2>Write a Review</h2>" + summary +
      '<label>Your name<input name="who" required maxlength="40"></label>' +
      '<label>Product<input name="prod" required maxlength="80"></label>' +
      '<fieldset><legend>Rating</legend>' + [5, 4, 3, 2, 1].map(function (i) {
        return '<input type="radio" name="rating" id="rv' + i + '" value="' + i + '" required><label for="rv' + i + '" title="' + i + ' stars">★</label>';
      }).join("") + "</fieldset>" +
      '<label>Your experience<textarea name="text" rows="4" required maxlength="500"></textarea></label>' +
      '<button type="submit">Send on WhatsApp</button><small>Your review will appear on the website after it is checked.</small>');
    form.id = "write";
    var at = document.querySelector("footer");
    if (at) at.before(form); else document.body.appendChild(form);
    form.elements.prod.value = new URLSearchParams(location.search).get("product") || "";
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = form.elements;
      window.open("https://wa.me/923322100970?text=" + encodeURIComponent(
        "My Review\nName: " + f.who.value + "\nProduct: " + f.prod.value + "\nRating: " + f.rating.value + "/5\n" + f.text.value), "_blank");
    });
    if (location.hash === "#write") form.scrollIntoView();
  }
})();
