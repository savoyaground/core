/* ==================================================
   BACK TO TOP  (site-wide; Webflow component "Btn: Back to Top", class .back-to-top)
   Shows the button after 500px of scroll, smooth-scrolls to the top on click,
   Enter or Space. Styles live in buttons.css (site head).
   Linked once in the site footer; the button sits in the Footer component, so every page gets it.
================================================== */
(function () {
  function init() {
    var all = document.querySelectorAll(".back-to-top");
    if (!all.length) return;
    /* One button per page: the Footer carries one site-wide, and a few pages still
       have their own copy. Keep the first, drop the rest. */
    for (var i = 1; i < all.length; i++) all[i].remove();
    var buttons = [all[0]];
    var threshold = 500;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    function toTop(e) {
      if (e) e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduce.matches ? "auto" : "smooth" });
    }

    buttons.forEach(function (btn) {
      if (btn.dataset.bttReady) return;
      btn.dataset.bttReady = "1";
      if (!btn.hasAttribute("role") && btn.tagName !== "BUTTON" && btn.tagName !== "A") btn.setAttribute("role", "button");
      if (!btn.hasAttribute("tabindex")) btn.setAttribute("tabindex", "0");
      if (!btn.getAttribute("aria-label")) btn.setAttribute("aria-label", "Back to top");
      if (btn.tagName === "IMG") btn.setAttribute("alt", "");
      btn.addEventListener("click", toTop);
      btn.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") toTop(e);
      });
    });

    var ticking = false;
    function update() {
      ticking = false;
      var show = window.scrollY > threshold;
      buttons.forEach(function (btn) { btn.classList.toggle("is-visible", show); });
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
