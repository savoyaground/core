/* PRODUCT SHOWCASE (V2 Product Showcase, xp-*): runs the slider only. Everything you see is in Webflow:
   section.xp[data-xp] > .xp-photo (x2: landscape band, posters) > .xp-photo-img x6, .xp-copy > .xp-steps > .xp-step x6,
   .xp-stage > desk + phone devices > .xp-screen[data-s="1..6"], .xp-ctrl (arrows, 6 .xp-seg, counter).
   Toggles xs-is-on / xs-is-past / xs-play / xs-dark; scales the devices to the stage. */
(function () {
  'use strict';
  function init(root) {
    if (root.__xp) return; root.__xp = true;
    var stage = root.querySelector('.xp-stage');
    root.querySelectorAll('.xp-photo').forEach(function (set) {
      [].slice.call(set.querySelectorAll('img')).forEach(function (img, k) {
        img.setAttribute('data-i', k);
        var pos = img.getAttribute('data-pos'); if (pos) img.style.objectPosition = pos;
      });
    });
    var desk = root.querySelector('[data-dev="desk"]'), phone = root.querySelector('[data-dev="phone"]');
    var screens = [1, 2, 3, 4, 5, 6].map(function (n) { return root.querySelector('.xp-screen[data-s="' + n + '"]'); });
    var steps = [].slice.call(root.querySelectorAll('.xp-step'));
    var segs = [].slice.call(root.querySelectorAll('.xp-seg'));
    var photos = [].slice.call(root.querySelectorAll('.xp-photo img'));
    var clock = root.querySelector('.xp-clock');
    var DEV = ['desk', 'phone', 'phone', 'phone', 'phone', 'desk'];
    var cur = -1, scale = { desk: 1, phone: 1 };
    var small = function () { return innerWidth <= 767; };
    function fit() {
      var w = stage.clientWidth, h = stage.clientHeight;
      scale.desk = small() ? Math.min(1, w / 760, h / 650) : Math.min(1, w / 1040, h / 650);
      scale.phone = Math.min(1, w / 414, h / 868);
      place();
    }
    function place() {
      var d = DEV[cur] || 'desk';
      // phones: zoom the desktop window past its sidebar so the form reads
      desk.style.transform = 'translate(-50%,-50%) scale(' + (scale.desk * (d === 'desk' ? 1 : .9)) + ')' + (small() ? ' translateX(-140px)' : '');
      phone.style.transform = 'translate(-50%,-50%) scale(' + (scale.phone * (d === 'phone' ? 1 : 1.06)) + ') translateY(' + (d === 'phone' ? 0 : 30) + 'px)';
    }
    function go(i) {
      i = Math.max(0, Math.min(5, i));
      if (i === cur) return;
      var prev = cur; cur = i;
      var d = DEV[i];
      desk.classList.toggle('xs-is-on', d === 'desk');
      phone.classList.toggle('xs-is-on', d === 'phone');
      var dk = screens[i].getAttribute('data-dark');
      phone.classList.toggle('xs-dark', !!dk);
      if (dk && +dk > 1) setTimeout(function () { if (cur === i) phone.classList.remove('xs-dark'); }, +dk + (prev >= 0 && DEV[prev] !== d ? 450 : 120));
      if (screens[i].getAttribute('data-clock')) clock.textContent = screens[i].getAttribute('data-clock');
      screens.forEach(function (s, k) {
        s.classList.toggle('xs-is-on', k === i);
        s.classList.toggle('xs-is-past', k < i);
        s.classList.remove('xs-play');
      });
      // replay the screen's animation once it is in place (after a device switch, wait for the device)
      var wait = prev >= 0 && DEV[prev] !== d ? 450 : 120;
      var s = screens[i]; void s.offsetWidth;
      setTimeout(function () { if (cur === i) s.classList.add('xs-play'); }, wait);
      steps.forEach(function (st, k) { st.classList.toggle('xs-is-on', k === i); });
      photos.forEach(function (p) { p.classList.toggle('xs-is-on', +p.getAttribute('data-i') === i); });
      segs.forEach(function (sg, k) { sg.classList.toggle('xs-is-on', k === i); sg.classList.toggle('xs-is-past', k < i); sg.setAttribute('aria-selected', k === i); });
      root.querySelector('.xp-n').textContent = '0' + (i + 1);
      root.querySelector('[data-go="-1"]').setAttribute('aria-disabled', i === 0);
      root.querySelector('[data-go="1"]').setAttribute('aria-disabled', i === 5);
      place();
    }
    root.querySelectorAll('[data-go]').forEach(function (b) { b.addEventListener('click', function () { go(cur + (+b.getAttribute('data-go'))); }); });
    segs.forEach(function (sg, k) { sg.addEventListener('click', function () { go(k); }); });
    // controls are divs (role=button/tab): Enter and Space activate them
    root.querySelectorAll('.xp-ctrl [role]').forEach(function (b) {
      b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } });
    });
    document.addEventListener('keydown', function (e) {
      var t = e.target; if (t && /input|textarea|select/i.test(t.tagName)) return;
      var r = root.getBoundingClientRect(); if (r.bottom < innerHeight * .4 || r.top > innerHeight * .6) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
    });
    var x0 = null;
    stage.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
    addEventListener('pointerup', function (e) { if (x0 === null) return; var dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1)); });
    if (window.ResizeObserver) new ResizeObserver(fit).observe(stage); else addEventListener('resize', fit);
    go(0); fit();
  }
  function boot() { document.querySelectorAll('.xp[data-xp]').forEach(init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
