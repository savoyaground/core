/* ==========================================================
   HOME SUB NAV (V2 Sub Nav, .subnav) · behavior only
   Styles live on the Webflow classes: subnav, subnav-wrap, subnav-list, subnav-link
   (+ is-active), subnav-progress, subnav (+ is-shown).
   - Desktop (992px+): bar is fixed under Main Nav V2 (top = nav bar height) and tucked
     behind it; .is-shown slides it down once the hero is passed (logos at the top).
   - Tablet / phone (991px and under): bar is fixed to the bottom; .is-shown slides it up
     at the same point.
   - Both drop it again when the footer comes in.
   - Option, off by default: <meta name="savoya-nav-compact" content="1"> in the page head shrinks
     Main Nav V2 on desktop while the bar is shown (adds .is-compact to .nc1-nav, .nc1-bar and .nc1-logo;
     sizes in nav-transparent.css and the Webflow combo nc1-logo.is-compact). Pages with the transparent nav do not jump,
     because nav-transparent.js keeps the nav's negative margin equal to its height.
   - Each .subnav-link points at a section id (href="#id"). Links whose section is not on
     the page are hidden, so new sections show up in the bar as soon as they exist.
   - .is-active + aria-current on the link for the section in view; the active link is
     kept in view when the list scrolls sideways.
   - .subnav-progress width = how far through the linked sections the page has scrolled.
   ========================================================== */
(function () {
  function init() {
    var bar = document.querySelector('[data-subnav]');
    if (!bar || bar.dataset.subnavReady) return;
    bar.dataset.subnavReady = '1';

    var mq = window.matchMedia('(max-width: 991px)');
    var list = bar.querySelector('.subnav-list') || bar;
    var prog = bar.querySelector('.subnav-progress');
    var nav = document.querySelector('.nc1-nav');
    var navBar = nav && (nav.querySelector('.nc1-bar') || nav);
    var hero = bar.previousElementSibling || document.querySelector('.v2-hero-parallax');
    var foot = document.querySelector('.footer.is-v2, .footer, footer');

    var items = [];
    Array.prototype.forEach.call(bar.querySelectorAll('.subnav-link'), function (a) {
      var id = (a.getAttribute('href') || '').split('#')[1];
      var sec = id && document.getElementById(id);
      if (!sec) { (a.closest('li') || a).style.display = 'none'; return; }
      items.push({ a: a, sec: sec });
    });
    if (!items.length) { bar.style.display = 'none'; return; }

    var compactOpt = !!document.querySelector('meta[name="savoya-nav-compact"][content="1"]');
    var logo = nav && nav.querySelector('.nc1-logo');
    var compact = false, fullH = 0;
    var current = null, ticking = false;

    function navH() { return navBar ? navBar.getBoundingClientRect().height : 0; }
    function line() {
      // the y below which a section counts as "in view"
      return mq.matches ? navH() : navH() + bar.offsetHeight;
    }
    function docTop(el) { return el.getBoundingClientRect().top + window.scrollY; }

    function setTop() {
      if (!compact) fullH = navH();
      bar.style.top = mq.matches ? '' : navH() + 'px';
    }
    function setCompact(on) {
      on = compactOpt && on && !mq.matches;
      if (on === compact || !navBar) return;
      compact = on;
      nav.classList.toggle('is-compact', on);
      navBar.classList.toggle('is-compact', on);
      if (logo) logo.classList.toggle('is-compact', on);
    }

    function update() {
      ticking = false;
      var y = line() + 8, idx = -1;
      for (var i = 0; i < items.length; i++) {
        if (items[i].sec.getBoundingClientRect().top <= y) idx = i;
      }
      var last = items[items.length - 1].sec;
      if (last.getBoundingClientRect().bottom <= y) idx = -1;
      var a = idx >= 0 ? items[idx].a : null;
      if (a !== current) {
        items.forEach(function (it) {
          it.a.classList.toggle('is-active', it.a === a);
          if (it.a === a) it.a.setAttribute('aria-current', 'true'); else it.a.removeAttribute('aria-current');
        });
        if (a && list.scrollWidth > list.clientWidth) {
          var lr = a.getBoundingClientRect(), ur = list.getBoundingClientRect();
          if (lr.left < ur.left || lr.right > ur.right - 32) {
            list.scrollTo({ left: a.offsetLeft - 24, behavior: 'smooth' });
          }
        }
        current = a;
      }
      if (prog) {
        var start = docTop(items[0].sec) - line();
        var end = docTop(last) + last.offsetHeight - line();
        var p = (window.scrollY - start) / Math.max(1, end - start);
        prog.style.width = (Math.max(0, Math.min(1, p)) * 100) + '%';
      }
      // threshold uses the full nav height, so shrinking the nav cannot flip it back
      var pastHero = !hero || hero.getBoundingClientRect().bottom <= (fullH || navH()) + 1;
      var footIn = foot && foot.getBoundingClientRect().top < window.innerHeight - 60;
      var show = pastHero && !footIn;
      bar.classList.toggle('is-shown', show);
      setCompact(show);
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }

    items.forEach(function (it) {
      it.a.addEventListener('click', function (e) {
        e.preventDefault();
        var off = navH() + (mq.matches ? 0 : bar.offsetHeight);
        window.scrollTo({ top: docTop(it.sec) - off + 1, behavior: 'smooth' });
        if (history.replaceState) history.replaceState(null, '', '#' + it.sec.id);
      });
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { setTop(); onScroll(); });
    if (mq.addEventListener) mq.addEventListener('change', function () { setCompact(false); setTop(); onScroll(); });
    if (window.ResizeObserver && navBar) new ResizeObserver(function () { setTop(); onScroll(); }).observe(navBar);
    setTop(); update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
