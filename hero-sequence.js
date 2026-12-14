/* ==========================================================
   HERO SEQUENCE (component: Hero Parallax, Home variant) · pairs with hero-sequence.css
   Plays once on load:
     notifications in top-down (.is-in, 240ms apart) → hold → leave bottom-up (.is-gone, 200ms apart)
     → Hero AI Glare sweep (.is-glare-go on .v2-hero-parallax).
   If the notifications aren't showing (tablet / phone), the sweep plays at its usual time.
   Reduced motion: notifications stay, no sweep.
   ========================================================== */
(function () {
  var ENTER_AT = 1000;     // ms after load when the first notification comes in (with the card fade)
  var ENTER_STAGGER = 240; // ms between cards coming in
  var HOLD_UNTIL = 4800;   // ms after load when the notifications start to leave
  var STAGGER = 200;       // ms between cards leaving
  var LEAVE = 700;         // exit duration

  function init() {
    var hero = document.querySelector('.v2-hero-parallax');
    if (!hero || hero.dataset.seqReady) return;
    hero.dataset.seqReady = '1';
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    hero.classList.add('is-sequenced');

    var allRows = [].slice.call(hero.querySelectorAll('.hero-status-row'));
    var rows = allRows.filter(function (r) {
      return r.getClientRects().length > 0 && r.offsetWidth > 0;
    });
    function sweep() { hero.classList.add('is-glare-go'); }

    // cards not on screen now (tablet / phone) skip the entrance, so they show if the window grows
    allRows.forEach(function (r) { if (rows.indexOf(r) < 0) r.classList.add('is-in'); });
    if (!rows.length) { setTimeout(sweep, 1500); return; }

    rows.forEach(function (r, k) {
      setTimeout(function () { r.classList.add('is-in'); }, ENTER_AT + k * ENTER_STAGGER);
    });

    setTimeout(function () {
      rows.slice().reverse().forEach(function (r, k) {
        setTimeout(function () { r.classList.add('is-gone'); r.setAttribute('aria-hidden', 'true'); }, k * STAGGER);
      });
      setTimeout(sweep, (rows.length - 1) * STAGGER + LEAVE);
    }, HOLD_UNTIL);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

/* Hero copy character fade (Dec 14): split the paragraph after the hero headline into characters
   (hero-sequence.css fades them in after the headline). Words stay unbroken; screen readers get the plain text. */
(function () {
  function split(p) {
    if (p.dataset.cf) return;
    p.dataset.cf = '1';
    var txt = p.textContent.replace(/\s+/g, ' ').trim(), i = 0;
    p.textContent = '';
    var sr = document.createElement('span'); sr.className = 'cf-sr'; sr.textContent = txt; p.appendChild(sr);
    txt.split(' ').forEach(function (word, k) {
      if (k) p.appendChild(document.createTextNode(' '));
      var w = document.createElement('span'); w.className = 'cf-w'; w.setAttribute('aria-hidden', 'true');
      Array.from(word).forEach(function (ch) {
        var s = document.createElement('span'); s.className = 'cf'; s.style.setProperty('--i', i++); s.textContent = ch; w.appendChild(s);
      });
      p.appendChild(w);
    });
    p.classList.add('char-fade-host');
  }
  function init() { document.querySelectorAll('.v2-hero-parallax .heading-1-v2 ~ p').forEach(split); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
