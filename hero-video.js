/* ==========================================================================
   HERO VIDEO (Hero Parallax, any variant) · savoyaground/core/hero-video.js
   Off unless the page head has:
     <meta name="savoya-hero-video" content="<desktop mp4 url>">
     optional: <meta name="savoya-hero-video-sm" content="<mobile mp4 url>">  (used under 992px)
               <meta name="savoya-hero-video-poster" content="<image url>">
   Puts a muted, looping video over the hero photos (.v2-hero-bg), under the AI glare,
   with a shade so the headline, status cards and booking bar stay readable.
   Reduced motion or Save-Data: poster only.
   Option (off by default): <meta name="savoya-hero-video-lead" content="200">. The video leads the entrance:
     the headline, copy, buttons and badge wait until the video is playing, then start this many ms later
     (cap: 1.5s if the video never plays). The headline also stops waiting for the gold last word when
     core.js isn't on the page (animation.js would otherwise hold it 1.5s for a word that never comes).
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

    /* lead option: hold the hero copy until the video plays (see header) */
    var lead = parseInt(meta('savoya-hero-video-lead'), 10), hero = bg.closest('.v2-hero-parallax'), held = false;
    if (!still && hero && lead >= 0) {
      held = true;
      hero.classList.add('is-video-hold');
      if (!document.querySelector('script[src*="/core.js"]')) {
        [].forEach.call(hero.querySelectorAll('.heading-1-v2[data-highlight-last-word]'), function (h) { h.removeAttribute('data-highlight-last-word'); });
      }
      setTimeout(release, 1500);
    }
    function release() { if (!held) return; held = false; hero.classList.remove('is-video-hold'); }

    function ready() { wrap.classList.add('is-ready'); if (held) setTimeout(release, lead); }
    if (still) { ready(); return; }
    v.addEventListener('playing', ready, { once: true });
    v.addEventListener('loadeddata', function () { var p = v.play(); if (p && p.catch) p.catch(ready); }, { once: true });
    // pause while the hero is off screen (saves battery); resume when back
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { if (es[0].isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }, { threshold: .05 }).observe(bg);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
