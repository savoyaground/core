/* ==========================================================
   BEHIND THE SCENES ("What happens after you book") · bts.js
   [data-bts="path"] (V2 Behind the Scenes): autoplay walks steps 01-07, then 08 Trip complete
     (route draws, car drives A to B). Click / Enter on a step jumps to it. Pause button.
   [data-bts="road"] (V2 Behind the Scenes Road): see the ROAD block below.
   Both: the role pills at the top light the matching pills below with the master .glow-card halo
   (core cards.css). Click again to clear.
   Styling lives on the Webflow classes (bts-*) and in bts.css.
   ========================================================== */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $$(root, s) { return Array.prototype.slice.call(root.querySelectorAll(s)); }

  /* role filter (both variants) */
  function roles(root, legendSel, poolSel) {
    var leg = root.querySelector(legendSel); if (!leg) return;
    var top = $$(leg, '.bts-who'), pills = $$(root, poolSel), pick = null;
    var name = function (w) { return w.getAttribute('data-role') || ''; };
    top.concat(pills).forEach(function (w) { w.classList.add('glow-card'); });
    var pool = pills.length ? pills[0].closest('.bts-flow, .bts-trip') : null;
    function set(n) {
      pick = n === pick ? null : n;
      top.forEach(function (w) { var on = name(w) === pick; w.classList.toggle('is-lit', on); w.setAttribute('aria-pressed', on); });
      pills.forEach(function (w) { w.classList.toggle('is-lit', name(w) === pick); });
      leg.classList.toggle('has-pick', !!pick); if (pool) pool.classList.toggle('has-pick', !!pick);
    }
    top.forEach(function (w) {
      w.setAttribute('role', 'button'); w.setAttribute('tabindex', '0'); w.setAttribute('aria-pressed', 'false');
      w.addEventListener('click', function () { set(name(w)); });
      w.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(name(w)); } });
    });
  }

  /* PATH */
  function path(root) {
    root.classList.add('is-js');
    var all = $$(root, '.bts-step').sort(function (a, b) { return a.getAttribute('data-step') - b.getAttribute('data-step'); });
    var tc = root.querySelector('.bts-tc'); if (tc) all.push(tc);
    var cur = -1, timer = null, paused = false, started = false, DWELL = 4200, LAST = 7000;
    function carRun() {
      var svg = $$(root, '.bts-tmap').filter(function (m) { return getComputedStyle(m).display !== 'none'; })[0]; if (!svg) return;
      var p = svg.querySelector('.bts-rt'), car = svg.querySelector('.bts-tcar'), L = p.getTotalLength(), t0 = null, dur = 2400, delay = 300;
      car.style.opacity = 1;
      requestAnimationFrame(function step(t) {
        if (!t0) t0 = t;
        var k = Math.min(1, Math.max(0, (t - t0 - delay) / dur)); k = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        var pt = p.getPointAtLength(L * k); car.setAttribute('cx', pt.x); car.setAttribute('cy', pt.y);
        if (k >= 1) car.style.opacity = 0;
        if (t - t0 < dur + delay + 50) requestAnimationFrame(step);
      });
    }
    function show(i) {
      var was = cur; cur = i;
      all.forEach(function (el, k) { el.classList.toggle('is-on', k === i); el.classList.toggle('is-passed', k < i); });
      if (tc && all[i] === tc && was !== i && !reduce) carRun();
    }
    function schedule() {
      clearTimeout(timer); if (paused || reduce || !started) return;
      timer = setTimeout(function () { show((cur + 1) % all.length); schedule(); }, cur === all.length - 1 ? LAST : DWELL);
    }
    function begin() {
      root.classList.add('is-in'); if (started) return; started = true;
      setTimeout(function () { if (cur < 0) show(0); schedule(); }, reduce ? 0 : 1700);
    }
    all.forEach(function (el, k) {
      function go(e) { if (e.target.closest('.bts-who') && e.target.closest('.bts-legend')) return; started = true; show(k); schedule(); }
      el.addEventListener('click', go);
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(e); } });
    });
    var ctrl = root.querySelector('.bts-ctrl');
    if (ctrl) { ctrl.setAttribute('role', 'button'); ctrl.removeAttribute('href'); }
    if (ctrl) ctrl.addEventListener('click', function (e) {
      e.preventDefault(); paused = !paused; ctrl.setAttribute('aria-pressed', paused);
      var t = ctrl.querySelector('.bts-ctrl-t'); if (t) t.textContent = paused ? 'Play' : 'Pause';
      schedule();
    });
    roles(root, '.bts-legend', '.bts-ppl .bts-who');
    if (reduce) { root.classList.add('is-in'); show(all.length - 1); return; }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { begin(); schedule(); } else clearTimeout(timer); }); }, { threshold: .15 }).observe(root);
    } else begin();
  }

  function boot() {
    $$(document, '[data-bts="path"]').forEach(path);
    if (window.btsRoad) $$(document, '[data-bts="road"]').forEach(window.btsRoad);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
