/* SERVICES · FULL-IMAGE TABS (svc2-*). Webflow component: V2 Services Tabs. Load with defer. */
(function () {
  document.querySelectorAll('[data-svc2]').forEach(function (stage) {
    var tabs = [].slice.call(stage.querySelectorAll('.svc2-tab'));
    var panels = [].slice.call(stage.querySelectorAll('.svc2-panel'));
    var photos = [].slice.call(stage.querySelectorAll('.svc2-photo'));
    var strip = stage.querySelector('.svc2-tabs');
    var more = stage.querySelector('[data-svc2-more]');
    var demo = { href: 'https://savoya.chilipiper.com/round-robin/discovery-call', label: 'Schedule a Demo' };
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var current = 0, inView = false, first = true;

    function setCta(tab) {
      if (!more) return;
      var url = tab.getAttribute('data-more');
      more.textContent = url ? 'Learn More' : demo.label;
      more.href = url || demo.href;
      if (url) more.removeAttribute('target'); else more.target = '_blank';
    }

    function show(i, focus) {
      current = (i + tabs.length) % tabs.length;
      tabs.forEach(function (t, n) {
        var on = n === current;
        t.classList.toggle('svc2-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        panels[n].classList.toggle('svc2-active', on);
        panels[n].hidden = !on;
        photos[n].classList.toggle('svc2-active', on);
      });
      setCta(tabs[current]);
      restart();
      // keep the active tab visible in the mobile strip without moving the page
      if (!first && strip.scrollWidth > strip.clientWidth) {
        var t = tabs[current];
        strip.scrollTo({ left: t.offsetLeft - parseFloat(getComputedStyle(strip).paddingLeft), behavior: reduce ? 'auto' : 'smooth' });
      }
      if (focus) tabs[current].focus();
      first = false;
    }

    function restart() {
      // re-trigger the CSS fill animation on the active tab
      stage.classList.remove('svc2-running');
      void stage.offsetWidth;
      if (inView && !reduce) stage.classList.add('svc2-running');
    }

    tabs.forEach(function (t, n) {
      // Webflow renders the tabs as links: keep them from navigating, and make them keyboard-focusable
      if (!t.hasAttribute('href')) t.setAttribute('href', '#');
      t.addEventListener('click', function (e) { e.preventDefault(); show(n); });
      t.querySelector('.svc2-fill').addEventListener('animationend', function () { show(current + 1); });
    });
    strip.addEventListener('keydown', function (e) {
      var k = e.key;
      if (k === 'ArrowRight' || k === 'ArrowDown') { e.preventDefault(); show(current + 1, true); }
      else if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); show(current - 1, true); }
      else if (k === 'Home') { e.preventDefault(); show(0, true); }
      else if (k === 'End') { e.preventDefault(); show(tabs.length - 1, true); }
    });

    // pause while the pointer is over the section or a tab has keyboard focus
    function pause(on) { stage.classList.toggle('svc2-paused', on); }
    stage.addEventListener('mouseenter', function () { pause(true); });
    stage.addEventListener('mouseleave', function () { pause(false); });
    stage.addEventListener('focusin', function () { pause(true); });
    stage.addEventListener('focusout', function () { pause(false); });

    // only run while at least half the section is on screen; start fresh each time it comes back
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        var vis = entries[0].isIntersecting;
        if (vis === inView) return;
        inView = vis;
        restart();
      }, { threshold: 0.5 }).observe(stage);
    } else {
      inView = true;
      restart();
    }
    show(0);
  });
})();
