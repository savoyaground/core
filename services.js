/* SERVICES · FULL-IMAGE TABS (V2 Services Tabs component, svc2-*). Load with defer.
   All styling lives on the Webflow classes. This script only switches tabs:
   it toggles the svc2-active combo on the tab, thumbnail, panel and photo, runs the
   progress bar (only while the section is at least half on screen), autoplays,
   and adds svc2-zoom to a thumbnail on hover.
   Each tab's data-more sets the second button: a URL = "Learn More", none = "Schedule a Demo". */
(function () {
  var DEMO = { href: 'https://savoya.chilipiper.com/round-robin/discovery-call', label: 'Schedule a Demo' };

  function init(stage) {
    var tabs = [].slice.call(stage.querySelectorAll('.svc2-tab'));
    if (!tabs.length) return;
    var panels = [].slice.call(stage.querySelectorAll('.svc2-panel'));
    var photos = [].slice.call(stage.querySelectorAll('.svc2-photo'));
    var strip = stage.querySelector('.svc2-tabs');
    var more = stage.querySelector('[data-svc2-more]');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var dur = parseFloat(stage.getAttribute('data-svc2-seconds')) * 1000 || 6000;
    var current = 0, inView = false, paused = false, anim = null, first = true;

    function part(tab, cls) { return tab.querySelector(cls); }

    function setCta(tab) {
      if (!more) return;
      var url = tab.getAttribute('data-more');
      more.textContent = url ? 'Learn More' : DEMO.label;
      more.setAttribute('href', url || DEMO.href);
      if (url) more.removeAttribute('target'); else more.setAttribute('target', '_blank');
    }

    function stopBar() {
      if (anim) { anim.onfinish = null; anim.cancel(); anim = null; }
      tabs.forEach(function (t) {
        var bar = part(t, '.svc2-bar'), fill = part(t, '.svc2-fill');
        if (bar) bar.classList.remove('svc2-active');
        if (fill) fill.style.width = '0%';
      });
    }

    function startBar() {
      stopBar();
      if (!inView || reduce) return;
      var tab = tabs[current], bar = part(tab, '.svc2-bar'), fill = part(tab, '.svc2-fill');
      if (!bar || !fill || !fill.animate) return;
      bar.classList.add('svc2-active');
      anim = fill.animate([{ width: '0%' }, { width: '100%' }], { duration: dur, easing: 'linear', fill: 'forwards' });
      anim.onfinish = function () { show(current + 1); };
      if (paused) anim.pause();
    }

    function show(i, focus) {
      current = (i + tabs.length) % tabs.length;
      tabs.forEach(function (t, n) {
        var on = n === current, img = part(t, '.svc2-thumb-img');
        t.classList.toggle('svc2-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.setAttribute('tabindex', on ? '0' : '-1');
        if (img) img.classList.toggle('svc2-active', on);
        if (panels[n]) { panels[n].classList.toggle('svc2-active', on); panels[n].setAttribute('aria-hidden', on ? 'false' : 'true'); }
        if (photos[n]) photos[n].classList.toggle('svc2-active', on);
      });
      setCta(tabs[current]);
      startBar();
      // keep the active tab in view in the phone strip, without moving the page
      if (!first && strip && strip.scrollWidth > strip.clientWidth + 1) {
        var pad = parseFloat(getComputedStyle(strip).paddingLeft) || 0;
        strip.scrollTo({ left: tabs[current].offsetLeft - pad, behavior: reduce ? 'auto' : 'smooth' });
      }
      if (focus) tabs[current].focus();
      first = false;
    }

    tabs.forEach(function (t, n) {
      // Webflow renders the tabs as links: keep them from navigating, keep them focusable
      if (!t.hasAttribute('href')) t.setAttribute('href', '#');
      t.addEventListener('click', function (e) { e.preventDefault(); show(n); });
      var img = part(t, '.svc2-thumb-img');
      if (img) {
        t.addEventListener('mouseenter', function () { img.classList.add('svc2-zoom'); });
        t.addEventListener('mouseleave', function () { img.classList.remove('svc2-zoom'); });
      }
    });

    if (strip) strip.addEventListener('keydown', function (e) {
      var k = e.key;
      if (k === 'ArrowRight' || k === 'ArrowDown') { e.preventDefault(); show(current + 1, true); }
      else if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); show(current - 1, true); }
      else if (k === 'Home') { e.preventDefault(); show(0, true); }
      else if (k === 'End') { e.preventDefault(); show(tabs.length - 1, true); }
    });

    // pause while the pointer is over the section or something in it has keyboard focus
    function setPaused(p) { paused = p; if (anim) { if (p) anim.pause(); else anim.play(); } }
    stage.addEventListener('mouseenter', function () { setPaused(true); });
    stage.addEventListener('mouseleave', function () { setPaused(false); });
    stage.addEventListener('focusin', function () { setPaused(true); });
    stage.addEventListener('focusout', function () { setPaused(false); });

    // run only while at least half the section is on screen; start fresh each time it comes back
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        var vis = entries[0].isIntersecting;
        if (vis === inView) return;
        inView = vis;
        if (vis) startBar(); else stopBar();
      }, { threshold: 0.5 }).observe(stage);
    } else {
      inView = true;
    }
    show(0);
  }

  function boot() { [].forEach.call(document.querySelectorAll('[data-svc2]'), init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
