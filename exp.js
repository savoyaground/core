/* ==========================================================
   THE SAVOYA EXPERIENCE (component: V2 Savoya Experience) · pairs with exp.css
   Coverflow of app screens (.exp-phone, each with data-title / data-text):
   - Infinite loop: the set is cloned once; only 5 slots show (2 each side), so the
     phone that wraps around is always in a hidden slot.
   - Prev / Next (.exp-nav.is-prev / .is-next), dots, click a side phone, drag / swipe.
   - Caption (.exp-label-title / .exp-label-text) follows the active screen.
   - Auto-advance every 4.5s (pauses on hover), starts after the scroll entrance.
   - Scroll entrance: devices fade, sharpen and rise one by one (left to right).
   ========================================================== */
(function () {
  function init(section) {
    if (section.dataset.expReady) return;
    section.dataset.expReady = '1';
    var stage = section.querySelector('.exp-stage');
    if (!stage) return;
    var real = [].slice.call(stage.querySelectorAll('.exp-phone')), m = real.length;
    if (!m) return;
    var fade = stage.querySelector('.exp-fade');
    real.forEach(function (p) {
      var c = p.cloneNode(true);
      c.setAttribute('data-clone', '');
      var im = c.querySelector('img'); if (im) { im.alt = ''; im.removeAttribute('srcset'); im.src = p.querySelector('img').currentSrc || im.src; }
      stage.insertBefore(c, fade || null);
    });
    var phones = [].slice.call(stage.querySelectorAll('.exp-phone')), n = phones.length;
    var title = section.querySelector('.exp-label-title'), text = section.querySelector('.exp-label-text');
    var dots = section.querySelector('.exp-dots');
    var prev = section.querySelector('.exp-nav.is-prev'), next = section.querySelector('.exp-nav.is-next');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var cur = Math.min(2, m - 1), timer = null, started = false, moved = false;

    var dotEls = real.map(function (p, i) {
      var d = document.createElement('button');
      d.type = 'button'; d.className = 'exp-dot';
      d.setAttribute('aria-label', 'Show ' + (p.dataset.title || 'screen ' + (i + 1)));
      d.addEventListener('click', function () { goReal(i); });
      if (dots) dots.appendChild(d);
      return d;
    });
    phones.forEach(function (p, i) { p.addEventListener('click', function () { if (!moved) go(i, true); }); });

    function off(i) { var d = ((i - cur) % n + n) % n; if (d >= n / 2) d -= n; return d; }
    function layout(drag) {
      // desktop spacing follows the device width (Webflow sizes .exp-phone per breakpoint: 282 / 320 @1440 / 380 @1920)
      var w = window.innerWidth, step = w < 768 ? 128 : w < 992 ? 190 : Math.round((phones[0].offsetWidth || 282) * 0.905);
      phones.forEach(function (p, i) {
        var d = off(i), a = Math.abs(d), x = d * step + (drag || 0);
        var sc = a === 0 ? 1 : a === 1 ? .84 : a === 2 ? .7 : .6;
        p.style.transform = 'translateX(' + x + 'px) scale(' + sc + ')';
        p.style.zIndex = 10 - a;
        p.style.opacity = a === 0 ? 1 : a === 1 ? .72 : a === 2 ? .38 : 0;
        p.style.pointerEvents = a > 2 ? 'none' : '';
        p.style.filter = a === 0 ? 'none' : 'brightness(.8) saturate(.85)';
        p.classList.toggle('is-active', a === 0);
        p.setAttribute('aria-hidden', a === 0 ? 'false' : 'true');
      });
      var r = cur % m;
      dotEls.forEach(function (d, i) { d.classList.toggle('is-active', i === r); });
      if (title) title.textContent = real[r].dataset.title || '';
      if (text) text.textContent = real[r].dataset.text || '';
    }
    function go(i, user) { cur = ((i % n) + n) % n; layout(); if (user) restart(); }
    function goReal(r) { go(Math.abs(off(r)) <= Math.abs(off(r + m)) ? r : r + m, true); }
    function restart() { clearInterval(timer); if (!reduce && started) timer = setInterval(function () { go(cur + 1); }, 7000); } // 7s per screen (was 4.5s; stakeholder ask: 2-3s slower)

    if (prev) prev.addEventListener('click', function (e) { e.preventDefault(); go(cur - 1, true); });
    if (next) next.addEventListener('click', function (e) { e.preventDefault(); go(cur + 1, true); });
    stage.addEventListener('mouseenter', function () { clearInterval(timer); });
    stage.addEventListener('mouseleave', restart);

    var sx = null, dx = 0;
    stage.addEventListener('pointerdown', function (e) { sx = e.clientX; dx = 0; moved = false; });
    stage.addEventListener('pointermove', function (e) {
      if (sx === null) return;
      dx = e.clientX - sx;
      if (Math.abs(dx) > 6) {
        if (!moved) { try { stage.setPointerCapture(e.pointerId); } catch (err) {} }
        moved = true; stage.classList.add('is-dragging'); layout(dx * .6);
      }
    });
    function end() {
      if (sx === null) return;
      sx = null; stage.classList.remove('is-dragging');
      if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1), true); else layout();
      setTimeout(function () { moved = false; }, 0);
    }
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
    stage.addEventListener('dragstart', function (e) { e.preventDefault(); });
    window.addEventListener('resize', function () { layout(); });
    layout();

    function begin() { started = true; restart(); }
    if (reduce || !('IntersectionObserver' in window)) { begin(); return; }
    stage.classList.add('is-pre');
    // capability cards follow the devices: fade, sharpen and rise one by one (exp.css: .exp-cards.is-pre / .is-in)
    var cardsWrap = section.querySelector('.exp-cards');
    var cards = cardsWrap ? [].slice.call(cardsWrap.querySelectorAll('.exp-card')) : [];
    if (cardsWrap) { cardsWrap.classList.add('is-pre'); cards.forEach(function (c, i) { c.style.setProperty('--exp-c', i); }); }
    phones.forEach(function (p, i) { var d = off(i); p.style.setProperty('--exp-i', Math.abs(d) > 2 ? 0 : d + 2); });
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      stage.classList.add('is-in'); void stage.offsetWidth; stage.classList.remove('is-pre');
      if (cardsWrap) {
        cardsWrap.classList.add('is-in'); void cardsWrap.offsetWidth; cardsWrap.classList.remove('is-pre');
        setTimeout(function () {
          cardsWrap.classList.remove('is-in');
          cards.forEach(function (c) { c.style.removeProperty('--exp-c'); });
        }, 1000 + cards.length * 140 + 1000);
      }
      setTimeout(function () {
        stage.classList.remove('is-in');
        phones.forEach(function (p) { p.style.removeProperty('--exp-i'); });
        begin();
      }, 4 * 140 + 1200);
    }, { threshold: .3 });
    io.observe(stage);
  }
  function boot() { document.querySelectorAll('[data-exp]').forEach(init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
