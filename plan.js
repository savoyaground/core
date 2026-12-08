/* ==========================================================================
   PLAN YOUR TRIP (component: V2 Plan Your Trip) · savoyaground/core/plan.js
   - Turns .ptr-input.is-date / .is-time into native date / time pickers
     (Webflow form fields are text inputs), with today as the earliest date.
   - .ptr-swap swaps pickup and drop-off.
   - .ptr-step.is-minus / .is-plus change the passenger count (.ptr-count-n).
   - Submit opens the booking flow in a new tab with the trip details as query
     parameters (pickup, dropoff, date, time, passengers), instead of posting
     to Webflow forms.
   ========================================================================== */
(function () {
  var BOOKING_URL = 'https://core.savoya.net/reservations/create/retail';
  var MAX_PAX = 50;

  function init(section) {
    if (section.dataset.ptrReady) return;
    section.dataset.ptrReady = '1';
    var form = section.querySelector('form');
    if (!form) return;

    /* date + time pickers */
    function picker(input, type) {
      if (!input) return;
      try { input.type = type; } catch (e) { return; }
      if (type === 'date') {
        var d = new Date();
        input.min = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
      }
      if (type === 'time') input.step = 900;
      function mark() { input.classList.toggle('is-empty', !input.value); }
      input.addEventListener('input', mark);
      input.addEventListener('change', mark);
      mark();
    }
    picker(section.querySelector('.ptr-input.is-date'), 'date');
    picker(section.querySelector('.ptr-input.is-time'), 'time');

    /* swap pickup <-> drop-off */
    var inputs = section.querySelectorAll('.ptr-route .ptr-input');
    var swap = section.querySelector('.ptr-swap');
    if (swap) {
      swap.setAttribute('role', 'button');
      swap.setAttribute('aria-label', 'Swap pickup and drop-off');
      swap.addEventListener('click', function (e) {
        e.preventDefault();
        if (inputs.length < 2) return;
        var t = inputs[0].value; inputs[0].value = inputs[1].value; inputs[1].value = t;
        swap.classList.toggle('is-spun');
      });
    }

    /* passengers */
    var n = 1;
    var num = section.querySelector('.ptr-count-n');
    var word = section.querySelector('.ptr-count-w');
    var minus = section.querySelector('.ptr-step.is-minus');
    var plus = section.querySelector('.ptr-step.is-plus');
    function setPax(v) {
      n = Math.max(1, Math.min(MAX_PAX, v));
      if (num) num.textContent = n;
      if (word) word.textContent = n === 1 ? 'passenger' : 'passengers';
      if (minus) minus.classList.toggle('is-disabled', n <= 1);
      if (plus) plus.classList.toggle('is-disabled', n >= MAX_PAX);
    }
    [[minus, -1, 'Fewer passengers'], [plus, 1, 'More passengers']].forEach(function (s) {
      if (!s[0]) return;
      s[0].setAttribute('role', 'button');
      s[0].setAttribute('aria-label', s[2]);
      s[0].addEventListener('click', function (e) { e.preventDefault(); setPax(n + s[1]); });
    });
    setPax(1);

    /* submit -> booking flow (capture phase, before Webflow's form handler) */
    function go(e) {
      e.preventDefault();
      e.stopImmediatePropagation();
      var q = new URLSearchParams();
      var map = { pickup: inputs[0], dropoff: inputs[1], date: section.querySelector('.ptr-input.is-date'), time: section.querySelector('.ptr-input.is-time') };
      Object.keys(map).forEach(function (k) { if (map[k] && map[k].value) q.set(k, map[k].value); });
      q.set('passengers', n);
      var qs = q.toString();
      window.open(BOOKING_URL + (qs ? '?' + qs : ''), '_blank', 'noopener');
    }
    form.addEventListener('submit', go, true);
  }

  function boot() { document.querySelectorAll('.ptr-section').forEach(init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
