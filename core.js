/* =========================================
   HERO PARALLAX (TEXT-ONLY + DEPTH)
========================================= */
function initHeroParallax() {
  const hero = document.querySelector('.v2-hero-parallax');
  if (!hero) return;

  const bg = hero.querySelector('.v2-hero-bg');
  const content = hero.querySelector('.v2-hero-content');

  function handleScroll() {
    const headerOffset = 65; 
    const scrollY = Math.max(0, window.scrollY - headerOffset);
    const heroHeight = hero.offsetHeight;
    if (!heroHeight) return;

    const progress = Math.min(scrollY / heroHeight, 1);
    const eased = 1 - Math.pow(1 - progress, 4);

    if (bg) {
      const move = eased * Math.min(heroHeight * 0.18, 160);
      bg.style.transform = `translate3d(0, ${move}px, 0) scale(1.15)`;
    }

    if (content) {
      const start = 0.1;
      const p = Math.max(0, progress - start);
      const norm = Math.min(p / (1 - start), 1);
      const cEase = 1 - Math.pow(1 - norm, 4);

      const translateY = -cEase * 120;
      const opacity = 1 - cEase * 1.1;
      const scale = 1 - cEase * 0.05;

      content.style.transform = `translate3d(0, ${translateY}px, 0) scale(${scale})`;
      content.style.opacity = opacity;
    }
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        handleScroll();
        ticking = false;
      });
      ticking = true;
    }
  });
}


/* =========================================
   SCALE-UP PREMIUM SCROLL (50% TRIGGER)
========================================= */
function initScaleUpScroll() {
  const elements = document.querySelectorAll('.scale-up');
  if (!elements.length) return;

  function handleScroll() {
    const windowHeight = window.innerHeight;

    elements.forEach(el => {
      const rect = el.getBoundingClientRect();

      // 🔥 trigger starts when element is ~50% into viewport
      const triggerPoint = windowHeight * 0.5;
      const endPoint = windowHeight * 0.15;

      let progress = (triggerPoint - rect.top) / (triggerPoint - endPoint);
      progress = Math.max(0, Math.min(progress, 1));

      const eased = 1 - Math.pow(1 - progress, 4);

      // 🎯 PREMIUM MOTION
      const rotateX = 14 - (14 * eased);     // tilt forward
      const scale = 0.9 + (0.1 * eased);     // scale up
      const translateY = 60 * (1 - eased);   // lift upward

      el.style.transform = `
        perspective(1200px)
        translate3d(0, ${translateY}px, 0)
        rotateX(${rotateX}deg)
        scale(${scale})
      `;
    });
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        handleScroll();
        ticking = false;
      });
      ticking = true;
    }
  });
}


/* =========================================
   FADE SYSTEM
   .fade-scale only. .fade-in is owned by the animation repo
   (animation.js / animation.css, inside .fade-section).
========================================= */
function initFadeSystem() {
  const items = document.querySelectorAll('.fade-scale');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (!entry.isIntersecting) return;

      setTimeout(() => {
        entry.target.classList.add('show');
      }, i * 120);
    });
  }, { threshold: 0.15 });

  items.forEach(el => observer.observe(el));
}


/* =========================================
   LOGO CAROUSEL (TRUE INFINITE)
========================================= */
function initLogoCarousel() {
  // Copies the logo set until one "unit" is at least as wide as the strip, then runs two units so the
  // loop never shows a gap, on any screen width. The loop distance is measured from the logos' real
  // positions, so the gap between logos (.logo-track--tight) is included. Copies are hidden from screen readers.
  document.querySelectorAll('.logo-track').forEach(function (track) {
    if (track.dataset.logoLoop) return;
    track.dataset.logoLoop = '1';
    var base = Array.prototype.slice.call(track.children);
    var n = base.length;
    if (!n) return;

    function addSet() {
      base.forEach(function (el) {
        var c = el.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        if (c.tagName === 'IMG') c.alt = '';
        c.querySelectorAll('img').forEach(function (i) { i.alt = ''; });
        track.appendChild(c);
      });
    }
    function at(i) { return track.children[i].offsetLeft - track.children[0].offsetLeft; }

    addSet();
    var k = 1;
    function fill() {
      var set = at(n);
      if (set <= 0) return;
      var view = (track.parentElement || track).clientWidth;
      k = Math.max(1, Math.ceil(view / set));
      while (track.children.length < 2 * k * n) addSet();
    }

    var pos = 0;
    var speed = 0.3;
    function animate() {
      var unit = at(n * k);
      pos += speed;
      if (unit > 0 && pos >= unit) pos -= unit;
      track.style.transform = 'translateX(' + (-pos) + 'px)';
      requestAnimationFrame(animate);
    }

    fill();
    if (document.readyState !== 'complete') window.addEventListener('load', fill);
    window.addEventListener('resize', fill);
    // lazy logos can load after the page: re-measure as each one arrives
    base.forEach(function (el) {
      (el.tagName === 'IMG' ? [el] : Array.prototype.slice.call(el.querySelectorAll('img'))).forEach(function (img) {
        if (!img.complete) img.addEventListener('load', fill);
      });
    });
    requestAnimationFrame(animate);
  });
}


/* =========================================
   STATS CAROUSEL (FIXED + RESPONSIVE)
========================================= */
function initStatsCarousel() {
  const track = document.querySelector('.stats-track');
  if (!track) return;

  const originalHTML = track.innerHTML;
  let animationId = null;
  let isActive = false;
  let pos = 0;
  const speed = 0.2;

  function animate() {
    pos += speed;

    if (pos >= track.scrollWidth / 2) {
      pos = 0;
    }

    track.style.transform = `translateX(${-(pos) - 40}px)`;
    animationId = requestAnimationFrame(animate);
  }

  function start() {
    if (isActive) return;

    track.innerHTML = originalHTML + originalHTML;
    pos = 0;

    const stats = track.querySelectorAll('.stat-inner');

    stats.forEach((stat, i) => {
      stat.classList.remove('show');

      setTimeout(() => {
        stat.classList.add('show');
      }, i * 80);
    });

    animate();
    isActive = true;
  }

  function stop() {
    if (!isActive) return;

    cancelAnimationFrame(animationId);
    track.innerHTML = originalHTML;
    track.style.transform = 'none';
    isActive = false;
  }

  function check() {
    if (window.innerWidth < 1280) {
      start();
    } else {
      stop();
    }
  }

  check();
  window.addEventListener('resize', check);
}


/* =========================================
   HIGHLIGHT HEADING WORDS
========================================= */
function initHighlightLastWord() {
  document.querySelectorAll(
    '[data-highlight-last-word], [data-highlight-word]'
  ).forEach(heading => {
    const text = heading.textContent.trim();
    const words = text.split(/\s+/);
    const requestedWordPosition = Number.parseInt(
      heading.getAttribute('data-highlight-word'),
      10
    );

    if (
      Number.isInteger(requestedWordPosition) &&
      requestedWordPosition > 0 &&
      requestedWordPosition <= words.length
    ) {
      const wordIndex = requestedWordPosition - 1;
      const highlight = document.createElement('span');
      const content = [];

      highlight.className = 'highlight-last-word';
      highlight.textContent = words[wordIndex];

      if (wordIndex > 0) {
        content.push(
          document.createTextNode(`${words.slice(0, wordIndex).join(' ')} `)
        );
      }

      content.push(highlight);

      if (wordIndex < words.length - 1) {
        content.push(
          document.createTextNode(` ${words.slice(wordIndex + 1).join(' ')}`)
        );
      }

      heading.replaceChildren(...content);
      return;
    }

    const requestedWordCount = Number.parseInt(
      heading.getAttribute('data-highlight-last-word'),
      10
    );
    const wordCount = Number.isInteger(requestedWordCount) && requestedWordCount > 0
      ? requestedWordCount
      : 1;
    if (words.length <= wordCount) return;

    const precedingText = `${words.slice(0, -wordCount).join(' ')} `;
    const highlightedText = words.slice(-wordCount).join(' ');
    const highlight = document.createElement('span');

    highlight.className = 'highlight-last-word';
    highlight.textContent = highlightedText;

    heading.replaceChildren(
      document.createTextNode(precedingText),
      highlight
    );
  });
}


/* =========================================
   INIT
========================================= */
function initAll() {
  initHeroParallax();
  initScaleUpScroll(); // 👈 premium effect
  initFadeSystem();
  initLogoCarousel();
  initStatsCarousel();
  initHighlightLastWord();
}


/* =========================================
   WEBFLOW SAFE INIT
========================================= */
window.Webflow ||= [];
window.Webflow.push(() => {
  initAll();
});
