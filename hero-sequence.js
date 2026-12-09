/* ==========================================================
   HERO SEQUENCE (component: Hero Parallax, Home variant) · pairs with hero-sequence.css
   Plays once on load:
     notifications in (existing animation) → hold → leave bottom-up (.is-gone, 140ms apart)
     → Hero AI Glare sweep (.is-glare-go on .v2-hero-parallax).
   If the notifications aren't showing (tablet / phone), the sweep plays at its usual time.
   Reduced motion: notifications stay, no sweep.
   ========================================================== */
(function () {
  var HOLD_UNTIL = 4500;   // ms after load when the notifications start to leave
  var STAGGER = 140;       // ms between cards leaving
  var LEAVE = 700;         // exit duration

  function init() {
    var hero = document.querySelector('.v2-hero-parallax');
    if (!hero || hero.dataset.seqReady) return;
    hero.dataset.seqReady = '1';
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    hero.classList.add('is-sequenced');

    var rows = [].slice.call(hero.querySelectorAll('.hero-status-row')).filter(function (r) {
      return r.getClientRects().length > 0 && r.offsetWidth > 0;
    });
    function sweep() { hero.classList.add('is-glare-go'); }

    if (!rows.length) { setTimeout(sweep, 1500); return; }

    setTimeout(function () {
      rows.slice().reverse().forEach(function (r, k) {
        setTimeout(function () { r.classList.add('is-gone'); r.setAttribute('aria-hidden', 'true'); }, k * STAGGER);
      });
      setTimeout(sweep, (rows.length - 1) * STAGGER + LEAVE);
    }, HOLD_UNTIL);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
