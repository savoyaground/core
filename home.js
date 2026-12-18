/* ==========================================================
   HOME PAGE · savoyaground/core/home.js
   Page-level scripts for Home V2 / V3 (moved out of the page custom code, Dec 9).
   Link in the page head with defer, BEFORE savoyaground/home home.js (footer),
   so the stat icon order is in place when that file runs.
   ========================================================== */

/* ==========================================================
   STAT ICON ORDER
   Component: Stat Bar (Home variant), order 1M+, 99.8%, 300+, 24/7, 61%. savoyaground/home
   home.js hands out the stat icons in page order; this swaps the ids the moment it publishes them.
   Must run before home/home.js: both are defer, and this file is linked first (head).
   ========================================================== */

(function () {
  var ORDER = ['hsnymvfu', 'cprqqkky', 'jprswwur', 'uhrslskd', 'srnhabba'];
  function reorder(v) {
    var a = v && v.blocks && v.blocks['statbar-icon-block'];
    if (a) a.splice.apply(a, [0, a.length].concat(ORDER));
  }
  var store = window.SavoyaIcons;
  if (store) reorder(store);
  try {
    Object.defineProperty(window, 'SavoyaIcons', {
      configurable: true,
      get: function () { return store; },
      set: function (v) {
        store = v;
        reorder(v);
      }
    });
  } catch (e) {}
})();

/* ==========================================================
   HERO STATUS CARDS
   Component: Hero Parallax > Home variant. Lordicon icons in the status cards ([data-status-icon]),
   card text timing, AI Glare ring around each card, live-dot pulse on the Hero Status Badge.
   Needs the Lordicon element (loaded from the page footer).
   ========================================================== */

(function () {
  // savoyaground/core @ 942cee8 (icons/lordicons)
  var BASE = "https://cdn.jsdelivr.net/gh/savoyaground/core@942cee8ce554c7a78d9d61e35ddd22327b98b784/icons/lordicons/";
  var ICONS = { trip: BASE + "calendar-add.json", flight: BASE + "satellite.json", chauffeur: BASE + "chauffeur.json" };
  var COLORS = "primary:#c56129,secondary:#dd9058";
  function run() {
  document.querySelectorAll("[data-status-icon]").forEach(function (slot) {
    var src = ICONS[slot.dataset.statusIcon];
    if (!src || slot.querySelector("lord-icon")) return;
    slot.innerHTML = '<lord-icon src="' + src + '" trigger="loop(3500)" loading="lazy" colors="' + COLORS + '"></lord-icon>';
  });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();

/* ==========================================================
   BOOKING WIDGET
   Component: Booking Widget (Hero Parallax, Toggle: Booking Widget). Tabs switch the fields; every
   change writes trip_type, pickup, dropoff, date, time, hours, flight onto the Book Now link.
   site.js then adds UTM / gclid / HubSpot ids and opens core.savoya.net.
   Prototype hook: a page with <meta name="savoya-booking-target" content="/retail-prototype">
   sends Book Now there instead (same params). Pages without the meta are unchanged.
   ========================================================== */

(function () {
  var KEYS = ['trip_type', 'pickup', 'dropoff', 'date', 'time', 'hours', 'flight'];
  var TARGET_META = document.querySelector('meta[name="savoya-booking-target"]');
  var TARGET = TARGET_META && TARGET_META.getAttribute('content');
  var A = ' width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var ICON = {
    pin: '<svg' + A + '><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></svg>',
    date: '<svg' + A + '><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4M8 13h.01M12 13h.01M16 13h.01M8 16.5h.01M12 16.5h.01"/></svg>',
    time: '<svg' + A + '><circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M10 2.5h4M18.5 6.5l1.2-1.2"/></svg>',
    hours: '<svg' + A + '><path d="M7 3h10M7 21h10M8 3c0 4.5 8 6 8 9s-8 4.5-8 9M16 3c0 4.5-8 6-8 9s8 4.5 8 9"/></svg>',
    flight: '<svg' + A + '><path d="M21 15.5v-1.8l-7.5-4.7V4.2a1.5 1.5 0 0 0-3 0V9L3 13.7v1.8l7.5-2.3v4.9l-2 1.5v1.4l3.5-1 3.5 1v-1.4l-2-1.5v-4.9z"/></svg>'
  };

  function init(w) {
    if (w.dataset.bwReady) return;
    w.dataset.bwReady = '1';
    var tabs = Array.prototype.slice.call(w.querySelectorAll('[data-trip-tab]'));
    var fields = w.querySelectorAll('[data-bw-field]');
    var link = w.querySelector('[data-bw-submit]') || w.querySelector('.bw-fields > a');
    var form = w.querySelector('form');
    var bar = w.querySelector('.bw-tabs');
    var slider = null;

    w.querySelectorAll('[data-bw-icon]').forEach(function (s) { s.innerHTML = ICON[s.dataset.bwIcon] || ''; });

    function sync() {
      if (!link) return;
      try {
        var url = new URL(link.href);
        if (TARGET) { var tg = new URL(TARGET, location.href); url = new URL(tg.origin + tg.pathname + url.search); }
        KEYS.forEach(function (k) { url.searchParams.delete(k); });
        url.searchParams.set('trip_type', w.dataset.tripType);
        w.querySelectorAll('.bw-input').forEach(function (i) {
          var v = (i.value || '').trim();
          if (!i.disabled && v && i.name) url.searchParams.set(i.name, v);
        });
        link.href = url.toString();
      } catch (_) {}
    }

    // Move the sliding pill under the active tab.
    function moveSlider() {
      if (!slider) return;
      var a = bar.querySelector('.bw-tab.is-active');
      if (!a || !a.offsetWidth) return;
      slider.style.width = a.offsetWidth + 'px';
      slider.style.height = a.offsetHeight + 'px';
      slider.style.transform = 'translate(' + a.offsetLeft + 'px,' + a.offsetTop + 'px)';
    }

    function setType(t) {
      w.dataset.tripType = t;
      tabs.forEach(function (b) {
        var on = b.dataset.tripTab === t;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.tabIndex = on ? 0 : -1;
      });
      fields.forEach(function (f) {
        var show = f.dataset.showFor;
        var vis = !show || show.split(' ').indexOf(t) > -1;
        f.classList.toggle('is-off', !vis);
        var lab = f.querySelector('.bw-label');
        var inp = f.querySelector('.bw-input');
        if (lab && f.dataset.bwLabel === undefined) f.dataset.bwLabel = lab.textContent;
        if (inp && f.dataset.bwPh === undefined) f.dataset.bwPh = inp.getAttribute('placeholder') || '';
        if (lab) lab.textContent = f.getAttribute('data-label-' + t) || f.dataset.bwLabel;
        if (inp && inp.tagName === 'INPUT' && inp.type === 'text') inp.setAttribute('placeholder', f.getAttribute('data-placeholder-' + t) || f.dataset.bwPh);
        if (inp) inp.disabled = !vis;
      });
      moveSlider();
      sync();
    }

    tabs.forEach(function (b, i) {
      b.setAttribute('href', '#');
      b.addEventListener('click', function (e) { e.preventDefault(); setType(b.dataset.tripTab); });
      b.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        var n = tabs[(i + d + tabs.length) % tabs.length];
        setType(n.dataset.tripTab); n.focus();
      });
    });

    w.addEventListener('input', sync);
    w.addEventListener('change', sync);
    if (link) link.addEventListener('mousedown', sync);

    // Enter in a field = Book Now. Stop Webflow from treating it as a form submission.
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault(); e.stopImmediatePropagation();
      sync(); if (link) link.click();
    }, true);

    setType(w.dataset.tripType || 'one_way');

    // Sliding pill: copy the active tab's look, then let the tabs go transparent.
    var first = bar && bar.querySelector('.bw-tab.is-active');
    if (first) {
      var cs = getComputedStyle(first);
      slider = document.createElement('span');
      slider.className = 'bw-tab-slider';
      slider.setAttribute('aria-hidden', 'true');
      slider.style.backgroundColor = cs.backgroundColor;
      slider.style.borderRadius = cs.borderRadius;
      slider.style.boxShadow = cs.boxShadow;
      bar.insertBefore(slider, bar.firstChild);
      bar.classList.add('has-slider');
      moveSlider();
      requestAnimationFrame(function () { requestAnimationFrame(function () { bar.classList.add('is-ready'); }); });
      if (window.ResizeObserver) new ResizeObserver(moveSlider).observe(bar);
      window.addEventListener('resize', moveSlider);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveSlider);
    }
  }

  function run() { document.querySelectorAll('[data-booking-widget]').forEach(init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();

/* ==========================================================
   FADE BLUR
   Class .fade-blur on any block: starts transparent and blurred, sharpens in at 15% on screen.
   Hidden only when Webflow JS runs (.w-mod-js). Still for reduced motion.
   ========================================================== */

(function () {
  function run() {
    var els = document.querySelectorAll('.fade-blur');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.15 });
    els.forEach(function (e) { io.observe(e); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();

/* ==========================================================
   TRUSTED BY LOGO STRIP
   Component: V2 Logo Carousel > Home variant. Dark strip, light label, logos loop right to left,
   pause on hover.
   ========================================================== */

(function () {
  function loop() {
    document.querySelectorAll('.v2-companies .logo-track').forEach(function (track) {
      if (track.classList.contains('is-looping')) return;
      var items = Array.prototype.slice.call(track.children);
      if (!items.length) return;
      // One copy of the set, hidden from screen readers, so the loop is seamless at -50%.
      items.forEach(function (el) {
        var c = el.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        c.setAttribute('alt', '');
        track.appendChild(c);
      });
      track.style.setProperty('--sv-logo-speed', Math.max(24, items.length * 5) + 's');
      track.classList.add('is-looping');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', loop); else loop();
})();

/* ==========================================================
   TESTIMONIALS CAROUSEL
   Section .tst-section (Swiper). Combo classes added by the script: .tst-stage.is-in,
   .tst-wrapper.is-swiper, .tst-swiper.is-dragging, .tst-btn.is-disabled, .tst-cursor.is-on,
   .tst-cursor-icon.is-left. Only CMS items with a Pull Quote show; cards feed Review JSON-LD.
   ========================================================== */

(function () {
  var SWIPER_JS = 'https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js';
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function withSwiper(fn) {
    var done = false;
    function go() { if (done || !window.Swiper) return; done = true; clearInterval(t); fn(); }
    if (window.Swiper) { go(); return; }
    var s = document.querySelector('script[src="' + SWIPER_JS + '"]');
    if (!s) { s = document.createElement('script'); s.src = SWIPER_JS; document.head.appendChild(s); }
    s.addEventListener('load', go);
    // home.js may already be loading the same file for the vehicle selector
    var t = setInterval(go, 150);
    setTimeout(function () { clearInterval(t); }, 15000);
  }

  function px(v) { return parseFloat(v) || 0; }

  function reviewSchema(root) {
    root.querySelectorAll('.tst-card').forEach(function (c) {
      if (!c.dataset.review || !c.dataset.author) return;
      var s = document.createElement('script');
      s.type = 'application/ld+json';
      s.text = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Review', itemReviewed: { '@type': 'Organization', name: 'Savoya' }, author: { '@type': 'Person', name: c.dataset.author }, reviewBody: c.dataset.review });
      document.head.appendChild(s);
    });
  }

  function init(section) {
    if (section.dataset.tstReady) return;
    section.dataset.tstReady = '1';
    var stage = section.querySelector('.tst-stage');
    var el = section.querySelector('.tst-swiper');
    var wrap = section.querySelector('.tst-wrapper');
    var header = section.querySelector('.tst-header');
    var count = section.querySelector('.tst-count');
    var prev = section.querySelector('.tst-btn.is-prev');
    var next = section.querySelector('.tst-btn.is-next');
    var cur = section.querySelector('.tst-cursor');
    var curIcon = cur && cur.querySelector('.tst-cursor-icon');
    if (!stage || !el || !wrap) return;

    // Only cards with a Pull Quote.
    Array.prototype.slice.call(wrap.querySelectorAll('.tst-slide')).forEach(function (s) {
      var q = s.querySelector('.tst-quote');
      if (!q || q.classList.contains('w-dyn-bind-empty') || !q.textContent.trim()) s.remove();
    });
    var slides = wrap.querySelectorAll('.tst-slide');
    slides.forEach(function (s, i) { s.style.setProperty('--tst-i', Math.min(i, 4)); });
    reviewSchema(section);
    if (!slides.length) { section.style.display = 'none'; return; }

    // Cards rise in when the section is 20% on screen.
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { stage.classList.add('is-in'); io.disconnect(); }
      }, { threshold: 0.2 });
      io.observe(stage);
    } else stage.classList.add('is-in');

    // Gutter + gap are read from the Designer styles (before .is-swiper zeroes them),
    // so the cards line up with the heading at every breakpoint.
    function gutter() { return header ? px(getComputedStyle(header).paddingLeft) : 0; }
    var GAP = { main: px(getComputedStyle(wrap).columnGap) || 24 };
    function gap() { return window.innerWidth <= 991 ? 16 : GAP.main; }

    withSwiper(function () {
      if (el.swiper) return;
      wrap.classList.add('is-swiper');
      var hovering = false;
      var sw = new window.Swiper(el, {
        wrapperClass: 'tst-wrapper',
        slideClass: 'tst-slide',
        slidesPerView: 'auto',
        spaceBetween: gap(),
        slidesOffsetBefore: gutter(),
        slidesOffsetAfter: gutter(),
        speed: REDUCED ? 0 : 650,
        grabCursor: true,
        rewind: true,
        threshold: 6,
        resistanceRatio: 0.6,
        watchOverflow: true,
        keyboard: { enabled: true, onlyInViewport: true },
        a11y: { enabled: true, prevSlideMessage: 'Previous testimonial', nextSlideMessage: 'Next testimonial' },
        on: {
          touchStart: function () { el.classList.add('is-dragging'); showCursor(); },
          touchEnd: function () { el.classList.remove('is-dragging'); showCursor(); },
          resize: function (s) {
            var g = gutter(), sp = gap();
            if (g !== s.params.slidesOffsetBefore || sp !== s.params.spaceBetween) {
              s.params.slidesOffsetBefore = s.params.slidesOffsetAfter = g;
              s.params.spaceBetween = sp;
              s.update();
            }
          }
        }
      });

      function update() {
        var pages = Math.max(1, sw.snapGrid.length);
        var n = Math.min(pages, (sw.snapIndex || 0) + 1);
        if (count) count.textContent = n + ' / ' + pages;
        var locked = sw.isLocked || pages < 2;
        [prev, next].forEach(function (b) {
          if (!b) return;
          b.classList.toggle('is-disabled', locked);
          b.disabled = locked;
        });
        showCursor();
      }
      sw.on('slideChange snapIndexChange snapGridLengthChange update resize', update);

      if (prev) prev.addEventListener('click', function () { sw.slidePrev(); });
      if (next) next.addEventListener('click', function () { sw.slideNext(); });

      // Hover arrow: left half of the cards = back, right half = forward. Click (not drag) moves.
      var side = 1, lastY = 0;
      function showCursor() {
        if (cur) cur.classList.toggle('is-on', hovering && !sw.isLocked && !el.classList.contains('is-dragging'));
      }
      function moveCursor(e) {
        if (!cur) return;
        var r = stage.getBoundingClientRect();
        side = (e.clientX - r.left) < r.width / 2 ? -1 : 1;
        lastY = e.clientY - r.top;
        var edge = Math.max(40, Math.min(gutter() + 28, 96));
        var x = side < 0 ? edge : r.width - edge;
        var y = Math.max(36, Math.min(r.height - 36, lastY));
        cur.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
        if (curIcon) curIcon.classList.toggle('is-left', side < 0);
      }

      stage.addEventListener('mouseenter', function (e) {
        hovering = true;
        if (cur) { cur.style.transition = 'opacity .25s ease'; moveCursor(e); cur.offsetWidth; cur.style.transition = ''; }
        showCursor();
      });
      stage.addEventListener('mousemove', moveCursor);
      stage.addEventListener('mouseleave', function () { hovering = false; showCursor(); });
      sw.on('click', function (s, e) {
        if (!e || e.pointerType === 'touch' || !matchMedia('(hover:hover)').matches) return;
        var r = stage.getBoundingClientRect();
        if ((e.clientX - r.left) < r.width / 2) sw.slidePrev(); else sw.slideNext();
      });

      update();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { sw.update(); });
    });
  }

  function run() { document.querySelectorAll('.tst-section').forEach(init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();

/* ==========================================================
   TEAM CARDS · FIRST ROLE (Dec 17)
   Option (off by default): <meta name="savoya-aud-first" content="a travel manager">. Moves the role whose
   data-role (or title) matches to the front of the list on this page only. Runs before the entrance and
   the panel code, so numbering, Prev / Next and the sentence follow the new order.
   ========================================================== */

(function () {
  var m = document.querySelector('meta[name="savoya-aud-first"]');
  var want = m && (m.content || "").trim().toLowerCase();
  if (!want) return;
  document.querySelectorAll("[data-aud] .aud-grid").forEach(function (grid) {
    var items = Array.prototype.slice.call(grid.querySelectorAll(".aud-item"));
    var hit = items.filter(function (el) {
      var t = el.querySelector(".aud-title");
      return (el.dataset.role || "").trim().toLowerCase() === want || (t && t.textContent.trim().toLowerCase() === want);
    })[0];
    if (hit && hit !== items[0] && hit.parentNode === items[0].parentNode) items[0].parentNode.insertBefore(hit, items[0]);
  });
})();

/* ==========================================================
   TEAM CARDS · ENTRANCE
   Component: V2 Team Cards ([data-aud]). Cards fade in 175ms apart, then chip, title, arrow,
   benefit line. Same code as the Technology page (still inline there).
   ========================================================== */

(function () {
  var STAGGER = 175, FADE = 1000;
  function setup() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.querySelectorAll('[data-aud] .aud-grid').forEach(function (grid) {
      var steps = [];
      grid.querySelectorAll('.aud-item').forEach(function (item, k) {
        var at = k * STAGGER;
        steps.push([item, at]);
        ['.aud-chip', '.aud-title', '.aud-arrow', '.aud-benefit'].forEach(function (sel, j) {
          var el = item.querySelector(sel);
          if (el) steps.push([el, at + (j + 1) * STAGGER]);
        });
      });
      steps.forEach(function (s) { s[0].classList.add('aud-fade'); });
      var io = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        io.disconnect();
        var end = 0;
        steps.forEach(function (s) {
          s[0].style.transitionDelay = s[1] + 'ms';
          s[0].classList.add('aud-fade-on');
          end = Math.max(end, s[1]);
        });
        // hand the elements back to their normal hover / open transitions
        setTimeout(function () {
          steps.forEach(function (s) { s[0].classList.remove('aud-fade', 'aud-fade-on'); s[0].style.transitionDelay = ''; });
        }, end + FADE + 100);
      }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
      io.observe(grid);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
})();

/* ==========================================================
   TEAM CARDS · INTERACTION + DARK PANEL
   Click a card: photo flies into the dark split panel, copy comes in line by line.
   Prev / Next switch teams. Close or Escape reverse.
   ========================================================== */

/* AUDIENCE CARDS v2.1 (Dec 14). Click a card: its photo flies into the split panel, copy comes in
   line by line. Prev / Next switch teams. Close or Escape reverse.
   Option (off by default): data-aud-keep on .aud-stage, or <meta name="savoya-aud-keep" content="1">.
   The role list stays on screen while the
   panel is open. Only the photo, benefit and arrow transition out; the panel takes their
   place under the list. The active thumb follows the open team (Prev / Next, arrow keys,
   or a click on another role). Without the attribute, behavior is unchanged. */
(function () {
  var EASE_FLY = "cubic-bezier(.16,1,.3,1)";
  var EASE_OUT = "cubic-bezier(.22,.72,.23,1)";

  function init(stage) {
    if (stage.dataset.audReady) return;
    stage.dataset.audReady = "1";
    var grid = stage.querySelector(".aud-grid");
    var detail = stage.querySelector(".aud-detail");
    if (!grid || !detail) return;
    var keep = stage.hasAttribute("data-aud-keep") || !!document.querySelector('meta[name="savoya-aud-keep"]');
    if (keep) stage.setAttribute("data-aud-keep", "");
    /* Option (off by default, needs keep): <meta name="savoya-aud-tall" content="1">. Full-height section,
       open and closed states the same height at every width, dash bullets. Styles: home.css TEAM CARDS · TALL */
    if (keep && document.querySelector('meta[name="savoya-aud-tall"]')) stage.setAttribute("data-aud-tall", "");
    var copy = detail.querySelector(".aud-detail-copy");
    var slot = detail.querySelector(".aud-detail-photo");
    var close = detail.querySelector(".aud-close");
    var eyebrow = detail.querySelector(".aud-detail-eyebrow");
    var title = detail.querySelector(".aud-detail-title");
    var desc = detail.querySelector(".aud-detail-desc");
    var list = detail.querySelector(".aud-detail-list");
    var prev = detail.querySelector(".aud-prev");
    var next = detail.querySelector(".aud-next");
    var count = detail.querySelector(".aud-count");
    var items = Array.prototype.slice.call(stage.querySelectorAll(".aud-item"));
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    var ACTIVE = [".aud-card", ".aud-photo", ".aud-title", ".aud-arrow", ".aud-benefit", ".aud-thumb"];
    var selected = null, motion = null, sliding = false;
    var phone = window.matchMedia("(max-width: 767px)");
    /* Phone + keep: iPhone-style push. The list slides away to the left, the panel slides in from the right */
    function pager() { return keep && phone.matches; }

    function q(el, s) { return el ? el.querySelector(s) : null; }
    function text(el) { return el ? el.textContent.trim() : ""; }
    function rect(el) {
      var b = stage.getBoundingClientRect();
      /* The featured photo may be mid Ken Burns: measure its layout box, not its scaled one */
      if (el.classList.contains("aud-photo") && el.offsetParent) {
        var p = el.offsetParent.getBoundingClientRect();
        return { left: p.left + el.offsetLeft - b.left, top: p.top + el.offsetTop - b.top, width: el.offsetWidth, height: el.offsetHeight };
      }
      var r = el.getBoundingClientRect();
      return { left: r.left - b.left, top: r.top - b.top, width: r.width, height: r.height };
    }
    function frame(r, radius) {
      return { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", borderRadius: radius };
    }
    function anim(el, frames, opts) {
      if (!el || reduce.matches || !el.animate) return Promise.resolve();
      opts.fill = "both";
      return el.animate(frames, opts).finished.catch(function () {});
    }
    function clear(els) {
      els.forEach(function (el) { if (el && el.getAnimations) el.getAnimations().forEach(function (a) { a.cancel(); }); });
    }
    function cardRadius(item) { return getComputedStyle(q(item, ".aud-media") || item).borderTopLeftRadius; }
    function srcRadius(item, src) { return keep ? getComputedStyle(src).borderTopLeftRadius : cardRadius(item); }
    function stacked() { return slot.offsetWidth >= detail.offsetWidth - 2; }
    function slotRadius() {
      var r = getComputedStyle(detail).borderTopLeftRadius || "24px";
      return stacked() ? r + " " + r + " 0 0" : r + " 0 0 " + r;
    }
    /* Where the photo flies from / back to: the big photo when it is shown, else the thumb */
    function source(item) {
      var photo = q(item, ".aud-photo");
      if (!keep || (photo && photo.offsetWidth)) return photo;
      return q(item, ".aud-thumb") || photo;
    }
    function setActive(i) {
      items.forEach(function (el, k) {
        ACTIVE.forEach(function (s) { var e = q(el, s); if (e) e.classList.toggle("is-active", k === i); });
      });
      var card = q(items[i], ".aud-card");
      if (card) card.dispatchEvent(new Event("focus")); /* keeps PersonaHover and the sentence in sync */
    }
    function lines() {
      return [eyebrow, title, desc].concat(Array.prototype.slice.call(list.children)).filter(Boolean);
    }
    function fill(i) {
      var item = items[i], card = q(item, ".aud-card"), data = q(item, ".aud-data");
      eyebrow.textContent = text(q(card, ".aud-chip"));
      title.textContent = text(q(card, ".aud-title"));
      desc.textContent = text(q(data, ".aud-data-desc"));
      list.innerHTML = "";
      (data ? data.querySelectorAll("li") : []).forEach(function (li) {
        var n = document.createElement("li"); n.textContent = text(li); list.appendChild(n);
      });
      if (count) count.textContent = (i + 1) + " / " + items.length;
      if (keep) items.forEach(function (el, k) { var c = q(el, ".aud-card"); if (c) c.setAttribute("aria-current", k === i ? "true" : "false"); });
    }
    function textIn(delay, quick) {
      return Promise.all(lines().map(function (el, k) {
        return anim(el, [{ opacity: 0, transform: "translateY(" + (quick ? 8 : 14) + "px)" }, { opacity: 1, transform: "none" }],
          { duration: quick ? 320 : 460, delay: delay + k * (quick ? 40 : 70), easing: EASE_OUT });
      }));
    }
    function makeMotion(src) {
      var wrap = document.createElement("div");
      wrap.className = "aud-motion";
      var img = document.createElement("img");
      img.src = src; img.alt = ""; img.className = "aud-motion-img";
      wrap.appendChild(img);
      stage.appendChild(wrap);
      return wrap;
    }
    function placeMotion() {
      if (!motion || sliding || !stage.classList.contains("is-open")) return;
      var f = frame(rect(slot), slotRadius());
      for (var k in f) motion.style[k] = f[k];
    }
    function others(i) { return items.filter(function (_, k) { return k !== i; }); }
    function bringIntoView() {
      var el = keep && stacked() ? detail : stage;
      var top = el.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.35) {
        window.scrollTo({ top: window.pageYOffset + top - 90, behavior: reduce.matches ? "auto" : "smooth" });
      }
    }

    function openPager(i) {
      selected = i;
      var item = items[i], photo = q(item, ".aud-photo");
      setActive(i);
      fill(i);
      var h0 = stage.offsetHeight, w = stage.offsetWidth;
      stage.setAttribute("data-motion", "");
      stage.classList.add("is-open");
      motion = makeMotion(photo.currentSrc || photo.src);
      placeMotion();
      sliding = true;
      var h1 = stage.offsetHeight;
      bringIntoView();
      lines().forEach(function (el) { el.style.opacity = "0"; });
      var push = [{ transform: "translateX(" + w + "px)" }, { transform: "none" }];
      Promise.all([
        anim(grid, [{ transform: "none", opacity: 1 }, { transform: "translateX(-30%)", opacity: 0 }], { duration: 460, easing: EASE_OUT }),
        anim(detail, push, { duration: 520, easing: EASE_FLY }),
        anim(motion, push, { duration: 520, easing: EASE_FLY }),
        anim(stage, [{ height: h0 + "px" }, { height: h1 + "px" }], { duration: 460, easing: EASE_OUT }),
        textIn(260)
      ]).then(function () {
        sliding = false;
        lines().forEach(function (el) { el.style.opacity = ""; });
        clear([grid, detail, motion, stage].concat(lines()));
        placeMotion();
        stage.classList.add("is-settled");
        stage.removeAttribute("data-motion");
        close.focus({ preventScroll: true });
      });
    }
    function shutPager() {
      var item = items[selected];
      var h0 = stage.offsetHeight, w = stage.offsetWidth;
      stage.setAttribute("data-motion", "");
      stage.classList.remove("is-settled");
      stage.classList.add("is-closing");
      stage.classList.remove("is-open");
      sliding = true;
      var h1 = stage.offsetHeight;
      var pop = [{ transform: "none" }, { transform: "translateX(" + w + "px)" }];
      Promise.all([
        anim(grid, [{ transform: "translateX(-30%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 460, easing: EASE_OUT }),
        anim(detail, pop, { duration: 460, easing: EASE_FLY }),
        anim(motion, pop, { duration: 460, easing: EASE_FLY }),
        anim(stage, [{ height: h0 + "px" }, { height: h1 + "px" }], { duration: 460, easing: EASE_OUT })
      ]).then(function () {
        sliding = false;
        stage.classList.remove("is-closing");
        motion.remove(); motion = null;
        clear([grid, detail, stage]);
        selected = null;
        stage.removeAttribute("data-motion");
        var card = q(item, ".aud-card");
        if (card) card.focus({ preventScroll: true });
      });
    }

    function open(i) {
      if (selected !== null || stage.hasAttribute("data-motion")) return;
      if (pager()) return openPager(i);
      selected = i;
      var item = items[i], photo = q(item, ".aud-photo");
      if (keep) setActive(i);
      fill(i);
      var src = source(item);
      var from = rect(src);
      motion = makeMotion(photo.currentSrc || photo.src);
      stage.setAttribute("data-motion", "");
      stage.classList.add("is-open");
      if (!keep) { grid.setAttribute("inert", ""); grid.setAttribute("aria-hidden", "true"); }
      placeMotion();
      var to = rect(slot);
      bringIntoView();
      lines().forEach(function (el) { el.style.opacity = "0"; });
      var steps = [
        anim(motion, [frame(from, srcRadius(item, src)), frame(to, slotRadius())], { duration: 680, easing: EASE_FLY }),
        anim(q(motion, "img"), [{ transform: "scale(1)" }, { transform: "scale(1.08)", offset: .55 }, { transform: "scale(1)" }], { duration: 900, easing: EASE_OUT }),
        anim(detail, [{ opacity: 0 }, { opacity: 1 }], { duration: 360, delay: 120, easing: EASE_OUT }),
        anim(close, [{ opacity: 0, transform: "translateY(-6px)" }, { opacity: 1, transform: "none" }], { duration: 360, delay: 380, easing: EASE_OUT }),
        textIn(300)
      ];
      if (!keep) {
        steps.push(anim(photo, [{ opacity: 1 }, { opacity: 0 }], { duration: 120 }));
        others(i).forEach(function (o, k) {
          steps.push(anim(o, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.96)" }], { duration: 320, delay: k * 30, easing: EASE_OUT }));
        });
      }
      Promise.all(steps).then(function () {
        lines().forEach(function (el) { el.style.opacity = ""; });
        clear([motion, q(motion, "img"), detail, close, photo].concat(lines(), items));
        stage.classList.add("is-settled");
        stage.removeAttribute("data-motion");
        close.focus({ preventScroll: true });
      });
    }

    function goTo(i, dir) {
      if (selected === null || i === selected || stage.hasAttribute("data-motion")) return;
      stage.setAttribute("data-motion", "");
      if (keep) setActive(i);
      var photo = q(items[i], ".aud-photo");
      var outgoing = motion.lastElementChild;
      var incoming = document.createElement("img");
      incoming.src = photo.currentSrc || photo.src; incoming.alt = ""; incoming.className = "aud-motion-img";
      motion.appendChild(incoming);
      var dx = dir > 0 ? 24 : -24;
      var imgIn = pager()
        ? Promise.all([
            anim(incoming, [{ transform: "translateX(" + (dir > 0 ? 100 : -100) + "%)" }, { transform: "none" }], { duration: 460, easing: EASE_FLY }),
            anim(outgoing, [{ transform: "none" }, { transform: "translateX(" + (dir > 0 ? -100 : 100) + "%)" }], { duration: 460, easing: EASE_FLY })
          ])
        : anim(incoming, [{ opacity: 0, transform: "scale(1.06)" }, { opacity: 1, transform: "scale(1)" }], { duration: 480, easing: EASE_OUT });
      Promise.all([
        imgIn,
        Promise.all(lines().map(function (el) {
          return anim(el, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateX(" + (-dx) + "px)" }], { duration: 150, easing: "ease-in" });
        }))
      ]).then(function () {
        clear(lines());
        selected = i;
        fill(i);
        lines().forEach(function (el) { el.style.opacity = "0"; });
        return textIn(0, true);
      }).then(function () {
        lines().forEach(function (el) { el.style.opacity = ""; });
        clear(lines().concat([incoming]));
        if (outgoing) outgoing.remove();
        stage.removeAttribute("data-motion");
      });
    }
    function go(step) {
      if (selected === null) return;
      goTo((selected + step + items.length) % items.length, step);
    }

    function shut() {
      if (selected === null || stage.hasAttribute("data-motion")) return;
      if (pager()) return shutPager();
      var item = items[selected], photo = q(item, ".aud-photo");
      stage.setAttribute("data-motion", "");
      stage.classList.remove("is-settled");
      var src = source(item);
      if (!keep) photo.style.opacity = "0";
      var from = rect(motion), to = rect(src);
      /* Panel above the list (tablet / phone): the list shifts when it closes, so fade instead of flying back */
      var fly = !(keep && src !== photo);
      var steps = [
        fly ? anim(motion, [frame(from, motion.style.borderRadius), frame(to, srcRadius(item, src))], { duration: 520, easing: EASE_FLY })
            : anim(motion, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: EASE_OUT }),
        anim(copy, [{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: "ease-in" }),
        anim(detail, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 80, easing: EASE_OUT })
      ];
      if (!keep) {
        others(selected).forEach(function (o, k) {
          steps.push(anim(o, [{ opacity: 0, transform: "scale(.96)" }, { opacity: 1, transform: "none" }], { duration: 380, delay: 160 + k * 40, easing: EASE_OUT }));
        });
      }
      Promise.all(steps).then(function () {
        /* Show the real photo without its fade, then drop the flying copy: no flash */
        photo.style.transition = "none";
        photo.style.opacity = "";
        stage.classList.remove("is-open");
        void photo.offsetWidth;
        motion.remove(); motion = null;
        requestAnimationFrame(function () { photo.style.transition = ""; });
        clear([detail, copy].concat(items));
        var card = q(item, ".aud-card");
        selected = null;
        stage.removeAttribute("data-motion");
        if (!keep) { grid.removeAttribute("inert"); grid.removeAttribute("aria-hidden"); }
        if (card) card.focus({ preventScroll: true });
      });
    }

    items.forEach(function (item, i) {
      var card = q(item, ".aud-card");
      if (!card) return;
      card.setAttribute("role", "button");
      card.setAttribute("aria-haspopup", "dialog");
      function pick(e) {
        e.preventDefault();
        if (keep && selected !== null) goTo(i, i > selected ? 1 : -1); else open(i);
      }
      card.addEventListener("click", pick);
      card.addEventListener("keydown", function (e) { if (e.key === " ") pick(e); });
    });
    close.addEventListener("click", function (e) { e.preventDefault(); shut(); });
    if (prev) prev.addEventListener("click", function (e) { e.preventDefault(); go(-1); });
    if (next) next.addEventListener("click", function (e) { e.preventDefault(); go(1); });
    stage.addEventListener("keydown", function (e) {
      if (selected === null) return;
      if (e.key === "Escape") shut();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    });
    /* Swipe the panel left / right for the next / previous team */
    var sx = null, sy = 0;
    detail.addEventListener("touchstart", function (e) { var t = e.touches[0]; sx = t.clientX; sy = t.clientY; }, { passive: true });
    detail.addEventListener("touchend", function (e) {
      if (sx === null) return;
      var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      sx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
    }, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(placeMotion).observe(stage);
    /* Option (off by default): <meta name="savoya-aud-open" content="1">. The panel starts open on the first
       role, with no motion, scroll or focus change. Close works as usual. Not on phones with keep (the panel
       would push the list off screen there).
       content="fade" (Dec 18): same, but the panel waits hidden and fades up when the section scrolls into view
       (photo and panel rise 24px, then the copy comes in line by line). Reduced motion: shown at once. */
    var openMeta = document.querySelector('meta[name="savoya-aud-open"]');
    if (openMeta && !pager() && items.length) {
      selected = 0;
      if (keep) setActive(0);
      fill(0);
      var p0 = q(items[0], ".aud-photo");
      motion = makeMotion(p0 ? (p0.currentSrc || p0.src) : "");
      stage.classList.add("is-open", "is-settled");
      if (!keep) { grid.setAttribute("inert", ""); grid.setAttribute("aria-hidden", "true"); }
      placeMotion();
      if (openMeta.getAttribute("content") === "fade" && !reduce.matches && "IntersectionObserver" in window) {
        stage.setAttribute("data-aud-await", "");
        var io = new IntersectionObserver(function (es) {
          if (!es[0].isIntersecting) return;
          io.disconnect();
          var rise = [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }];
          lines().forEach(function (el) { el.style.opacity = "0"; });
          stage.removeAttribute("data-aud-await");
          Promise.all([
            anim(motion, rise, { duration: 900, easing: EASE_OUT }),
            anim(detail, rise, { duration: 900, delay: 80, easing: EASE_OUT }),
            textIn(380)
          ]).then(function () {
            lines().forEach(function (el) { el.style.opacity = ""; });
            clear([motion, detail].concat(lines()));
          });
        }, { threshold: .3 });
        io.observe(stage);
      }
    }
  }
  function boot() { document.querySelectorAll("[data-aud]").forEach(init); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();

/* PERSONA HOVER v1.2 (Dec 14, moved from the Webflow-registered PersonaHover 1.1.0 script).
   Option (off by default): <meta name="savoya-aud-hover" content="1">. Hover or focus a role to make it
   active (card, photo, title, arrow, benefit, thumb get is-active) and swap the sentence copy
   (data-role / data-need): old words fade out, new words fade in slower. The sentence block keeps the
   height of its longest version at every width, so nothing below it jumps. */
(function(){if(!document.querySelector('meta[name="savoya-aud-hover"]'))return;
var Q=['.aud-card','.aud-photo','.aud-title','.aud-arrow','.aud-benefit','.aud-thumb'],rm=matchMedia('(prefers-reduced-motion: reduce)');
function init(st){if(st.dataset.audHover)return;st.dataset.audHover='1';var it=[].slice.call(st.querySelectorAll('.aud-item'));if(!it.length)return;
var sec=st.closest('.aud-section'),r=sec&&sec.querySelector('.aud-sentence-role'),n=sec&&sec.querySelector('.aud-sentence-need'),cur=-1;
/* Fixed height (Dec 14): invisible copies of every sentence share one grid cell with the live one, so the block is always as tall as the longest sentence at any width */
var h2=sec&&sec.querySelector('.aud-sentence');if(h2&&!h2.parentNode.classList.contains('aud-sentence-wrap')){var wrap=document.createElement('div');wrap.className='aud-sentence-wrap';wrap.style.cssText='display:grid';h2.parentNode.insertBefore(wrap,h2);wrap.appendChild(h2);h2.style.gridArea='1/1';
it.forEach(function(el){var g=h2.cloneNode(true);g.classList.remove('fade-in');g.setAttribute('aria-hidden','true');g.style.cssText='grid-area:1/1;visibility:hidden;pointer-events:none';var gr=g.querySelector('.aud-sentence-role'),gn=g.querySelector('.aud-sentence-need');if(gr&&el.dataset.role)gr.textContent=el.dataset.role;if(gn&&el.dataset.need)gn.textContent=el.dataset.need;wrap.insertBefore(g,h2)})}
function swap(el,t){if(!el||!t)return;if(el._to===undefined&&el.textContent===t){el._to=t;return}if(el._to===t)return;el._to=t;
/* Fade the old words out, then the new words in, slower (Dec 14) */
if(!el.animate||rm.matches){el.textContent=t;return}
var ez='cubic-bezier(.25,.1,.25,1)',tok=(el._tok||0)+1;el._tok=tok;
el.getAnimations().forEach(function(a){a.cancel()});
var out=el.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-4px)'}],{duration:350,easing:ez,fill:'forwards'});
out.finished.then(function(){if(el._tok!==tok)return;el.textContent=t;out.cancel();
el.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:900,easing:ez,fill:'backwards'})}).catch(function(){})}
function set(i){if(i===cur)return;cur=i;it.forEach(function(el,k){Q.forEach(function(q){var e=el.querySelector(q);if(e)e.classList.toggle('is-active',k===i)})});var d=it[i].dataset;swap(r,d.role);swap(n,d.need)}
it.forEach(function(el,k){var c=el.querySelector('.aud-card');if(!c)return;c.addEventListener('mouseenter',function(){if(!st.classList.contains('is-open'))set(k)});c.addEventListener('focus',function(){set(k)})});set(0)}
function boot(){document.querySelectorAll('.aud-photo').forEach(function(i){i.loading='eager';i.decoding='async'});document.querySelectorAll('[data-aud]').forEach(init)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot()})();

/* BOOKING WIDGET · INTRO (Dec 18). Option (off by default): <meta name="savoya-bw-intro" content="1">.
   The widget leads the hero: it rises in first, then its parts come in one by one, 150ms apart (trip tabs,
   each visible field, Book Now). It starts when the hero video starts playing (or right away without a video;
   1.5s at the latest). To have the headline follow it, set savoya-hero-video-lead to about 1400.
   Styles: home.css BOOKING WIDGET · INTRO. Reduced motion: shown at once. */
(function () {
  var STEP = 150;
  function boot() {
    if (!document.querySelector('meta[name="savoya-bw-intro"]')) return;
    var box = document.querySelector('.v2-hero-parallax > .hero-booking'); if (!box) return;
    var w = box.querySelector('.bw-widget'); if (!w) return;
    var parts = [w.querySelector('.bw-tabs')].concat([].slice.call(w.querySelectorAll('.bw-field:not(.is-off)')), [w.querySelector('.bw-link')]).filter(Boolean);
    parts.forEach(function (el, k) { el.classList.add('bw-part'); el.style.setProperty('--bw-i', k); });
    box.setAttribute('data-bw-intro', '');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { box.classList.add('is-bw-in'); return; }
    var done = false;
    function go() {
      if (done) return; done = true;
      requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add('is-bw-in'); }); });
      // once in, drop the stagger so later field swaps (trip tabs) are not delayed
      setTimeout(function () { parts.forEach(function (el) { el.style.removeProperty('--bw-i'); }); box.classList.add('is-bw-done'); }, 900 + parts.length * STEP);
    }
    var video = document.querySelector('.v2-hero-parallax .hero-video');
    if (!video) { setTimeout(go, 250); return; }
    if (video.classList.contains('is-ready')) { go(); return; }
    new MutationObserver(function (m, o) { if (video.classList.contains('is-ready')) { o.disconnect(); go(); } }).observe(video, { attributes: true, attributeFilter: ['class'] });
    setTimeout(go, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

/* SECTION HEADINGS · WORD FADE (Dec 18). Option (off by default): <meta name="savoya-h-words" content="1">.
   Section headings fade in word by word when they scroll into view, the same fade as the hero headline
   (animation.css Word Fade: 700ms, 45ms apart), and the last word turns gold (.highlight-last-word).
   One-word headings stay plain. Reduced motion: animation.css shows them at once. */
(function () {
  var SEL = '.v2-split-h2, .heading-2-v2, .xp-h2, .flt-heading, .wws-h2, .ptr-h2';
  function split(h) {
    var words = h.textContent.trim().split(/\s+/); if (!words[0]) return false;
    h.textContent = '';
    words.forEach(function (w, i) {
      var s = document.createElement('span');
      s.className = 'word-fade-item' + (i === words.length - 1 && words.length > 1 ? ' highlight-last-word' : '');
      s.style.setProperty('--word-index', i); s.textContent = w; h.appendChild(s);
      if (i < words.length - 1) h.appendChild(document.createTextNode(' '));
    });
    h.classList.add('word-fade-host', 'word-fade-target', 'savoya-h-words');
    return true;
  }
  function boot() {
    if (!document.querySelector('meta[name="savoya-h-words"]')) return;
    var hs = [].filter.call(document.querySelectorAll(SEL), function (h) {
      return !h.closest('.character-fade, .quote-card') && !h.querySelector('.word-fade-item, .highlight-last-word') && h.children.length === 0;
    }).filter(split);
    var play = function (h) { requestAnimationFrame(function () { requestAnimationFrame(function () { h.classList.add('word-fade-play'); }); }); };
    if (!window.IntersectionObserver) { hs.forEach(play); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); play(e.target); } }); }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });
    hs.forEach(function (h) { io.observe(h); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
