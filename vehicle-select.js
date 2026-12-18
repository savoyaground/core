/* ==========================================================================
   VEHICLE SELECT (component: V2 Fleet) · savoyaground/core/vehicle-select.js
   Flat Profile (C). Reads the fleet from Webflow (data-src on an item = photo URL fallback when its image has no asset):
     .vs[data-vs]
       .vs-data > .vs-item[data-id data-class data-pax data-bags data-pax-bar data-bags-bar data-length (data-book-url)]
                    h3 (name) · p (description) · img (flat white-background photo)
       a.btn-v2 (Button V2 instance: the CTA; its link is kept)
   Builds: stage with the vehicles, class tabs, arrows, roster, copy, specs,
   the CTA ("Book <vehicle>"), and the hover easter egg (pixel tooltip + lamps).
   Phones (<768px) show one vehicle at a time.
   ========================================================================== */
(function () {
  'use strict';

  /* Slot geometry: x = centre (fraction of width), y = lift of the ground line (fraction of height), s = scale,
     b = blur px, op = opacity, g = grey 0..1, e0/e1 = screen-space fade band (fraction of width). */
  var FV = {
    c: { dur: 1150, base: .62, max: 1700, floor: .05,
      sel:  { x: .43, y: 0,   s: 1,   b: 0,   op: 1,   g: 0, e0: 2,   e1: 3 },
      next: { x: .83, y: .19, s: .44, b: 1.2, op: .95, g: 0, e0: .62, e1: .995 },
      far:  { x: 1.1, y: .27, s: .26, b: 3,   op: 0,   g: 0, e0: .5,  e1: .9 },
      out:  { x: .06, y: -.16, s: 1.8, b: 4,  op: 0,   g: 0, e0: 2,   e1: 3, fade: .8, opd: .27, opk: .35 } },
    d: { dur: 800, base: .5, max: 1500, floor: .05,
      sel:  { x: .5,  y: 0,   s: 1,   b: 0,  op: 1,  g: 0, e0: 2,   e1: 3 },
      next: { x: .93, y: .1,  s: .5,  b: .6, op: .9, g: 1, e0: .78, e1: 1 },
      prev: { x: .07, y: .1,  s: .5,  b: .6, op: .9, g: 1, e0: .22, e1: 0 },
      far:  { x: 1.2, y: .16, s: .36, b: 2,  op: 0,  g: 1, e0: .5,  e1: .9 },
      out:  { x: -.2, y: .16, s: .36, b: 2,  op: 0,  g: 1, e0: .5,  e1: .1 } }
  };
  var FVm = { // narrow screens
    c: { base: .86, sel: { x: .5 }, next: { x: 1, y: .16, s: .42, e0: .78, e1: 1.02 }, out: { x: .22 } },
    // phones: one vehicle at a time; neighbours cross-fade with a short slide (no masks, grey or blur)
    d: { base: .86,
      sel:  { x: .5,  y: 0, s: 1,   b: 0, op: 1, g: 0, e0: 2, e1: 3 },
      next: { x: .72, y: 0, s: .94, b: 0, op: 0, g: 0, e0: 2, e1: 3 },
      prev: { x: .28, y: 0, s: .94, b: 0, op: 0, g: 0, e0: 2, e1: 3 },
      far:  { x: .72, y: 0, s: .94, b: 0, op: 0, g: 0, e0: 2, e1: 3 },
      out:  { x: .28, y: 0, s: .94, b: 0, op: 0, g: 0, e0: 2, e1: 3 } }
  };
  /* lamp contours traced on each flat photo: [cx, cy, w, h, rotation] in % of the image box (keyed by data-id) */
  var LIGHTS = { exec: [[9, 54.3, 5.2, 5.3, -10]], prem: [[6.5, 40.5, 6.5, 8, -10]], suv: [[6.2, 40.3, 6, 4.5], [5.5, 57.5, 1.8, 20]],
    sprinter: [[8.8, 57.4, 6, 6, -14]], mini: [[5, 58, 2.8, 13]], coach: [[3.4, 63, 1.2, 4]] };
  var TAILS = { exec: [[91.7, 48.4, 6.2, 5.2, 6]], prem: [[91.9, 29, 5.4, 5.5, -4]], suv: [[94.8, 20, 1.4, 20, -22], [96.9, 37, 2, 20]],
    sprinter: [[96.2, 56.6, 2.3, 21.6]], mini: [[97, 50.2, 2.1, 14.7]], coach: [[97.5, 48.6, 1.2, 11.4]] };

  var ICON_PAX = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1zm4-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6m-5.784 6A2.24 2.24 0 0 1 5 13c0-1.355.68-2.75 1.936-3.72A6.3 6.3 0 0 0 5 9c-4 0-5 3-5 4s1 1 1 1zM4.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5"/></svg>';
  var ICON_BAG = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="M10.5 3.5a2.5 2.5 0 0 0-5 0V4h5zm1 0V4H15v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V4h3.5v-.5a3.5 3.5 0 1 1 7 0M8.5 8a.5.5 0 0 0-1 0v1.5H6a.5.5 0 0 0 0 1h1.5V12a.5.5 0 0 0 1 0v-1.5H10a.5.5 0 0 0 0-1H8.5z"/></svg>';
  var RING = '<svg class="vs-ring" viewBox="0 0 50 50"><circle class="vs-tr" cx="25" cy="25" r="21"/><circle class="vs-ar" cx="25" cy="25" r="21"/></svg>';
  var ARROW_L = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5"/></svg>';
  var ARROW_R = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.5 4.5 13 10l-5.5 5.5"/></svg>';

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ease = function (t) { return 1 - Math.pow(1 - t, 3); };
  var io = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  var clamp01 = function (v) { return Math.min(1, Math.max(0, v)); };
  var esc = function (v) { return String(v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var pad = function (v) { return String(v).padStart(2, '0'); };
  var isNum = function (v) { return /^\d+$/.test(String(v)); };
  var PHONE = function () { return innerWidth < 768; };
  /* resolve when an image is decoded (the ring shows until then on slow machines) */
  function whenReady(img, cb) {
    var src = img.src, done = function () { if (img.src === src) cb(); };
    (img.decode ? img.decode() : new Promise(function (ok, no) { if (img.complete) ok(); else { img.onload = ok; img.onerror = no; } })).then(done, done);
  }

  function readFleet(root) {
    return [].slice.call(root.querySelectorAll('.vs-data .vs-item')).map(function (it) {
      var d = it.dataset, img = it.querySelector('img'), name = it.querySelector('h1,h2,h3,h4,h5,h6'), desc = it.querySelector('p');
      // the Designer image wins; data-src is the fallback while no asset is linked (Webflow shows a placeholder svg)
      var src = img && img.getAttribute('src') && !/placeholder/i.test(img.getAttribute('src')) ? img.src : (d.src || '');
      return {
        id: d.id || '', cls: d.class || '', name: name ? name.textContent.trim() : '', desc: desc ? desc.textContent.trim() : '',
        img: src, alt: img ? (img.alt || '') : '',
        L: parseFloat(d.length) || 5.2, pax: d.pax || '', bags: d.bags || '',
        pr: Math.max(0, Math.min(10, parseFloat(d.paxBar) || 0)), br: Math.max(0, Math.min(10, parseFloat(d.bagsBar) || 0)),
        book: d.bookUrl || ''
      };
    }).filter(function (f) { return f.img && f.name; });
  }

  function init(root) {
    if (root.__vs) return; root.__vs = true;
    var FLEET = readFleet(root), n = FLEET.length;
    if (n < 2) return;
    var CLASSES = []; FLEET.forEach(function (f) { if (f.cls && CLASSES.indexOf(f.cls) < 0) CLASSES.push(f.cls); });
    var S = { cur: 0 };
    var VK = function () { return PHONE() ? 'd' : (root.dataset.vsLayout === 'd' ? 'd' : 'c'); };
    /* Option (off by default, Dec 18): data-vs-exit="fade" on the section, or <meta name="savoya-vs-exit" content="fade">.
       Going forward, the selected vehicle fades away in place with a light blur, starting at once, instead of
       zooming forward past the camera (desktop / tablet layout). */
    var EXIT_FADE = root.dataset.vsExit === 'fade' || !!document.querySelector('meta[name="savoya-vs-exit"][content="fade"]');
    // "place" (Dec 18): one vehicle at a time. No faded neighbour waiting on the side; the arrows cross-fade in place
    // (the vehicle fades out with a light blur, the next one fades in where it stood). Flat Profile C only.
    var SWAP = root.dataset.vsExit === 'place' || !!document.querySelector('meta[name="savoya-vs-exit"][content="place"]');
    if (SWAP) EXIT_FADE = true;
    // "slide" (Dec 18): carousel. The selected vehicle stays solid and slides off to the left while the next one
    // comes in from the right (the left arrow runs it back). Flat Profile C only.
    var SLIDE = root.dataset.vsExit === 'slide' || !!document.querySelector('meta[name="savoya-vs-exit"][content="slide"]');
    // savoya-vs-arrows="side" (Dec 18): with a mouse, the arrow on the pointer's side of the stage's centre line
    // turns solid (black, white chevron) and a click on that half of the stage works like that arrow.
    var SIDE = root.dataset.vsArrows === 'side' || !!document.querySelector('meta[name="savoya-vs-arrows"][content="side"]');
    var hasPrev = function () { return VK() === 'd'; };
    function slotOf(i, cur) { if (cur === undefined) cur = S.cur; var r = ((i - cur) % n + n) % n; if (r === 0) return 'sel'; if (r === 1) return 'next'; if (r === n - 1 && hasPrev()) return 'prev'; return 'hidden'; }

    /* ---------- DOM ---------- */
    var cta = root.querySelector('a.btn-v2') || root.querySelector('a');
    var stage = document.createElement('div');
    stage.className = 'vs-stage';
    stage.setAttribute('tabindex', '0'); stage.setAttribute('role', 'group');
    stage.setAttribute('aria-roledescription', 'vehicle select');
    stage.setAttribute('aria-label', 'Vehicle select. Left and right arrow keys change vehicle.');
    stage.innerHTML =
      '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="vsRingGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C56129"/><stop offset="1" stop-color="#F5AD59"/></linearGradient></defs></svg>' +
      '<div class="vs-view is-loading">' +
        '<div class="vs-flat"><div class="vs-floor"></div></div>' +
        '<div class="vs-hud">' +
          '<div class="vs-hud-top"><span></span><div class="vs-tabs vs-rv" style="--d:90ms" role="tablist" aria-label="Vehicle class"><span class="vs-pill" aria-hidden="true"></span></div></div>' +
          '<div class="vs-nav is-l vs-rv" style="--d:200ms"><button class="tst-btn" data-dir="-1" type="button" aria-label="Previous vehicle">' + ARROW_L + '</button></div>' +
          '<div class="vs-nav is-r vs-rv" style="--d:200ms"><button class="tst-btn" data-dir="1" type="button" aria-label="Next vehicle">' + ARROW_R + '</button></div>' +
        '</div>' +
        '<div class="vs-tip" role="tooltip"></div>' +
        '<div class="vs-load" aria-hidden="true">' + RING + '</div>' +
      '</div>' +
      '<div class="vs-dock">' +
        '<div class="vs-info" aria-live="polite"></div>' +
        '<div class="vs-roster vs-rv" style="--d:520ms" role="tablist" aria-label="Fleet"></div>' +
        '<div class="vs-ctas vs-rv" style="--d:460ms"></div>' +
      '</div>';
    root.appendChild(stage);
    var $ = function (s) { return stage.querySelector(s); };
    var view = $('.vs-view'), layer = $('.vs-flat'), tabs = $('.vs-tabs'), pillEl = $('.vs-pill'), roster = $('.vs-roster'), info = $('.vs-info'), tip = $('.vs-tip');
    var defaultHref = '';
    if (cta) {
      defaultHref = cta.getAttribute('href') || '';
      cta.classList.remove('fade-in');
      cta.innerHTML = '<span class="vs-cta-t" aria-live="polite"></span>';
      $('.vs-ctas').appendChild(cta);
    }
    tabs.insertAdjacentHTML('beforeend', CLASSES.map(function (c) { return '<button class="vs-tab" type="button" role="tab" data-c="' + esc(c) + '" aria-selected="false">' + esc(c) + '</button>'; }).join(''));
    if (CLASSES.length < 2) tabs.style.display = 'none';
    roster.innerHTML = '<span class="vs-rs-key" aria-hidden="true"></span>' + FLEET.map(function (f, i) {
      return '<button class="vs-rs vs-rv" type="button" style="--d:' + (600 + i * 70) + 'ms" role="tab" data-i="' + i + '" aria-selected="false"><span class="vs-rl" aria-hidden="true">' + RING + '</span><img alt="" src="' + esc(f.img) + '"><span class="vs-rn">' + esc(f.name) + '</span></button>';
    }).join('');
    var rsKey = $('.vs-rs-key');
    [].forEach.call(roster.querySelectorAll('.vs-rs'), function (b) { whenReady(b.querySelector('img'), function () { b.classList.add('is-ok'); }); });
    root.classList.add('vs-ready');

    /* ---------- flat renderer ---------- */
    var RES = 250, movedFar = false, fitHook = null;
    var flat = (function () {
      var cars = [];
      FLEET.forEach(function (f, i) {
        var el = document.createElement('div'); el.className = 'vs-car'; el.dataset.i = i;
        el.innerHTML = '<img class="vs-body" draggable="false" alt="' + esc(f.alt || f.name) + '" src="' + esc(f.img) + '"><div class="vs-shine"></div>';
        var sh = el.querySelector('.vs-shine'); sh.style.webkitMaskImage = sh.style.maskImage = 'url("' + f.img + '")';
        layer.appendChild(el);
        cars.push({ el: el, f: f, sh: sh, st: { x: .5, y: 0, s: 1, b: 0, op: 0, g: 0, e0: 2, e1: 3 }, anim: null, ar: 0 });
      });
      var W = 1, H = 1, raf = 0, litCar = null;
      var glow = document.createElement('div'); glow.className = 'vs-lights'; layer.appendChild(glow);
      var hk = [.16, .34];
      function cfg() {
        var k = VK(), v = FV[k], m = W < 768 ? FVm[k] : null, o = {}, p;
        for (p in v) o[p] = v[p];
        if (m) { o.base = m.base; ['sel', 'next', 'prev', 'far', 'out'].forEach(function (s) { if (v[s]) o[s] = Object.assign({}, v[s], m[s] || {}); }); }
        if (SWAP && k === 'c') { // every slot but the selected one sits on the selected spot, invisible and a little blurred
          var gone = Object.assign({}, o.sel, { op: 0, b: 6, g: 0 });
          o.next = Object.assign({}, gone, { s: o.sel.s * .99 }); o.far = o.next; o.out = Object.assign({}, gone, { s: o.sel.s * 1.01 });
        }
        return o;
      }
      var geom = function (slot) { var v = cfg(); return slot === 'hidden' ? v.far : (v[slot] || v.far); };
      // where the selected vehicle goes when the next one comes in
      var outOf = function (v) {
        if (SLIDE && VK() === 'c') { // off the left edge of the screen, past the 1920px box on wide screens
          var off = Math.max(0, (innerWidth - W) / 2) / W;
          return Object.assign({}, v.sel, { x: -off - .5, b: 0, op: 1, g: 0, fade: 1 });
        }
        return EXIT_FADE && VK() === 'c' ? Object.assign({}, v.sel, { b: 6, op: 0, s: 1.01, opd: 0, opk: .75, fade: .55 }) : v.out; };
      var sizeK = function (f) { return Math.pow(f.L / 5.2, .3); };
      var tabK = function () { return innerWidth > 760 && innerWidth <= 1280 ? .8925 : 1; }; // tablet: vehicles a little smaller
      function apply(c) {
        var v = cfg(), st = c.st;
        // selected vehicle keeps at least 8.33% clear on both sides
        var w = Math.min(Math.min(W * v.base, v.max) * sizeK(c.f), (H * (1 - v.floor) - RES) / (c.ar || .5), 2 * (Math.min(v.sel.x, 1 - v.sel.x) - .0833) * W) * tabK();
        w = Math.max(w, 40);
        var ws = w * st.s, left = st.x * W - ws / 2, bottom = H * (v.floor + st.y);
        c.el.style.width = w + 'px';
        c.el.style.transform = 'translate(' + (st.x * W - w / 2).toFixed(1) + 'px,' + (-bottom).toFixed(1) + 'px) scale(' + st.s.toFixed(4) + ')';
        c.el.style.opacity = st.op.toFixed(3);
        c.el.style.filter = 'blur(' + st.b.toFixed(2) + 'px) grayscale(' + st.g.toFixed(2) + ') brightness(' + (1 + st.g * .55).toFixed(2) + ') contrast(' + (1 - st.g * .55).toFixed(2) + ')';
        var m0 = ((st.e0 * W - left) / ws * 100).toFixed(2), m1 = ((st.e1 * W - left) / ws * 100).toFixed(2);
        var mk = st.e1 > st.e0 ? 'linear-gradient(90deg,#000 ' + m0 + '%,transparent ' + m1 + '%)' : 'linear-gradient(90deg,transparent ' + m1 + '%,#000 ' + m0 + '%)';
        c.el.style.webkitMaskImage = c.el.style.maskImage = mk;
        c.el.style.zIndex = Math.round(st.s * 100);
        c.el.style.visibility = st.op < .01 ? 'hidden' : 'visible';
        if (c === litCar) {
          glow.style.width = w + 'px'; glow.style.setProperty('--g', (w * .035).toFixed(1) + 'px'); glow.style.setProperty('--ar', 1 / (c.ar || .5));
          glow.style.transform = c.el.style.transform; glow.style.zIndex = Math.round(st.s * 100) + 1;
        }
      }
      function tween(c, g, dur, delay) {
        c.anim = { from: Object.assign({}, c.st), to: { x: g.x, y: g.y, s: g.s, b: g.b, op: g.op, g: g.g, e0: g.e0, e1: g.e1 }, opk: g.opk || 1, opd: g.opd || 0, t0: performance.now() + (delay || 0), dur: reduce ? 1 : dur };
        kick();
      }
      function setNow(c, g) { Object.assign(c.st, { x: g.x, y: g.y, s: g.s, b: g.b, op: g.op, g: g.g, e0: g.e0, e1: g.e1 }); c.anim = null; apply(c); }
      function loop(now) {
        raf = 0; var live = false;
        cars.forEach(function (c) {
          if (!c.anim) return; var a = c.anim, p = clamp01((now - a.t0) / a.dur), e = ease(p);
          for (var k in a.to) c.st[k] = a.from[k] + (a.to[k] - a.from[k]) * (k === 'op' && (a.opk < 1 || a.opd) ? ease(clamp01((p - a.opd) / a.opk)) : e);
          apply(c); if (p < 1) live = true; else c.anim = null;
        });
        if (live) kick();
      }
      function kick() { if (!raf) raf = requestAnimationFrame(loop); }
      function shineLater(c, ms) {
        if (reduce || PHONE()) return;
        c.sh.classList.remove('is-run'); void c.sh.offsetWidth;
        setTimeout(function () { if (c.el.classList.contains('is-sel') && !c.anim) c.sh.classList.add('is-run'); }, ms); // only once it has settled
      }
      function layout() {
        cars.forEach(function (c, i) { c.el.classList.toggle('is-sel', slotOf(i) === 'sel'); setNow(c, geom(slotOf(i))); });
        stage.querySelector('.vs-floor').style.bottom = (H * cfg().floor) + 'px';
      }
      function go(dir, prevCur) {
        var v = cfg();
        cars.forEach(function (c, i) {
          var from = slotOf(i, prevCur), to = slotOf(i);
          c.el.classList.toggle('is-sel', to === 'sel');
          if (to !== 'sel') c.sh.classList.remove('is-run');
          if (from === to) return;
          if (to === 'sel') shineLater(c, v.dur + 60);
          if (to === 'hidden') { var o = outOf(v); tween(c, dir > 0 ? o : v.far, v.dur * (dir > 0 && o.fade || .85)); return; } // C: zooms forward past the camera and fades (or fades in place)
          var wrap = (from === 'prev' && to === 'next') || (from === 'next' && to === 'prev');
          var inDelay = SWAP && to === 'sel' && VK() === 'c' ? v.dur * .3 : 0; // place: the new one starts as the old one fades
          if (from === 'hidden' || wrap) { setNow(c, dir > 0 ? v.far : (SLIDE && VK() === 'c' ? outOf(v) : Object.assign({}, v.out, { op: 0 }))); tween(c, geom(to), v.dur, to === 'sel' ? inDelay : v.dur * .12); return; }
          if (SWAP && VK() === 'c' && to !== 'sel') { tween(c, geom(to), v.dur * .55); return; }
          tween(c, geom(to), v.dur, inDelay);
        });
      }
      function resize() { W = view.clientWidth || 1; H = view.clientHeight || 1; layout(); }
      layer.addEventListener('click', function (e) {
        if (SIDE && root.classList.contains('vs-side')) return; // the half-stage click below handles it
        var el = e.target.closest('.vs-car'); if (!el || movedFar) return;
        var s = slotOf(+el.dataset.i); if (s === 'next') ctl.go(1); else if (s === 'prev') ctl.go(-1);
      });
      /* drag: scrub the transition with the pointer (p = -1..1), then settle */
      function dragTo(p) {
        var v = cfg(), a = Math.min(1, Math.abs(p)); if (!a) { layout(); return; }
        var dir = p > 0 ? 1 : -1, nc = (S.cur + dir + n) % n;
        cars.forEach(function (c, i) {
          var from = slotOf(i), to = slotOf(i, nc), wrap = (from === 'prev' && to === 'next') || (from === 'next' && to === 'prev');
          var A = (from === 'hidden' || wrap) ? (dir > 0 ? v.far : (SLIDE && VK() === 'c' ? outOf(v) : Object.assign({}, v.out, { op: 0 }))) : geom(from);
          var B = to === 'hidden' ? (dir > 0 ? outOf(v) : v.far) : geom(to);
          c.anim = null;
          ['x', 'y', 's', 'b', 'op', 'g', 'e0', 'e1'].forEach(function (k) { var t = k === 'op' && B.opk ? clamp01((a - (B.opd || 0)) / B.opk) : a; c.st[k] = A[k] + (B[k] - A[k]) * t; });
          apply(c);
        });
      }
      function settle(dir) { // dir 0 = snap back; ±1 = selection already moved
        var v = cfg();
        cars.forEach(function (c, i) {
          var s = slotOf(i); c.el.classList.toggle('is-sel', s === 'sel'); if (s !== 'sel') c.sh.classList.remove('is-run');
          tween(c, s === 'hidden' ? (dir > 0 ? outOf(v) : v.far) : geom(s), v.dur * .6);
          if (dir && s === 'sel') shineLater(c, v.dur * .6 + 60);
        });
      }
      function light(on) {
        var c = cars.filter(function (c) { return c.el.classList.contains('is-sel'); })[0];
        if (on && c) {
          if (litCar !== c) {
            litCar = c;
            var lamp = function (cls, inner) { return function (L) { return '<div class="vs-hl ' + cls + '" style="left:' + L[0] + '%;top:' + L[1] + '%;--w:' + L[2] + '%;--h:' + L[3] + '%;--r:' + (L[4] || 0) + 'deg">' + inner + '</div>'; }; };
            glow.innerHTML = (LIGHTS[c.f.id] || []).map(lamp('', '<i class="vs-core"></i>')).join('') + (TAILS[c.f.id] || []).map(lamp('is-tail', '<i class="vs-halo"></i><i class="vs-core"></i>')).join('');
            glow.classList.remove('is-on'); void glow.offsetWidth; glow.classList.add('is-on');
          }
          glow.classList.add('is-lit'); apply(c);
        } else if (glow.classList.contains('is-lit')) {
          glow.classList.remove('is-lit'); var was = litCar;
          setTimeout(function () { if (!glow.classList.contains('is-lit') && litCar === was) { glow.classList.remove('is-on'); litCar = null; } }, 460);
        }
      }
      function selRect() { var c = cars.filter(function (c) { return c.el.classList.contains('is-sel'); })[0]; return c && c.el.querySelector('.vs-body').getBoundingClientRect(); }
      cars.forEach(function (c) {
        var b = c.el.querySelector('.vs-body');
        whenReady(b, function () { c.ar = b.naturalHeight / b.naturalWidth || .5; b.classList.add('is-ok'); loadState(); if (!c.anim) apply(c); if (fitHook) fitHook(); });
      });
      /* tallest vehicle at full size (ignoring the height cap): the stage is sized to fit it, no taller */
      function tallest() {
        var v = cfg(), h = 0;
        cars.forEach(function (c) { if (!c.ar) return; var w = Math.min(Math.min(W * v.base, v.max) * sizeK(c.f), 2 * (Math.min(v.sel.x, 1 - v.sel.x) - .0833) * W) * tabK(); h = Math.max(h, w * c.ar); });
        return h;
      }
      return { go: go, layout: layout, resize: resize, light: light, selRect: selRect, dragTo: dragTo, settle: settle, tallest: tallest, floor: function () { return cfg().floor; },
        width: function () { return W; },
        horizon: function () { var v = cfg(); var w = Math.min(Math.min(W * v.base, v.max), (H * (1 - v.floor) - RES) / .5) * tabK(); return H - H * v.floor - w * hk[0]; },
        arrowY: function () { var v = cfg(); var w = Math.min(Math.min(W * v.base, v.max), (H * (1 - v.floor) - RES) / .5) * tabK(); return W < 760 ? H - H * v.floor - w * hk[1] - 34 : H - H * v.floor - w * hk[0]; } };
    })();

    function loadState() { var sel = stage.querySelector('.vs-car.is-sel .vs-body'); view.classList.toggle('is-loading', !!sel && !sel.classList.contains('is-ok')); }

    /* ---------- controller ---------- */
    var ctl = {
      go: function (dir) { egg(false); var p = S.cur; S.cur = (S.cur + dir + n) % n; flat.go(dir, p); ui(); flash(dir > 0 ? 1 : -1); },
      commitDrag: function (dir) { egg(false); S.cur = (S.cur + dir + n) % n; flat.settle(dir); ui(); },
      jump: function (t) {
        if (t === S.cur) return; var d = ((t - S.cur) % n + n) % n, k;
        if (d <= n / 2) { for (k = 0; k < d; k++) setTimeout(function () { ctl.go(1); }, k * 120); }
        else { for (k = 0; k < n - d; k++) setTimeout(function () { ctl.go(-1); }, k * 120); }
      }
    };

    /* ---------- UI ---------- */
    function placeKey(a, k) { k.style.width = a.offsetWidth + 'px'; k.style.transform = k === rsKey ? 'translateX(' + a.offsetLeft + 'px)' : 'translate(' + (a.offsetLeft - 4) + 'px,0)'; }
    function pill() { var a = tabs.querySelector('.vs-tab.is-active'); if (a) placeKey(a, pillEl); }
    function updateReserve() {
      var d = stage.querySelector('.vs-copy'); if (!d) return;
      var abs = getComputedStyle(d).position === 'absolute', r = abs ? d.offsetTop + d.offsetHeight + 28 : 110;
      if (Math.abs(r - RES) > 4) { RES = r; flat.layout(); posArrows(); }
    }
    function posArrows() { view.style.setProperty('--vs-arrow-y', flat.arrowY() + 'px'); view.style.setProperty('--vs-horizon', flat.horizon() + 'px'); }
    var line = function (r) { return '<div class="vs-line" aria-hidden="true"><s style="--v:' + (r * 10) + '%"></s></div>'; };
    var bagsText = function (f, short) { return isNum(f.bags) ? 'Up to ' + f.bags + (short ? '' : ' bags') : esc(f.bags) + (short ? '' : ' luggage'); };
    var first = true;
    function ui() {
      var f = FLEET[S.cur];
      [].forEach.call(roster.querySelectorAll('.vs-rs'), function (b) { b.setAttribute('aria-selected', +b.dataset.i === S.cur); });
      var a = roster.querySelector('[aria-selected="true"]');
      if (a) { placeKey(a, rsKey); if (roster.scrollWidth > roster.clientWidth) roster.scrollTo({ left: a.offsetLeft - (roster.clientWidth - a.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' }); }
      [].forEach.call(tabs.querySelectorAll('.vs-tab'), function (b) { var on = b.dataset.c === f.cls; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on); });
      pill(); loadState();
      var html =
        '<div class="vs-copy vs-rv" style="--d:0ms"><div class="vs-ov"><p class="v2-overline is-gradient">' + esc(f.cls) + '</p><span class="vs-count">' + pad(S.cur + 1) + ' / ' + pad(n) + '</span></div>' +
          '<h3 class="vs-name">' + esc(f.name) + '</h3><p class="vs-desc">' + esc(f.desc) + '</p>' +
          '<div class="vs-badges"><span class="vs-badge">' + ICON_PAX + 'Up to ' + esc(f.pax) + ' passengers</span><span class="vs-badge">' + ICON_BAG + bagsText(f) + '</span></div></div>' +
        '<div class="vs-stats vs-rv" style="--d:380ms"><div class="vs-stat"><b>Passengers</b>' + line(f.pr) + '<span class="vs-v">Up to ' + esc(f.pax) + '</span></div>' +
          '<div class="vs-stat"><b>Luggage</b>' + line(f.br) + '<span class="vs-v">' + bagsText(f, true) + '</span></div></div>';
      setCta('Book ' + f.name);
      if (cta) cta.setAttribute('href', f.book || defaultHref);
      if (first) { info.innerHTML = html; first = false; requestAnimationFrame(updateReserve); return; }
      [].forEach.call(info.children, function (c) { c.classList.add('is-out'); });
      setTimeout(function () {
        info.innerHTML = html;
        [].forEach.call(info.children, function (c) { c.classList.add('is-out'); void c.offsetWidth; c.classList.remove('is-out'); });
      }, 300);
    }
    /* CTA label: characters fade out, then the new label fades in; the button itself never re-renders */
    var ctaTxt = '', ctaTimer = 0;
    function setCta(t) {
      if (!cta || t === ctaTxt) return;
      var box = cta.querySelector('.vs-cta-t');
      var chars = function (s) { return Array.from(s).map(function (ch, i) { return '<i style="transition-delay:' + (i * 12) + 'ms">' + (ch === ' ' ? '&nbsp;' : esc(ch)) + '</i>'; }).join(''); };
      cta.setAttribute('aria-label', t);
      if (!ctaTxt || reduce) { ctaTxt = t; box.innerHTML = chars(t); cta.style.width = ''; return; }
      var from = cta.offsetWidth, old = ctaTxt; ctaTxt = t;
      box.innerHTML = chars(t); var to = cta.offsetWidth;
      box.innerHTML = chars(old); cta.style.width = from + 'px';
      var olds = [].slice.call(box.children); olds.forEach(function (c, i) { c.style.transitionDelay = (i * 8) + 'ms'; c.classList.add('is-o'); });
      clearTimeout(ctaTimer);
      ctaTimer = setTimeout(function () {
        cta.style.width = to + 'px'; box.innerHTML = chars(t);
        var nw = [].slice.call(box.children); nw.forEach(function (c) { c.classList.add('is-o'); }); void box.offsetWidth; nw.forEach(function (c) { c.classList.remove('is-o'); });
        setTimeout(function () { if (ctaTxt === t) cta.style.width = ''; }, 500 + t.length * 12);
      }, 200 + olds.length * 8);
    }
    function flash(dir) { var b = stage.querySelector('.tst-btn[data-dir="' + dir + '"]'); if (!b) return; b.classList.add('is-hit'); setTimeout(function () { b.classList.remove('is-hit'); }, 160); }

    [].forEach.call(stage.querySelectorAll('.vs-nav .tst-btn'), function (b) { b.addEventListener('click', function () { ctl.go(+b.dataset.dir); }); });

    /* mouse-drag the selection indicator along a row of items; snaps to the nearest on release */
    function dragSelector(box, itemSel, ind, offX, onPick) {
      var d = null, suppress = false;
      var items = function () { return [].slice.call(box.querySelectorAll(itemSel)); };
      box.addEventListener('pointerdown', function (e) {
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        var it = e.target.closest(itemSel); if (!it || !(it.classList.contains('is-active') || it.getAttribute('aria-selected') === 'true')) return;
        d = { x0: e.clientX, left: it.offsetLeft, y: it.offsetTop, moved: false, id: e.pointerId };
      });
      addEventListener('pointermove', function (e) {
        if (!d) return; var dx = e.clientX - d.x0;
        if (!d.moved) { if (Math.abs(dx) < 4) return; d.moved = true; box.classList.add('is-dragging'); try { box.setPointerCapture(d.id); } catch (_) {} }
        var list = items(), f = list[0], l = list[list.length - 1];
        var x = Math.max(f.offsetLeft, Math.min(l.offsetLeft + l.offsetWidth - ind.offsetWidth, d.left + dx));
        var c = x + ind.offsetWidth / 2, near = list[0], bd = 1e9;
        list.forEach(function (i) { var m = i.offsetLeft + i.offsetWidth / 2, dd = Math.abs(m - c); if (dd < bd && Math.abs(i.offsetTop - d.y) < 4) { bd = dd; near = i; } });
        list.forEach(function (i) { i.classList.toggle('is-over', i === near); });
        ind.style.width = near.offsetWidth + 'px';
        ind.style.transform = ind === rsKey ? 'translateX(' + x + 'px)' : 'translate(' + (x - offX) + 'px,0)';
      });
      var end = function () {
        if (!d) return; var was = d.moved; d = null; if (!was) return;
        suppress = true; setTimeout(function () { suppress = false; }, 0);
        var list = items(), near = list.filter(function (i) { return i.classList.contains('is-over'); })[0];
        list.forEach(function (i) { i.classList.remove('is-over'); }); box.classList.remove('is-dragging');
        if (near) onPick(near); else ui();
      };
      addEventListener('pointerup', end); addEventListener('pointercancel', end);
      box.addEventListener('click', function (e) { if (suppress) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
    }
    var classIndex = function (c) { for (var i = 0; i < n; i++) if (FLEET[i].cls === c) return i; return -1; };
    dragSelector(tabs, '.vs-tab', pillEl, 4, function (b) { var c = b.dataset.c; if (FLEET[S.cur].cls !== c) ctl.jump(classIndex(c)); else pill(); });
    dragSelector(roster, '.vs-rs', rsKey, 0, function (b) { var i = +b.dataset.i; if (i !== S.cur) ctl.jump(i); else ui(); });
    roster.addEventListener('click', function (e) { var b = e.target.closest('.vs-rs'); if (b) ctl.jump(+b.dataset.i); });
    tabs.addEventListener('click', function (e) { var b = e.target.closest('.vs-tab'); if (!b) return; if (FLEET[S.cur].cls !== b.dataset.c) ctl.jump(classIndex(b.dataset.c)); });
    addEventListener('keydown', function (e) {
      var t = e.target; if (t && t.closest && t.closest('input,textarea,select,[contenteditable]')) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var r = stage.getBoundingClientRect(); if (r.bottom < innerHeight * .35 || r.top > innerHeight * .65) return; // only while the stage holds the screen
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); ctl.go(1); }
      else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); ctl.go(-1); }
    });

    /* side arrows (savoya-vs-arrows="side"): the pointer's half of the stage picks the arrow */
    if (SIDE) {
      root.classList.add('vs-side-arrows');
      view.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var r = view.getBoundingClientRect(), right = e.clientX - r.left > r.width / 2;
        root.classList.add('vs-side'); root.classList.toggle('vs-side-r', right); root.classList.toggle('vs-side-l', !right);
      });
      view.addEventListener('pointerleave', function () { root.classList.remove('vs-side', 'vs-side-r', 'vs-side-l'); });
      view.addEventListener('click', function (e) {
        if (movedFar || e.target.closest('button') || !root.classList.contains('vs-side')) return;
        ctl.go(root.classList.contains('vs-side-r') ? 1 : -1);
      });
    }

    /* drag / swipe the stage */
    var down = null;
    var dragP = function (dx) { return Math.max(-1, Math.min(1, -dx / (flat.width() * (innerWidth < 760 ? .6 : .38)))); };
    view.addEventListener('pointerdown', function (e) { if (e.target.closest('button')) return; down = { x: e.clientX, t: performance.now(), id: e.pointerId }; movedFar = false; view.classList.add('is-drag'); });
    view.addEventListener('pointermove', function (e) {
      if (!down) return;
      if (!movedFar && Math.abs(e.clientX - down.x) > 6) { movedFar = true; try { view.setPointerCapture(down.id); } catch (_) {} }
      if (movedFar) flat.dragTo(dragP(e.clientX - down.x));
    });
    addEventListener('pointerup', function (e) {
      if (!down) return; view.classList.remove('is-drag');
      var dx = e.clientX - down.x, dt = performance.now() - down.t;
      if (movedFar) { var p = dragP(dx); if (Math.abs(p) > .2 || (Math.abs(dx) > 40 && dt < 280)) ctl.commitDrag(dx < 0 ? 1 : -1); else flat.settle(0); }
      down = null; setTimeout(function () { movedFar = false; }, 0);
    });
    addEventListener('pointercancel', function () { if (down && movedFar) flat.settle(0); down = null; view.classList.remove('is-drag'); });

    /* ---------- easter egg: pixel tooltip + lamps ---------- */
    var tipOn = false, tapTimer = 0;
    function tipFill() {
      var f = FLEET[S.cur], nb = isNum(f.bags);
      tip.innerHTML = '<div class="vs-tt-h"><span>' + esc(f.name) + '<i class="vs-cur"></i></span><em>' + pad(S.cur + 1) + '/' + pad(n) + '</em></div>' +
        '<div class="vs-tt-r"><span>Passengers</span><i class="vs-tt-g"><s data-v="' + f.pr + '"></s></i><b' + (isNum(f.pax) ? ' data-n="' + f.pax + '">00' : '>' + esc(f.pax)) + '</b></div>' +
        '<div class="vs-tt-r"><span>Luggage</span><i class="vs-tt-g"><s data-v="' + f.br + '"></s></i><b' + (nb ? ' data-n="' + f.bags + '">00' : '>MAX') + '</b></div>';
      requestAnimationFrame(function () {
        [].forEach.call(tip.querySelectorAll('.vs-tt-g s'), function (el, j) {
          el.style.transition = 'none'; el.style.width = '0'; void el.offsetWidth;
          el.style.transition = 'width ' + (reduce ? 0 : 1000) + 'ms cubic-bezier(.65,0,.35,1) ' + (j * 120) + 'ms'; el.style.width = (+el.dataset.v * 10) + '%';
        });
        [].forEach.call(tip.querySelectorAll('b[data-n]'), function (el, j) {
          var N = +el.dataset.n, dur = reduce ? 0 : 1000, t0 = performance.now() + j * 120;
          (function tick(t) { var p = dur ? clamp01((t - t0) / dur) : 1; el.textContent = pad(Math.round(N * io(p))); if (p < 1 && tipOn) requestAnimationFrame(tick); })(t0);
        });
      });
    }
    function tipAt(cx, cy) {
      var vr = view.getBoundingClientRect(), x = cx - vr.left, y = cy - vr.top, tw = tip.offsetWidth, th = tip.offsetHeight, g = 16;
      var tx = x + g, ty = y + g;
      if (tx + tw > vr.width - 8) tx = x - g - tw; if (ty + th > vr.height - 8) ty = y - g - th;
      tip.style.setProperty('--tx', Math.max(8, tx) + 'px'); tip.style.setProperty('--ty', Math.max(8, ty) + 'px');
    }
    function overSel(cx, cy) { var r = flat.selRect(); if (!r) return false; return cx > r.left + r.width * .04 && cx < r.right - r.width * .04 && cy > r.top + r.height * .06 && cy < r.bottom - r.height * .08; }
    function egg(on, cx, cy) {
      if (on) { if (!tipOn) { tipOn = true; tipFill(); } tipAt(cx, cy); tip.classList.add('is-show'); flat.light(true); }
      else if (tipOn) { tipOn = false; tip.classList.remove('is-show'); flat.light(false); }
    }
    view.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; if (down && movedFar) { egg(false); return; } egg(overSel(e.clientX, e.clientY), e.clientX, e.clientY); });
    view.addEventListener('pointerleave', function () { egg(false); });
    view.addEventListener('pointerup', function (e) {
      if (e.pointerType === 'mouse' || movedFar) return;
      if (overSel(e.clientX, e.clientY)) { egg(true, e.clientX, e.clientY); clearTimeout(tapTimer); tapTimer = setTimeout(function () { egg(false); }, 2600); }
    });

    /* ---------- go ---------- */
    /* size the stage to its content: copy (or tabs) + the tallest vehicle + a little air, never taller than the screen.
       Kills the empty band between the copy and the vehicle on tall screens. */
    var dock = $('.vs-dock');
    function fitView() {
      var carH = flat.tallest(); if (!carH) return;
      var need = (RES + carH + (PHONE() ? 24 : 40)) / (1 - flat.floor());
      var avail = (window.innerHeight || 800) - (PHONE() ? 0 : dock.offsetHeight);
      var h = Math.round(Math.max(PHONE() ? 300 : 420, Math.min(need, PHONE() ? need : avail)));
      if (Math.abs(h - view.offsetHeight) > 2) { view.style.height = h + 'px'; }
    }
    fitHook = fitView;
    var lastVK = VK();
    var onResize = function () {
      flat.resize(); pill(); posArrows();
      var a = roster.querySelector('[aria-selected="true"]'); if (a) placeKey(a, rsKey);
      updateReserve(); fitView();
      if (VK() !== lastVK) { lastVK = VK(); flat.layout(); }
    };
    if (window.ResizeObserver) new ResizeObserver(onResize).observe(view); else addEventListener('resize', onResize);
    flat.resize(); ui(); posArrows();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { pill(); updateReserve(); var a = roster.querySelector('[aria-selected="true"]'); if (a) placeKey(a, rsKey); });

    // intro: staggered fade-in the first time the stage comes into view
    var reveal = function () { root.classList.add('vs-in'); setTimeout(function () { root.classList.add('vs-settled'); }, 1800); };
    if (reduce || !window.IntersectionObserver) reveal();
    else { var ob = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { ob.disconnect(); reveal(); } }, { threshold: .2 }); ob.observe(stage); }
  }

  /* build each selector shortly before it scrolls into view, so the photos don't compete with the hero */
  function boot() {
    [].forEach.call(document.querySelectorAll('[data-vs]'), function (root) {
      if (!window.IntersectionObserver) { init(root); return; }
      var ob = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { ob.disconnect(); init(root); } }, { rootMargin: '1200px 0px' });
      ob.observe(root);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
