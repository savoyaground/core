/* ==========================================================
   BEHIND THE SCENES ("What happens after you book") · bts.js
   [data-bts="path"] (V2 Behind the Scenes): autoplay walks steps 01-07, then 08 Trip complete
     (route draws, car drives A to B). Click / Enter on a step jumps to it. Pause button.
   [data-bts="road"] (V2 Behind the Scenes Road): a winding road through the stops; a glowing car follows the
     scroll, lights each stop it passes and turns Point B green at the end.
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
    var pool = pills.length ? pills[0].closest('.bts-flow, .btr-trip') : null;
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
    var tcEnd = tc && tc.querySelector('.btr-end'); /* Path V2 ending = the Path V3 finale (check, times, last notifications) */
    var cur = -1, timer = null, paused = false, started = false, DWELL = 4200, LAST = 7000;
    /* Option (off by default, Dec 18): scroll mode. data-bts-mode="scroll" on the section, or
       <meta name="savoya-bts-scroll" content="1">. Steps light up as the page scrolls instead of on a timer, so the
       visitor always reaches Trip complete (the green check turns on once it is well in view). No Pause button. */
    var SCROLL = root.getAttribute('data-bts-mode') === 'scroll' || !!document.querySelector('meta[name="savoya-bts-scroll"]');
    if (SCROLL) root.setAttribute('data-bts-mode', 'scroll');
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
      if (tcEnd) tcEnd.classList.toggle('is-on', all[i] === tc);
      if (tc && all[i] === tc && was !== i && !reduce) carRun();
    }
    function schedule() {
      clearTimeout(timer); if (SCROLL || paused || reduce || !started) return;
      timer = setTimeout(function () { show((cur + 1) % all.length); schedule(); }, cur === all.length - 1 ? LAST : DWELL);
    }
    function scrollPick() {
      var flow = root.querySelector('.bts-flow'); if (!flow) return;
      var line = innerHeight * .62, fr = flow.getBoundingClientRect();
      var steps = all.filter(function (el) { return el !== tc; });
      var end = tc ? tc.getBoundingClientRect().top : fr.bottom, h = Math.max(1, end - fr.top), idx = -1;
      steps.forEach(function (el, k) { if (fr.top + h * (k / steps.length) < line) idx = k; });
      if (tc) {
        var mark = (tc.querySelector('.btr-bpin') || tc).getBoundingClientRect();
        if (mark.top + 40 < innerHeight * .8) idx = all.length - 1;
      }
      if (idx !== cur) show(idx);
    }
    if (SCROLL && !reduce) {
      var ticking = false;
      addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; scrollPick(); }); } }, { passive: true });
      addEventListener('resize', scrollPick);
    }
    function begin() {
      root.classList.add('is-in'); if (started) return; started = true;
      if (SCROLL) { setTimeout(scrollPick, reduce ? 0 : 600); return; }
      setTimeout(function () { if (cur < 0) show(0); schedule(); }, reduce ? 0 : 1700);
    }
    all.forEach(function (el, k) {
      if (SCROLL) { el.removeAttribute('tabindex'); return; } /* scroll mode: the scroll drives it, no click state */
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


  /* ROAD: one winding road through every stop's node; the glowing car follows the scroll and lights each stop */
  function road(root) {
    var trip = root.querySelector('.btr-trip'); if (!trip) return;
    var svg = trip.querySelector('.btr-road'), base = trip.querySelector('.btr-base'), lane = trip.querySelector('.btr-lane'),
      drive = trip.querySelector('.btr-drive'), car = trip.querySelector('.btr-car'), end = trip.querySelector('.btr-end'),
      bpin = trip.querySelector('.btr-bpin'), stops = $$(trip, '.btr-stop');
    if (!svg || !drive || !stops.length) return;
    var L = 0, marks = [], ticking = false, mq = window.matchMedia('(max-width: 991px)');
    function c(el) { var t = trip.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - t.left + r.width / 2, y: r.top - t.top + r.height / 2 }; }
    function build() {
      var w = trip.clientWidth, h = trip.scrollHeight; svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      var pts = stops.map(function (s) { return c(s.querySelector('.btr-node')); }); if (bpin) pts.push(c(bpin));
      var st = { x: pts[0].x, y: Math.max(0, pts[0].y - 140) };
      var d = 'M' + st.x + ',' + st.y + ' C' + st.x + ',' + (st.y + 70) + ' ' + pts[0].x + ',' + (pts[0].y - 70) + ' ' + pts[0].x + ',' + pts[0].y;
      for (var i = 1; i < pts.length; i++) {
        var a = pts[i - 1], b = pts[i], dy = b.y - a.y, sw = mq.matches ? 0 : (i % 2 ? 1 : -1) * Math.min(140, w * .11);
        d += ' C' + (a.x + sw) + ',' + (a.y + dy * .45) + ' ' + (b.x + sw) + ',' + (b.y - dy * .45) + ' ' + b.x + ',' + b.y;
      }
      [base, lane, drive].forEach(function (p) { if (p) p.setAttribute('d', d); });
      L = drive.getTotalLength(); drive.style.strokeDasharray = L;
      marks = pts.map(function (p) {
        var best = 0, bd = 1e9;
        for (var s = 0; s <= L; s += 6) { var q = drive.getPointAtLength(s), dd = (q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y); if (dd < bd) { bd = dd; best = s; } }
        return best;
      });
      update();
    }
    function update() {
      ticking = false; if (!L) return;
      var t = trip.getBoundingClientRect(), target = window.innerHeight * .55 - t.top, p;
      if (reduce) p = L;
      else { var lo = 0, hi = L; for (var k = 0; k < 22; k++) { var mid = (lo + hi) / 2; if (drive.getPointAtLength(mid).y < target) lo = mid; else hi = mid; } p = Math.max(0, Math.min(L, lo)); }
      drive.style.strokeDashoffset = L - p;
      var pt = drive.getPointAtLength(p); car.style.transform = 'translate(' + pt.x + 'px,' + pt.y + 'px)';
      var endMark = marks[stops.length] != null ? marks[stops.length] : L;
      car.style.opacity = (p <= 0 || p >= endMark - 8) ? 0 : 1;
      var active = -1;
      stops.forEach(function (s, i) { var lit = p >= marks[i] - 40; s.classList.toggle('is-passed', lit); if (lit) active = i; });
      stops.forEach(function (s, i) { s.classList.toggle('is-on', i === active && p < endMark - 10); });
      if (end) end.classList.toggle('is-on', p >= endMark - 8);
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', build);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
    $$(trip, 'img').forEach(function (im) { if (!im.complete) im.addEventListener('load', build); });
    if (window.ResizeObserver) new ResizeObserver(function () { build(); }).observe(trip);
    build();
    roles(root, '.bts-legend', '.btr-ppl .bts-who');
  }

  function boot() {
    $$(document, '[data-bts="path"]').forEach(path);
    $$(document, '[data-bts="road"]').forEach(road);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
