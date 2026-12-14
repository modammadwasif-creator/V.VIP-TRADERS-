/* VIP-TRADERS effects: loader, progress bar, scroll reveal, cursor glow, fly-to-cart */
(function () {
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var make = function (cls, html) { var d = document.createElement("div"); d.className = cls; d.innerHTML = html || ""; document.body.appendChild(d); return d; };

  var bar = make("fx-progress");
  addEventListener("scroll", function () {
    var max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = "scaleX(" + (max > 0 ? scrollY / max : 0) + ")";
  }, { passive: true });

  var io = new IntersectionObserver(function (list) {
    list.forEach(function (e) {
      if (e.intersectionRatio >= 0.08) e.target.classList.add("in");
      else if (!e.isIntersecting) e.target.classList.remove("in");
    });
  }, { threshold: [0, 0.08] });
  window.fxReveal = function () {
    document.querySelectorAll(".product-card,.benefit-card,.review-card").forEach(function (el) {
      if (!el.dataset.fx) el.classList.add("fx-reveal");
    });
    document.querySelectorAll(".fx-reveal:not([data-fx])").forEach(function (el) { el.dataset.fx = "1"; io.observe(el); });
  };
  window.fxReveal();
  new MutationObserver(window.fxReveal).observe(document.body, { childList: true, subtree: true });

  if (!still && matchMedia("(hover: hover)").matches) {
    var glow = make("fx-glow");
    addEventListener("pointermove", function (e) { glow.style.transform = "translate(" + e.clientX + "px," + e.clientY + "px)"; }, { passive: true });
  }

  window.fxFly = function (image) {
    var cart = document.querySelector(".cart-button");
    if (still || !image || !cart || !image.animate) return;
    var a = image.getBoundingClientRect(), b = cart.getBoundingClientRect(), c = image.cloneNode();
    c.className = "fx-fly";
    c.style.cssText = "left:" + a.left + "px;top:" + a.top + "px;width:" + a.width + "px;height:" + a.height + "px";
    document.body.appendChild(c);
    c.animate([{ transform: "none", opacity: 1 },
      { transform: "translate(" + (b.left + b.width / 2 - a.left - a.width / 2) + "px," + (b.top - a.top - a.height / 2) + "px) scale(.08) rotate(25deg)", opacity: 0.4 }],
      { duration: 800, easing: "cubic-bezier(.5,-.2,.7,1)" }).onfinish = function () {
      c.remove();
      cart.animate([{ transform: "scale(1)" }, { transform: "scale(1.2)" }, { transform: "scale(1)" }], 350);
    };
  };
})();
