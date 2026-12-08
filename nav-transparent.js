/* ==========================================================
   TRANSPARENT NAV OVER THE HERO (Main Nav V2, .nc1-nav) · pairs with nav-transparent.css
   Runs only when the page has a hero (.v2-hero-parallax).
   - .is-transparent on .nc1-nav: pulls the hero up under the nav (--nc1-h = bar height).
   - .is-solid on .nc1-nav: white nav again once the page scrolls past 8px, or while the
     mega menu (.nc1-open, from nav.js) or mobile menu (.nc1-menu-open) is open.
   ========================================================== */
(function () {
  function init() {
    var nav = document.querySelector('.nc1-nav');
    if (!nav || nav.classList.contains('is-transparent')) return;
    if (!document.querySelector('.v2-hero-parallax')) return;
    var bar = nav.querySelector('.nc1-bar') || nav;

    function size() { nav.style.setProperty('--nc1-h', bar.offsetHeight + 'px'); }
    function menuOpen() {
      return nav.classList.contains('nc1-open') || nav.classList.contains('nc1-menu-open') ||
        !!document.querySelector('.nc1-menu-open');
    }
    function update() { nav.classList.toggle('is-solid', window.scrollY > 8 || menuOpen()); }

    nav.classList.add('is-transparent');
    size(); update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', size);
    if (window.ResizeObserver) new ResizeObserver(size).observe(bar);
    var mo = new MutationObserver(update);
    mo.observe(nav, { attributes: true, attributeFilter: ['class'], subtree: true });
    mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
