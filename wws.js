/* ==========================================================================
   WHERE WE SERVE (component: V2 Where We Serve) · savoyaground/core/wws.js
   Stat numbers (.wws-stat-num) roll up from 0 like an odometer the first
   time the stats come into view. The number is read from the element's own
   text (e.g. "300+"), so it stays editable in Webflow; non-digits such as
   "+" fade in after the wheels settle. Screen readers get the plain value.
   ========================================================================== */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LOOPS = 2; // extra full turns for the right-most wheel

  function build(el) {
    if (el.dataset.odo) return null;
    var text = el.textContent.trim();
    if (!/\d/.test(text)) return null;
    el.dataset.odo = '1';
    el.setAttribute('aria-label', text);

    var lh = parseFloat(getComputedStyle(el).lineHeight);
    var wrap = document.createElement('span');
    wrap.className = 'wws-odo';
    wrap.setAttribute('aria-hidden', 'true');
    if (lh) wrap.style.setProperty('--odo-h', lh + 'px');

    var chars = text.split('');
    var digitCount = chars.filter(function (c) { return /\d/.test(c); }).length;
    var seen = 0, wheels = [];

    chars.forEach(function (c) {
      if (/\d/.test(c)) {
        seen++;
        // right-most wheels spin more, like a real counter
        var turns = digitCount === 1 ? 1 : Math.min(LOOPS, seen - 1);
        var len = 10 * (turns + 1);
        var cell = document.createElement('span');
        cell.className = 'wws-odo-digit';
        var strip = document.createElement('span');
        strip.className = 'wws-odo-strip';
        for (var i = 0; i < len; i++) {
          var n = document.createElement('span');
          n.textContent = i % 10;
          strip.appendChild(n);
        }
        cell.appendChild(strip);
        wrap.appendChild(cell);
        wheels.push({ strip: strip, index: +c + 10 * turns, len: len });
      } else {
        var s = document.createElement('span');
        s.className = 'wws-odo-sign';
        s.textContent = c;
        wrap.appendChild(s);
      }
    });

    el.textContent = '';
    el.appendChild(wrap);
    return { wrap: wrap, wheels: wheels };
  }

  function run(o, delay) {
    o.wrap.style.setProperty('--odo-delay', delay + 's');
    o.wrap.style.setProperty('--odo-sign-delay', (delay + 1.3) + 's');
    void o.wrap.offsetWidth;
    o.wrap.classList.add('is-run');
    o.wheels.forEach(function (w) {
      w.strip.style.transform = 'translateY(' + (-100 * w.index / w.len) + '%)';
    });
    setTimeout(function () { o.wrap.classList.add('is-done'); }, (delay + 2) * 1000);
  }

  function init(section) {
    var nums = Array.prototype.slice.call(section.querySelectorAll('.wws-stat-num'));
    var odos = nums.map(build).filter(Boolean);
    if (!odos.length) return;
    if (reduce || !('IntersectionObserver' in window)) {
      odos.forEach(function (o) { run(o, 0); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.disconnect();
        odos.forEach(function (o, i) { run(o, i * 0.12); });
      });
    }, { threshold: 0.4 });
    io.observe(section.querySelector('.wws-stats') || nums[0]);
  }

  function boot() { document.querySelectorAll('.wws-section').forEach(init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
