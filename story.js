/* ==========================================================================
   Savoya · Story of a trip  ·  savoyaground/core/story.js
   Webflow: section.sty-section > .sty-container > .sty-head + .sty-body
     .sty-body > .sty-steps (rail + article.sty-step[data-scene] x5) + .sty-aside > .sty-stage
   This script builds the product screens in .sty-stage (and a copy inside each
   .sty-step-media for tablet / phone), fills the copper rail as you scroll, and
   toggles the Webflow combo classes .is-active / .is-past on .sty-step and .sty-dot.
   Scroll-driven only (no autoplay). Clicking a dot scrolls to that step.
   Scenes: book, flight, alert, gps, invoice (data-scene on each step).
   ========================================================================== */
(function () {
  var SCENES = {
    book: `<div class="sty-scene" data-scene="book"> <div class="win"> <div class="win-bar"><i></i><i></i><i></i><div class="win-url">core.savoya.com/reservations/new</div></div> <div class="win-body"> <div class="lbl">Traveler</div> <div class="bk-row"><div class="av">SW</div><div style="flex:1"><strong>Sarah Watson</strong><small>CEO · dundermifflin.com</small></div><span class="pill cu">Saved profile</span></div> <div class="bk-grid"> <div class="bk-field"><div class="lbl">Pickup</div>DFW · Flight AA 2417</div> <div class="bk-field"><div class="lbl">Date</div>Thu, Dec 11 · 9:40 PM</div> </div> <div class="bk-field" style="margin-bottom:10px"><div class="lbl">Drop-off</div>Hotel Crescent Court, Dallas</div> <div class="lbl">Vehicle</div> <div class="bk-cars"><div class="bk-car sel">Executive Sedan</div><div class="bk-car">Executive SUV</div><div class="bk-car">Sprinter</div></div> <div class="bk-btn"><span class="swap"><span class="go">Book trip</span><span class="ok">✓ Trip booked</span></span></div> </div> </div> <div class="toast">Confirmation sent to Pam and Sarah</div> </div>`,
    flight: `<div class="sty-scene" data-scene="flight"> <div class="fl-card"> <div class="fl-top"><strong>AA 2417</strong><span class="fl-status swap"><span class="pill cu a">In the air</span><span class="pill gr b">Landed early</span></span></div> <div class="fl-route"> <div class="fl-code">LGA<small>New York</small></div> <div class="fl-track"><b></b><svg class="fl-plane" viewBox="0 0 24 24" fill="currentColor"><path d="M21 15.5v-1.8l-7.5-4.7V4.2a1.5 1.5 0 0 0-3 0V9L3 13.7v1.8l7.5-2.3v4.9l-2 1.5v1.4l3.5-1 3.5 1v-1.4l-2-1.5v-4.9z" transform="rotate(90 12 12)"/></svg></div> <div class="fl-code" style="text-align:right">DFW<small>Dallas</small></div> </div> <div class="fl-times"> <div class="fl-time"><div class="lbl">Scheduled</div><s>9:40 PM</s></div> <div class="fl-time"><div class="lbl">Landed</div><strong>9:12 PM</strong></div> </div> <div class="fl-new"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg><div><strong>Pickup moved to 9:42 PM</strong><br><small style="color:var(--mid-grey)">David Carter notified · Terminal D, Door 4</small></div></div> </div> </div>`,
    alert: `<div class="sty-scene" data-scene="alert"> <div class="ph"><div class="ph-screen"><div class="ph-notch"></div> <div class="ph-status"><span>9:42</span><i></i></div> <div class="ph-date">Thursday, December 11</div><div class="ph-time">9:42</div> <div> <div class="nt"><div class="nt-h"><b>Savoya</b>now</div><strong>Chauffeur on location</strong><br>David Carter is at Terminal D, Door 4.</div> <div class="nt"><div class="nt-h"><b>Savoya</b>now</div>Black Mercedes S-Class · Plate ECS-208</div> <div class="nt"><div class="nt-h"><b>Savoya</b>9:12 PM</div>Flight AA 2417 landed. Pickup moved to 9:42 PM.</div> </div> </div></div> <div class="who"><div><span class="av">SW</span>Sarah · text</div><div><span class="av">PC</span>Pam · text + email</div><div><span class="av">SC</span>Security · email</div></div> </div>`,
    gps: `<div class="sty-scene" data-scene="gps"> <div class="mp"> <svg viewBox="0 0 460 380" preserveAspectRatio="xMidYMid slice" aria-hidden="true"> <path d="M438 0C428 120 452 250 436 380" stroke="#CFE0E6" stroke-width="18" fill="none"/> <g fill="#E3DCD2"><rect x="88" y="0" width="84" height="62" rx="6"/><rect x="208" y="0" width="84" height="62" rx="6"/><rect x="328" y="0" width="64" height="62" rx="6"/><rect x="88" y="98" width="84" height="84" rx="6"/><rect x="208" y="98" width="84" height="84" rx="6"/><rect x="328" y="98" width="64" height="84" rx="6"/><rect x="88" y="218" width="84" height="84" rx="6"/><rect x="208" y="218" width="84" height="84" rx="6"/><rect x="328" y="218" width="64" height="84" rx="6"/><rect x="0" y="98" width="52" height="84" rx="6"/><rect x="0" y="218" width="52" height="84" rx="6"/></g> <g stroke="#FFFFFF" stroke-width="16" fill="none"><path d="M0 80H460M0 200H460M0 320H460M70 0V380M190 0V380M310 0V380M410 0V380"/></g> <path class="mp-route" d="M310 290 V212 Q310 200 298 200 H202 Q190 200 190 188 V92 Q190 80 178 80 H70" stroke="#C56129" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/> <circle cx="310" cy="290" r="7" fill="#141313"/><circle cx="70" cy="80" r="9" fill="#fff" stroke="#141313" stroke-width="4"/> <g class="mp-car"><circle r="13" fill="#C56129" opacity=".25"/><circle r="7" fill="#C56129" stroke="#fff" stroke-width="3"/></g> </svg> <div class="mp-live">Live · shared with Security (GSOC)</div> <div class="mp-eta"><div><div class="lbl" style="margin:0 0 4px">Arriving at Hotel Crescent Court</div><strong>18 min</strong></div><span class="pill dk">On schedule</span></div> </div> </div>`,
    invoice: `<div class="sty-scene" data-scene="invoice"> <div class="win iv"> <div class="win-bar"><i></i><i></i><i></i><div class="win-url">core.savoya.com/billing</div></div> <div class="win-body"> <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px"><strong style="font:600 16px/1 'Inter Tight',sans-serif">December invoice</strong><span class="pill gr">Ready</span></div> <table> <thead><tr><th>Trip</th><th>Ref code</th><th>Total</th></tr></thead> <tbody> <tr><td>Dec 3 · LGA → Midtown</td><td>EXEC-OPS</td><td>$142.00</td></tr> <tr><td>Dec 8 · SFO → Palo Alto</td><td>BOARD-Q4</td><td>$214.50</td></tr> <tr class="hl"><td>Dec 11 · DFW → Crescent Ct</td><td>EXEC-OPS</td><td>$186.40</td></tr> </tbody> </table> <div class="iv-foot"><span style="color:var(--mid-grey);font-size:12px">3 trips · one invoice</span><div class="iv-btns"><span class="iv-btn">Download report</span><span class="iv-btn pr">Share with finance</span></div></div> </div> </div> <div class="toast">Invoice access shared with procurement</div> </div>`
  };
  var LABELS = { book: 'Booking', flight: 'Flight tracking', alert: 'Trip alerts', gps: 'Live GPS', invoice: 'Closeout' };

  function el(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; }
  function play(sc) { if (!sc) return; sc.classList.remove('play'); void sc.offsetWidth; sc.classList.add('play'); }

  function init(root) {
    if (root.dataset.styReady) return;
    root.dataset.styReady = '1';
    var steps = Array.prototype.slice.call(root.querySelectorAll('.sty-step'));
    var stage = root.querySelector('.sty-aside .sty-stage');
    var rail = root.querySelector('.sty-rail');
    var fill = root.querySelector('.sty-rail-fill');
    if (!steps.length || !stage) return;
    var small = window.matchMedia('(max-width: 991px)');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var keys = steps.map(function (s) { return s.getAttribute('data-scene'); });

    // Desktop stage: one scene per step + fade + meta
    stage.innerHTML = '';
    var scenes = keys.map(function (k) { var sc = el(SCENES[k] || '<div class="sty-scene"></div>'); stage.appendChild(sc); return sc; });
    stage.appendChild(el('<div class="sty-fade"></div>'));
    var meta = el('<div class="sty-meta"><span><b class="sty-meta-n">01</b> / ' + String(steps.length).padStart(2, '0') + ' · <span class="sty-meta-l"></span></span><span class="sty-bars">' + steps.map(function () { return '<i></i>'; }).join('') + '</span></div>');
    stage.appendChild(meta);
    var metaN = meta.querySelector('.sty-meta-n'), metaL = meta.querySelector('.sty-meta-l');
    var bars = Array.prototype.slice.call(meta.querySelectorAll('.sty-bars i'));

    // Tablet / phone: a copy of each screen inside its own step
    var copies = steps.map(function (s, i) {
      var box = s.querySelector('.sty-step-media');
      if (!box) return null;
      box.innerHTML = '';
      var st = document.createElement('div'); st.className = 'sty-stage'; st.setAttribute('aria-hidden', 'true');
      var sc = el(SCENES[keys[i]] || '<div class="sty-scene"></div>'); sc.classList.add('is-on');
      st.appendChild(sc); box.appendChild(st);
      return sc;
    });

    var active = -1;
    function setActive(i) {
      if (i === active) return;
      active = i;
      steps.forEach(function (s, k) {
        var dot = s.querySelector('.sty-dot');
        s.classList.toggle('is-active', k === i); s.classList.toggle('is-past', k < i);
        if (dot) { dot.classList.toggle('is-active', k === i); dot.classList.toggle('is-past', k < i); }
      });
      scenes.forEach(function (sc, k) { sc.classList.toggle('is-on', k === i); if (k === i && !small.matches) play(sc); else sc.classList.remove('play'); });
      bars.forEach(function (b, k) { b.classList.toggle('on', k <= i); });
      metaN.textContent = String(i + 1).padStart(2, '0');
      metaL.textContent = LABELS[keys[i]] || '';
    }

    // The rail fills to the middle of the screen; the last dot it has passed is the active step
    function onScroll() {
      var mid = window.innerHeight * 0.5;
      if (rail && fill) {
        var r = rail.getBoundingClientRect();
        fill.style.height = Math.max(0, Math.min(r.height, mid - r.top)) + 'px';
      }
      var i = 0;
      steps.forEach(function (s, k) {
        var d = (s.querySelector('.sty-dot') || s).getBoundingClientRect();
        if (d.top + d.height / 2 <= mid + 1) i = k;
      });
      setActive(i);
    }
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () { onScroll(); ticking = false; });
    }, { passive: true });
    window.addEventListener('resize', onScroll);
    if (small.addEventListener) small.addEventListener('change', function () { active = -1; onScroll(); });

    // Tablet / phone copies play when they come into view
    if ('IntersectionObserver' in window) {
      var copyIO = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting && small.matches) play(e.target.querySelector('.sty-scene')); });
      }, { threshold: 0.45 });
      copies.forEach(function (sc) { if (sc) copyIO.observe(sc.parentNode); });
    }

    // Click a dot: bring that step to the middle of the screen
    steps.forEach(function (s) {
      var dot = s.querySelector('.sty-dot');
      if (!dot) return;
      dot.addEventListener('click', function (e) {
        e.preventDefault();
        var d = dot.getBoundingClientRect();
        window.scrollTo({ top: window.pageYOffset + d.top + d.height / 2 - window.innerHeight * 0.5, behavior: reduce.matches ? 'auto' : 'smooth' });
      });
    });

    setActive(0);
    onScroll();
  }

  function boot() { document.querySelectorAll('.sty-section').forEach(init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
