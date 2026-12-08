/* ==========================================================================
   FLEET SELECTOR (component: V2 Fleet) · savoyaground/core/fleet.js
   Markup + layout classes (flt-*) live in Webflow. This file only adds behaviour:
   - Category tabs (.flt-tab): click, or grab the black pill (.flt-tab-pill) and
     drag it to another tab; it snaps to the nearest tab on release.
   - After the pill settles, one gold lap runs around it (.flt-tab-pill.is-lap,
     drawn in fleet.css).
   - Vehicles (.flt-track > .flt-slide): drag / swipe, or click a thumb
     (.flt-thumb). The matching .flt-vehicle details block is shown.
   State classes (Webflow combos): .flt-tab.is-active, .flt-pane.is-active,
   .flt-thumb.is-active, .flt-vehicle.is-active, .flt-tabs.is-dragging,
   .flt-media.is-dragging.
   ========================================================================== */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  function init(section) {
    if (section.dataset.fltReady) return;
    section.dataset.fltReady = '1';

    var bar = section.querySelector('.flt-tabs');
    var pill = section.querySelector('.flt-tab-pill');
    var tabs = Array.prototype.slice.call(section.querySelectorAll('.flt-tab'));
    var panes = Array.prototype.slice.call(section.querySelectorAll('.flt-pane'));
    if (!bar || !pill || !tabs.length) return;

    /* ---------- vehicles inside each pane ---------- */
    panes.forEach(function (pane) {
      var media = pane.querySelector('.flt-media');
      var track = pane.querySelector('.flt-track');
      var thumbs = Array.prototype.slice.call(pane.querySelectorAll('.flt-thumb'));
      var details = Array.prototype.slice.call(pane.querySelectorAll('.flt-vehicle'));
      var count = pane.querySelectorAll('.flt-slide').length;
      var cur = 0;
      if (!media || !track || !count) return;

      function show(i) {
        cur = i;
        track.style.transform = 'translateX(' + (-100 * i) + '%)';
        thumbs.forEach(function (t, k) {
          t.classList.toggle('is-active', k === i);
          t.setAttribute('aria-pressed', k === i ? 'true' : 'false');
        });
        details.forEach(function (d, k) { d.classList.toggle('is-active', k === i); });
      }

      thumbs.forEach(function (t, i) {
        t.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); show(i); });
      });

      var startX = null, startY = 0, dx = 0, horizontal = null;
      media.addEventListener('pointerdown', function (e) {
        if (e.target.closest('.flt-thumb') || e.button > 0) return;
        startX = e.clientX; startY = e.clientY; dx = 0; horizontal = null;
      });
      media.addEventListener('pointermove', function (e) {
        if (startX === null) return;
        dx = e.clientX - startX;
        if (horizontal === null) {
          if (Math.abs(dx) < 6 && Math.abs(e.clientY - startY) < 6) return;
          horizontal = Math.abs(dx) > Math.abs(e.clientY - startY);
          if (!horizontal) { startX = null; return; }
          media.classList.add('is-dragging');
          try { media.setPointerCapture(e.pointerId); } catch (err) {}
        }
        var edge = (cur === 0 && dx > 0) || (cur === count - 1 && dx < 0) ? 0.35 : 1;
        track.style.transform = 'translateX(calc(' + (-100 * cur) + '% + ' + (dx * edge) + 'px))';
      });
      function end() {
        if (startX === null) return;
        startX = null;
        if (!horizontal) return;
        media.classList.remove('is-dragging');
        var w = media.offsetWidth, next = cur;
        if (dx < -w * 0.15) next = Math.min(cur + 1, count - 1);
        if (dx > w * 0.15) next = Math.max(cur - 1, 0);
        show(next);
      }
      media.addEventListener('pointerup', end);
      media.addEventListener('pointercancel', end);
      media.addEventListener('dragstart', function (e) { e.preventDefault(); });

      show(0);
    });

    /* ---------- tabs + sliding pill ---------- */
    function current() { return bar.querySelector('.flt-tab.is-active') || tabs[0]; }

    function movePill(t, instant) {
      if (instant) pill.style.transition = 'none';
      pill.style.width = t.offsetWidth + 'px';
      pill.style.transform = 'translateX(' + t.offsetLeft + 'px)';
      if (instant) { void pill.offsetWidth; pill.style.transition = ''; }
    }

    var lapTimer;
    function lap() {
      if (reduce.matches) return;
      clearTimeout(lapTimer);
      pill.classList.remove('is-lap');
      lapTimer = setTimeout(function () {
        void pill.offsetWidth;
        pill.classList.add('is-lap');
        lapTimer = setTimeout(function () { pill.classList.remove('is-lap'); }, 1250);
      }, 420);
    }

    function select(i, force) {
      var t = tabs[i], changed = !t.classList.contains('is-active');
      tabs.forEach(function (x) {
        var on = x === t;
        x.classList.toggle('is-active', on);
        x.setAttribute('aria-selected', on ? 'true' : 'false');
        x.tabIndex = on ? 0 : -1;
      });
      panes.forEach(function (p, k) { p.classList.toggle('is-active', k === i); });
      movePill(t);
      if (changed || force) lap();
    }

    var dragged = false;
    tabs.forEach(function (t, i) {
      t.setAttribute('role', 'tab');
      t.addEventListener('click', function (e) {
        e.preventDefault();
        if (dragged) { dragged = false; return; }
        select(i);
      });
    });
    bar.setAttribute('role', 'tablist');
    /* tabs are <a> links in Webflow: stop the browser's native link drag so the pill can be grabbed */
    tabs.forEach(function (t) { t.setAttribute('draggable', 'false'); });
    bar.addEventListener('dragstart', function (e) { e.preventDefault(); });
    bar.addEventListener('keydown', function (e) {
      var i = tabs.indexOf(current());
      if (e.key === 'ArrowRight') { e.preventDefault(); select((i + 1) % tabs.length); tabs[(i + 1) % tabs.length].focus(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); select((i - 1 + tabs.length) % tabs.length); tabs[(i - 1 + tabs.length) % tabs.length].focus(); }
    });

    /* grab the black pill (the current tab) and drag it */
    var grab = null;
    bar.addEventListener('pointerdown', function (e) {
      var cur = current();
      if (e.target.closest('.flt-tab') !== cur || e.button > 0) return;
      e.preventDefault();
      grab = { x: e.clientX, left: cur.offsetLeft, moved: false };
      try { bar.setPointerCapture(e.pointerId); } catch (err) {}
    });
    bar.addEventListener('pointermove', function (e) {
      if (!grab) return;
      var dx = e.clientX - grab.x;
      if (!grab.moved && Math.abs(dx) < 4) return;
      grab.moved = true;
      bar.classList.add('is-dragging');
      var last = tabs[tabs.length - 1];
      var min = tabs[0].offsetLeft, max = last.offsetLeft + last.offsetWidth - pill.offsetWidth;
      var x = Math.max(min, Math.min(max, grab.left + dx));
      pill.style.transform = 'translateX(' + x + 'px)';
      var mid = x + pill.offsetWidth / 2;
      tabs.forEach(function (t) {
        t.classList.toggle('is-over', mid >= t.offsetLeft && mid < t.offsetLeft + t.offsetWidth);
      });
    });
    function release() {
      if (!grab) return;
      var moved = grab.moved;
      grab = null;
      bar.classList.remove('is-dragging');
      tabs.forEach(function (t) { t.classList.remove('is-over'); });
      if (!moved) return;
      dragged = true;
      var r = pill.getBoundingClientRect(), mid = r.left + r.width / 2, best = 0, bd = Infinity;
      tabs.forEach(function (t, i) {
        var b = t.getBoundingClientRect(), d = Math.abs(b.left + b.width / 2 - mid);
        if (d < bd) { bd = d; best = i; }
      });
      select(best, true);
      setTimeout(function () { dragged = false; }, 0);
    }
    bar.addEventListener('pointerup', release);
    bar.addEventListener('pointercancel', release);

    var start = tabs.indexOf(current());
    select(start < 0 ? 0 : start);
    pill.classList.remove('is-lap'); clearTimeout(lapTimer);
    movePill(current(), true);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { movePill(current(), true); });
    window.addEventListener('resize', function () { movePill(current(), true); });
  }

  function boot() { document.querySelectorAll('.flt-section').forEach(init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
