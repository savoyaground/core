/* ==========================================================================
   Savoya · Trip notifications ("Trip updates for everyone who needs them")
   Technology page. Expected Webflow markup:

     section.ntf-section.fade-section[data-ntf]
       .ntf-container
         .ntf-row
           .ntf-col.is-copy
             h6.v2-overline · h2.v2-split-h2
             .ntf-features > 3 × .ntf-feature > h3.ntf-feature-title + p.ntf-feature-text
           .ntf-col.is-media
             .ntf-media > p.ntf-caption ("Savoya app preview")

   This script builds two phones inside .ntf-media and plays a 3-part story,
   one part per feature (in the same order as the features):
     1 Stage alerts arrive on the lock screen (on location > on board > arrived > complete)
     2 The "on location" alert opens: chauffeur, vehicle and plate
     3 Alert settings: chips switch on for each recipient, then Save
   The active feature is highlighted. Clicking a feature jumps to its part and
   autoplay carries on from there; only the pause button stops it. It idles
   while off screen or the browser tab is hidden. Reduced motion: part 1, still.
   ========================================================================== */
(function () {
  'use strict';
  var CDN = 'https://cdn.prod.website-files.com/62faa9dc6b970a350019a1cd/';
  var IMG = {
    frame: CDN + '6b11b0be35817539fc0a7531_technology-journey-frame.webp',
    avatar: CDN + '6b11b0be00bb1125a93ef81f_technology-journey-avatar.webp',
    car: CDN + '6b11c73dd2aa5c97d7a576a4_technology-journey-premium-v2.webp',
    wall: CDN + '6b0de41fa53d37dbe93a0b64_hero-img-cadillac-esv-01_2x-p-1080.webp',
    app: CDN + '636523ff5d4a9d97a6b24e24_apple-touch-icon2.png'
  };
  var REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DUR = [5600, 4800, 6400];            // ms per part
  var ICO = {
    mail: '<svg viewBox="0 0 10.37 10.37" width="14.5" height="14.5" fill="none" aria-hidden="true"><g><path d="M0.864164 3.02457L4.39208 5.49412C4.67776 5.69409 4.8206 5.79408 4.97597 5.83281C5.11321 5.86702 5.25676 5.86702 5.394 5.83281C5.54937 5.79408 5.69221 5.69409 5.97789 5.49412L9.50581 3.02457M2.93816 8.64164H7.43181C8.15778 8.64164 8.52076 8.64164 8.79804 8.50036C9.04195 8.37608 9.24025 8.17778 9.36452 7.93388C9.50581 7.6566 9.50581 7.29361 9.50581 6.56765V3.80232C9.50581 3.07636 9.50581 2.71337 9.36452 2.43609C9.24025 2.19219 9.04195 1.99389 8.79804 1.86961C8.52076 1.72833 8.15778 1.72833 7.43181 1.72833H2.93816C2.21219 1.72833 1.84921 1.72833 1.57193 1.86961C1.32802 1.99389 1.12972 2.19219 1.00545 2.43609C0.864164 2.71337 0.864164 3.07636 0.864164 3.80232V6.56765C0.864164 7.29361 0.864164 7.6566 1.00545 7.93388C1.12972 8.17778 1.32802 8.37608 1.57193 8.50036C1.84921 8.64164 2.21219 8.64164 2.93816 8.64164Z" stroke-width="0.864164" stroke-linecap="round" stroke-linejoin="round" stroke="#666970"/></g></svg>',
    msg: '<svg viewBox="0 0 10.37 10.37" width="14.5" height="14.5" fill="none" aria-hidden="true"><g><path d="M3.24062 5.18499H3.24494M5.18499 5.18499H5.18931M7.12935 5.18499H7.13368M5.18499 9.07372C7.33268 9.07372 9.07372 7.33268 9.07372 5.18499C9.07372 3.03729 7.33268 1.29625 5.18499 1.29625C3.03729 1.29625 1.29625 3.03729 1.29625 5.18499C1.29625 5.70225 1.39724 6.19593 1.58058 6.64737C1.61567 6.73377 1.63322 6.77697 1.64105 6.8119C1.6487 6.84606 1.6515 6.87134 1.65151 6.90634C1.65151 6.94213 1.64501 6.98111 1.63202 7.05908L1.3758 8.59638C1.34897 8.75736 1.33556 8.83785 1.36052 8.89606C1.38237 8.947 1.42297 8.9876 1.47391 9.00945C1.53212 9.03441 1.61261 9.021 1.77359 8.99417L3.31089 8.73795C3.38886 8.72496 3.42784 8.71846 3.46363 8.71846C3.49864 8.71847 3.52392 8.72127 3.55808 8.72893C3.593 8.73675 3.6362 8.7543 3.7226 8.78939C4.17404 8.97273 4.66772 9.07372 5.18499 9.07372ZM3.45666 5.18499C3.45666 5.3043 3.35993 5.40103 3.24062 5.40103C3.1213 5.40103 3.02457 5.3043 3.02457 5.18499C3.02457 5.06567 3.1213 4.96894 3.24062 4.96894C3.35993 4.96894 3.45666 5.06567 3.45666 5.18499ZM5.40103 5.18499C5.40103 5.3043 5.3043 5.40103 5.18499 5.40103C5.06567 5.40103 4.96894 5.3043 4.96894 5.18499C4.96894 5.06567 5.06567 4.96894 5.18499 4.96894C5.3043 4.96894 5.40103 5.06567 5.40103 5.18499ZM7.3454 5.18499C7.3454 5.3043 7.24867 5.40103 7.12935 5.40103C7.01004 5.40103 6.91331 5.3043 6.91331 5.18499C6.91331 5.06567 7.01004 4.96894 7.12935 4.96894C7.24867 4.96894 7.3454 5.06567 7.3454 5.18499Z" stroke-width="0.864164" stroke-linecap="round" stroke-linejoin="round" stroke="#666970"/></g></svg>',
    back: '<svg viewBox="0 0 10.37 10.37" width="14.5" height="14.5" fill="none" aria-hidden="true"><g><path d="M5.49051 2.46594C5.65925 2.2972 5.65925 2.02362 5.49051 1.85488C5.32178 1.68614 5.0482 1.68614 4.87946 1.85488L1.85488 4.87946C1.68614 5.0482 1.68614 5.32178 1.85488 5.49051L4.87946 8.51509C5.0482 8.68383 5.32178 8.68383 5.49051 8.51509C5.65925 8.34635 5.65925 8.07277 5.49051 7.90403L3.20355 5.61707L8.20956 5.61707C8.44819 5.61707 8.64164 5.42362 8.64164 5.18499C8.64164 4.94635 8.44819 4.7529 8.20956 4.7529L3.20355 4.7529L5.49051 2.46594Z" fill="black"/></g></svg>',
    lock: '<svg viewBox="0 0 12 14" width="9" height="10.5" fill="none"><rect x="1" y="6" width="10" height="7.2" rx="1.8" fill="#fff"/><path d="M3.3 6V4.3a2.7 2.7 0 0 1 5.4 0V6" stroke="#fff" stroke-width="1.4"/></svg>',
    pin: '<svg viewBox="0 0 12 12" width="11" height="11" fill="none"><path d="M6 11s3.8-3.4 3.8-6.3a3.8 3.8 0 1 0-7.6 0C2.2 7.6 6 11 6 11Z" stroke="#966440" stroke-width="1"/><circle cx="6" cy="4.7" r="1.3" stroke="#966440" stroke-width="1"/></svg>',
    check: '<svg viewBox="0 0 10 10" width="8" height="8" fill="none"><path d="M2 5.2 4.1 7.3 8 2.9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    pause: '<svg class="i-pause" viewBox="0 0 10 10" aria-hidden="true"><rect x="1.5" y="1" width="2.4" height="8" rx=".6" fill="currentColor"/><rect x="6.1" y="1" width="2.4" height="8" rx=".6" fill="currentColor"/></svg>',
    play: '<svg class="i-play" viewBox="0 0 10 10" aria-hidden="true"><path d="M2.5 1.2v7.6c0 .5.5.8.9.5l5.6-3.8a.6.6 0 0 0 0-1L3.4.7c-.4-.3-.9 0-.9.5Z" fill="currentColor"/></svg>'
  };
  var STATUS = function (white) {
    var c = white ? '#fff' : '#000';
    return '<div class="ntf-sb' + (white ? ' is-w' : '') + '"><span class="t">' + (white ? '' : '9:41') + '</span><svg viewBox="0 0 44 9" fill="' + c + '">' +
      '<rect x="0" y="6" width="2.2" height="3" rx=".5"/><rect x="3.2" y="4.5" width="2.2" height="4.5" rx=".5"/><rect x="6.4" y="3" width="2.2" height="6" rx=".5"/><rect x="9.6" y="1" width="2.2" height="8" rx=".5"/>' +
      '<path d="M20 2.2c1.6 0 3.1.6 4.2 1.7l.8-.8A7 7 0 0 0 20 1a7 7 0 0 0-5 2.1l.8.8A5.9 5.9 0 0 1 20 2.2zm0 2.4c1 0 1.9.4 2.6 1l.8-.8a4.7 4.7 0 0 0-6.8 0l.8.8c.7-.6 1.6-1 2.6-1zm0 2.4c.4 0 .7.1 1 .4L20 8.4l-1-1c.3-.3.6-.4 1-.4z"/>' +
      '<rect x="28" y="1" width="13" height="7" rx="1.8" fill="none" stroke="' + c + '" stroke-opacity=".4" stroke-width=".8"/><rect x="29.3" y="2.3" width="10.4" height="4.4" rx="1"/><rect x="41.8" y="3.4" width="1" height="2.2" rx=".4" fill-opacity=".4"/></svg></div>';
  };

  /* ---------- sample data (swap for approved demo data before ship) ---------- */
  var ALERTS = [   // arrive in this order; newest shows on top
    { ch: 'Text', t: 'Chauffeur on location', b: 'John Bellamy is waiting at DFW International Airport.' },
    { ch: 'Text', t: 'Passenger on board', b: 'Sarah Watson is on the way to Hotel Crescent Court.' },
    { ch: 'Email', t: 'Arrived', b: 'Sarah Watson arrived at Hotel Crescent Court, Dallas.' },
    { ch: 'Email', t: 'Trip complete', b: 'Your trip summary and receipt are ready.' }
  ];
  var PEOPLE = [
    { ini: 'PC', role: 'Travel Coordinator', name: 'Pam Cortez', tel: '+1 (111) 234-5678', mail: 'pam.cortez@mycompany.com' },
    { ini: 'SW', role: 'Passenger', name: 'Sarah Watson', tel: '+1 (222) 234-5678', mail: 'sarah.watson@mycompany.com' },
    { ini: 'PC', role: 'Recipient', name: 'Pam Cortez', tel: '+1 (111) 234-5678', mail: 'phoenix@dundermifflin.com' }
  ];
  var MAIL_CHIPS = ['Confirmation', 'Chauffeur', 'Enroute', 'Detailed'];
  var TEXT_CHIPS = ['Chauffeur', 'Enroute'];
  // taps in part 3: [card, row (m = email, t = text), chip index]
  var TAPS = [[0, 'm', 0], [0, 'm', 1], [0, 'm', 2], [0, 't', 0], [1, 't', 0], [1, 't', 1], [1, 'm', 0]];

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  function phone(cls, ui) {
    return '<div class="ntf-ph ' + cls + '"><div class="ntf-ph-in">' +
      '<img class="ntf-frame" src="' + IMG.frame + '" alt="" loading="lazy">' +
      '<div class="ntf-screen"><div class="ntf-ui">' + ui + '</div></div></div></div>';
  }

  function lockScreen() {
    var stack = '';
    for (var i = ALERTS.length - 1; i >= 0; i--) {
      var a = ALERTS[i];
      stack += '<div class="ntf-n" data-n="' + i + '"><div class="ntf-n-in"><div class="ntf-card">' +
        '<img class="ntf-app" src="' + IMG.app + '" alt="">' +
        '<div class="ntf-n-txt"><div class="ntf-n-h"><b>Savoya</b><span>' + a.ch + '</span><i>now</i></div>' +
        '<div class="ntf-n-t">' + esc(a.t) + '</div><div class="ntf-n-b">' + esc(a.b) + '</div></div></div></div></div>';
    }
    return '<div class="ntf-lock">' +
      '<img class="ntf-wall" src="' + IMG.wall + '" alt="" loading="lazy"><div class="ntf-shade"></div>' +
      STATUS(true) +
      '<div class="ntf-clock">' + ICO.lock + '<span class="d">Friday, June 20</span><span class="tm">10:42</span></div>' +
      '<div class="ntf-stack">' + stack + '</div>' +
      '<div class="ntf-dim"></div>' +
      '<div class="ntf-open"><div class="ntf-card is-big">' +
        '<div class="ntf-n-h"><img class="ntf-app" src="' + IMG.app + '" alt=""><b>Savoya</b><span>Text</span><i>now</i></div>' +
        '<div class="ntf-n-t">Chauffeur on location</div>' +
        '<div class="ntf-o-row ntf-o-drv"><img class="av" src="' + IMG.avatar + '" alt=""><span><b>John Bellamy</b><i>Your chauffeur</i></span></div>' +
        '<div class="ntf-o-row ntf-o-car"><span class="cimg"><img src="' + IMG.car + '" alt=""></span><span><b>Mercedes S Class</b><i>Black</i></span><span class="plate">ECS-208</span></div>' +
        '<div class="ntf-o-row ntf-o-loc">' + ICO.pin + '<span><b>Pickup</b><i>DFW International Airport</i></span></div>' +
        '<div class="ntf-o-btns"><span>Call</span><span>Message</span></div>' +
      '</div></div>' +
      '<div class="ntf-hi"></div></div>';
  }

  function chips(list, row) {
    return list.map(function (c, k) { return '<span class="ntf-chip" data-row="' + row + '" data-k="' + k + '"><i>' + ICO.check + '</i>' + c + '</span>'; }).join('');
  }
  function settingsScreen() {
    var cards = PEOPLE.map(function (p, n) {
      return '<div class="ntf-rc" data-c="' + n + '"><div class="ntf-rc-h"><span class="ntf-av">' + p.ini + '</span>' +
        '<span class="ntf-rc-t"><i>' + p.role + '</i><b>' + p.name + '</b><span>' + p.tel + '</span><span class="em">' + p.mail + '</span></span></div>' +
        '<div class="ntf-rc-row">' + ICO.mail + chips(MAIL_CHIPS, 'm') + '</div>' +
        '<div class="ntf-rc-row">' + ICO.msg + chips(TEXT_CHIPS, 't') + '</div></div>';
    }).join('');
    return '<div class="ntf-set">' + STATUS(false) +
      '<div class="ntf-set-back">' + ICO.back + '</div>' +
      '<div class="ntf-set-list"><div class="ntf-set-title">Notifications</div>' +
      '<div class="ntf-set-add"><span>+ Recipient</span><span>+ Crew member</span></div>' + cards + '</div>' +
      '<div class="ntf-save"><span class="ntf-save-line"></span><span class="ntf-save-btn"><span class="a">Save</span><span class="b">' + ICO.check + 'Saved</span></span><span class="ntf-hi is-dark"></span></div>' +
      '<span class="ntf-tap"></span></div>';
  }

  function build(root) {
    var media = root.querySelector('.ntf-media');
    var stage = document.createElement('div');
    stage.className = 'ntf-stage';
    stage.setAttribute('aria-hidden', 'true');
    stage.innerHTML = '<div class="ntf-glow"></div>' + phone('is-alerts', lockScreen()) + phone('is-settings', settingsScreen());
    media.insertBefore(stage, media.firstChild);
    var cap = media.querySelector('.ntf-caption');
    if (cap) stage.appendChild(cap);                // scales with the phones
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ntf-toggle';
    btn.setAttribute('aria-label', 'Pause animation');
    btn.innerHTML = ICO.pause + ICO.play;
    media.appendChild(btn);
    // scale the 616 × 496 stage to the card
    function fit() { stage.style.setProperty('--k', media.clientWidth / 616); }
    fit();
    if (window.ResizeObserver) new ResizeObserver(fit).observe(media); else window.addEventListener('resize', fit);
    return { stage: stage, btn: btn };
  }

  function init(root) {
    if (root.dataset.ntfReady) return;
    root.dataset.ntfReady = '1';
    var ui = build(root), stage = ui.stage, btn = ui.btn;
    var feats = [].slice.call(root.querySelectorAll('.ntf-feature'));
    var notes = [].slice.call(stage.querySelectorAll('.ntf-n'));
    var tap = stage.querySelector('.ntf-tap');
    var part = -1, elapsed = 0, last = 0, raf = 0, events = [], started = false;
    var reasons = { offscreen: true };

    feats.forEach(function (f, i) {
      f.insertAdjacentHTML('afterbegin', '<span class="ntf-bar"><span class="ntf-bar-fill"></span></span>');
      f.setAttribute('role', 'button');
      f.setAttribute('tabindex', '0');
      f.addEventListener('click', function () { go(i); });
      f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(i); } });
    });

    // scripted steps run off the same clock as the progress bar, so pause freezes them too
    function later(fn, ms) { events.push({ at: ms, fn: fn }); }
    function clear() { events = []; }
    function fire() { events = events.filter(function (ev) { if (ev.at <= elapsed) { ev.fn(); return false; } return true; }); }
    function showNote(i, on) { var n = stage.querySelector('.ntf-n[data-n="' + i + '"]'); if (n) n.classList.toggle('is-on', on); }
    function chip(c, row, k) { return stage.querySelector('.ntf-rc[data-c="' + c + '"] .ntf-chip[data-row="' + row + '"][data-k="' + k + '"]'); }
    function setChips(n) { TAPS.forEach(function (t, j) { var el = chip(t[0], t[1], t[2]); if (el) el.classList.toggle('is-on', j < n); }); }
    function tapAt(el) {
      var s = stage.querySelector('.ntf-set'), r = el.getBoundingClientRect(), b = s.getBoundingClientRect();
      var k = b.width / s.offsetWidth || 1;            // screen-px per ui-px
      tap.style.left = ((r.left + r.width / 2 - b.left) / k) + 'px';
      tap.style.top = ((r.top + r.height / 2 - b.top) / k) + 'px';
      tap.classList.remove('is-go'); void tap.offsetWidth; tap.classList.add('is-go');
    }

    /* each part: set its starting state instantly, then script it */
    function setPart(i, animate) {
      clear();
      part = i;
      stage.dataset.part = i;
      feats.forEach(function (f, n) {
        f.classList.toggle('is-active', n === i);
        f.setAttribute('aria-pressed', String(n === i));
        f.querySelector('.ntf-bar-fill').style.transform = 'scaleY(0)';
      });
      stage.classList.remove('is-open', 'is-saved');
      if (i === 0) {
        notes.forEach(function (n) { n.classList.remove('is-on'); });
        setChips(0);
        if (!animate) { ALERTS.forEach(function (a, k) { showNote(k, true); }); return; }
        ALERTS.forEach(function (a, k) { later(function () { showNote(k, true); }, 500 + k * 1150); });
      } else if (i === 1) {
        ALERTS.forEach(function (a, k) { showNote(k, true); });
        setChips(0);
        if (!animate) { stage.classList.add('is-open'); return; }
        later(function () { stage.classList.add('is-open'); }, 450);
      } else {
        ALERTS.forEach(function (a, k) { showNote(k, true); });
        setChips(0);
        if (!animate) { setChips(TAPS.length); stage.classList.add('is-saved'); return; }
        TAPS.forEach(function (t, j) {
          var at = 700 + j * 560;
          later(function () { var el = chip(t[0], t[1], t[2]); if (el) tapAt(el); }, at);
          later(function () { var el = chip(t[0], t[1], t[2]); if (el) el.classList.add('is-on'); }, at + 120);
        });
        var sv = 700 + TAPS.length * 560 + 250;
        later(function () { tapAt(stage.querySelector('.ntf-save-btn')); }, sv);
        later(function () { stage.classList.add('is-saved'); }, sv + 140);
      }
    }

    function paused() { return Object.keys(reasons).some(function (k) { return reasons[k]; }); }
    function sync() { root.dataset.state = paused() ? 'paused' : 'playing'; stage.classList.toggle('is-held', !!reasons.user); }
    function fill(p) { var f = feats[part] && feats[part].querySelector('.ntf-bar-fill'); if (f) f.style.transform = 'scaleY(' + p + ')'; }
    function tick(t) {
      raf = 0;
      if (paused()) { last = 0; sync(); return; }
      if (last) elapsed += t - last;
      last = t;
      if (elapsed >= DUR[part]) { elapsed = 0; setPart((part + 1) % DUR.length, true); }
      fire();
      fill(Math.min(elapsed / DUR[part], 1));
      raf = requestAnimationFrame(tick);
    }
    function run() { sync(); if (!raf && !paused() && !REDUCE) { last = 0; raf = requestAnimationFrame(tick); } }
    function pause(why, on) { reasons[why] = on; last = 0; run(); }
    function go(i) {
      if (REDUCE) { setPart(i, false); return; }
      elapsed = 0; setPart(i, true); fill(0); run();
    }

    btn.addEventListener('click', function () {
      reasons.user = !reasons.user;
      btn.setAttribute('aria-label', reasons.user ? 'Play animation' : 'Pause animation');
      run();
    });
    document.addEventListener('visibilitychange', function () { pause('hidden', document.hidden); });

    root.classList.add('ntf', 'is-ready');
    if (REDUCE) { root.dataset.mode = 'still'; btn.hidden = true; setPart(0, false); return; }
    setPart(0, false);
    notes.forEach(function (n) { n.classList.remove('is-on'); });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var vis = e.isIntersecting && e.intersectionRatio >= 0.35;
        if (vis && !started) { started = true; elapsed = 0; setPart(0, true); }
        pause('offscreen', !vis);
      });
    }, { threshold: [0, 0.35] });
    io.observe(root.querySelector('.ntf-media'));
    sync();
  }

  function boot() { document.querySelectorAll('[data-ntf]').forEach(init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
