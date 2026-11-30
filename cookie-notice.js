/* ========================================
   COOKIE NOTICE: behavior
   Pairs with cookie-notice.css and the Webflow "Cookie Notice" component
   ([data-cookie-notice], inside the Footer component).
   Shows the notice shortly after load unless this browser closed it.
   Anything with [data-cookie-close] (the X and the Close button) closes
   it and remembers that for 365 days.
   ======================================== */

(function () {
  "use strict";

  var KEY = "svy_cookie_notice_closed";
  var DAYS = 365;
  var SHOW_DELAY = 800; // ms, so it doesn't compete with the hero

  function isClosed() {
    try {
      if (window.localStorage.getItem(KEY)) return true;
    } catch (e) {}
    return document.cookie.indexOf(KEY + "=1") > -1;
  }

  function remember() {
    try {
      window.localStorage.setItem(KEY, String(Date.now()));
    } catch (e) {}
    document.cookie =
      KEY + "=1; max-age=" + DAYS * 86400 + "; path=/; SameSite=Lax" +
      (location.protocol === "https:" ? "; Secure" : "");
  }

  function init() {
    var el = document.querySelector("[data-cookie-notice]");
    if (!el) return;

    if (isClosed()) {
      el.parentNode.removeChild(el);
      return;
    }

    /* The component lives in the Footer, which is position: relative with
       z-index: 2. That traps the notice's z-index (999) under the sticky
       sub-nav, so move it to the end of <body> to escape that stacking context. */
    if (el.parentNode !== document.body) document.body.appendChild(el);

    function close(e) {
      if (e) e.preventDefault();
      remember();
      el.classList.remove("is-visible");
      var done = function () { if (el.parentNode) el.parentNode.removeChild(el); };
      el.addEventListener("transitionend", done, { once: true });
      setTimeout(done, 600);
    }

    /* [data-cookie-close] sits on the X link and on the actions wrapper
       around the V2 button component, so match the link or button clicked */
    el.addEventListener("click", function (e) {
      var t = e.target.closest("a, button");
      if (!t || !el.contains(t)) return;
      if (t.matches("[data-cookie-close]") || t.closest("[data-cookie-close]")) close(e);
    });

    el.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close(e);
    });

    setTimeout(function () {
      requestAnimationFrame(function () { el.classList.add("is-visible"); });
    }, SHOW_DELAY);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
