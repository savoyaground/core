/* ==========================================================================
   HERO VIDEO (Hero Parallax, any variant) · savoyaground/core/hero-video.js
   Off unless the page head has:
     <meta name="savoya-hero-video" content="<desktop mp4 url>">
     optional: <meta name="savoya-hero-video-sm" content="<mobile mp4 url>">  (used under 992px)
               <meta name="savoya-hero-video-poster" content="<image url>">
   Puts a muted, looping video over the hero photos (.v2-hero-bg), under the AI glare,
   with a shade so the headline, status cards and booking bar stay readable.
   Reduced motion or Save-Data: poster only.
   ========================================================================== */
(function () {
  'use strict';
  function meta(n) { var m = document.querySelector('meta[name="' + n + '"]'); return m ? m.getAttribute('content') : ''; }
  function boot() {
    var src = meta('savoya-hero-video'); if (!src) return;
    var bg = document.querySelector('.v2-hero-parallax .v2-hero-bg') || document.querySelector('.v2-hero-bg');
    if (!bg || bg.querySelector('.hero-video')) return;
    var small = meta('savoya-hero-video-sm'), poster = meta('savoya-hero-video-poster');
    var still = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || (navigator.connection && navigator.connection.saveData);

    var wrap = document.createElement('div'); wrap.className = 'hero-video'; wrap.setAttribute('aria-hidden', 'true');
    var v = document.createElement('video');
    v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.autoplay = !still;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('preload', still ? 'none' : 'auto');
    if (poster) v.poster = poster;
    if (!still) v.src = (small && window.innerWidth < 992) ? small : src;
    wrap.appendChild(v);
    var shade = document.createElement('div'); shade.className = 'hero-video-shade'; wrap.appendChild(shade);

    var glare = bg.querySelector('.hero-ai-glare');
    bg.insertBefore(wrap, glare || null);
    bg.classList.add('has-hero-video');

    function ready() { wrap.classList.add('is-ready'); }
    if (still) { ready(); return; }
    v.addEventListener('playing', ready, { once: true });
    v.addEventListener('loadeddata', function () { var p = v.play(); if (p && p.catch) p.catch(ready); }, { once: true });
    // pause while the hero is off screen (saves battery); resume when back
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { if (es[0].isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }, { threshold: .05 }).observe(bg);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
