/* ==========================================================
   AUDIENCE CARDS (component: V2 Team Cards, [data-aud]) · savoyaground/core/audience-cards.js
   Shared module: entrance, card -> split panel interaction (v2.1), and the opt-in
   options (keep the role list: data-aud-keep / meta savoya-aud-keep; persona hover:
   meta savoya-aud-hover). Pair with audience-cards.css. Same code as the Team Cards
   blocks in home.js (Home can switch to this file and drop its copy).
   ========================================================== */

/* ==========================================================
   TEAM CARDS · ENTRANCE
   Component: V2 Team Cards ([data-aud]). Cards fade in 175ms apart, then chip, title, arrow,
   benefit line.
   ========================================================== */

(function () {
  var STAGGER = 175, FADE = 1000;
  function setup() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.querySelectorAll('[data-aud] .aud-grid').forEach(function (grid) {
      var steps = [];
      grid.querySelectorAll('.aud-item').forEach(function (item, k) {
        var at = k * STAGGER;
        steps.push([item, at]);
        ['.aud-chip', '.aud-title', '.aud-arrow', '.aud-benefit'].forEach(function (sel, j) {
          var el = item.querySelector(sel);
          if (el) steps.push([el, at + (j + 1) * STAGGER]);
        });
      });
      steps.forEach(function (s) { s[0].classList.add('aud-fade'); });
      var io = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        io.disconnect();
        var end = 0;
        steps.forEach(function (s) {
          s[0].style.transitionDelay = s[1] + 'ms';
          s[0].classList.add('aud-fade-on');
          end = Math.max(end, s[1]);
        });
        // hand the elements back to their normal hover / open transitions
        setTimeout(function () {
          steps.forEach(function (s) { s[0].classList.remove('aud-fade', 'aud-fade-on'); s[0].style.transitionDelay = ''; });
        }, end + FADE + 100);
      }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
      io.observe(grid);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
})();

/* ==========================================================
   TEAM CARDS · INTERACTION + DARK PANEL
   Click a card: photo flies into the dark split panel, copy comes in line by line.
   Prev / Next switch teams. Close or Escape reverse.
   ========================================================== */

/* AUDIENCE CARDS v2.1 (Dec 14). Click a card: its photo flies into the split panel, copy comes in
   line by line. Prev / Next switch teams. Close or Escape reverse.
   Option (off by default): data-aud-keep on .aud-stage, or <meta name="savoya-aud-keep" content="1">.
   The role list stays on screen while the
   panel is open. Only the photo, benefit and arrow transition out; the panel takes their
   place under the list. The active thumb follows the open team (Prev / Next, arrow keys,
   or a click on another role). Without the attribute, behavior is unchanged. */
(function () {
  var EASE_FLY = "cubic-bezier(.16,1,.3,1)";
  var EASE_OUT = "cubic-bezier(.22,.72,.23,1)";

  function init(stage) {
    if (stage.dataset.audReady) return;
    stage.dataset.audReady = "1";
    var grid = stage.querySelector(".aud-grid");
    var detail = stage.querySelector(".aud-detail");
    if (!grid || !detail) return;
    var keep = stage.hasAttribute("data-aud-keep") || !!document.querySelector('meta[name="savoya-aud-keep"]');
    if (keep) stage.setAttribute("data-aud-keep", "");
    var copy = detail.querySelector(".aud-detail-copy");
    var slot = detail.querySelector(".aud-detail-photo");
    var close = detail.querySelector(".aud-close");
    var eyebrow = detail.querySelector(".aud-detail-eyebrow");
    var title = detail.querySelector(".aud-detail-title");
    var desc = detail.querySelector(".aud-detail-desc");
    var list = detail.querySelector(".aud-detail-list");
    var prev = detail.querySelector(".aud-prev");
    var next = detail.querySelector(".aud-next");
    var count = detail.querySelector(".aud-count");
    var items = Array.prototype.slice.call(stage.querySelectorAll(".aud-item"));
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    var ACTIVE = [".aud-card", ".aud-photo", ".aud-title", ".aud-arrow", ".aud-benefit", ".aud-thumb"];
    var selected = null, motion = null, sliding = false;
    var phone = window.matchMedia("(max-width: 767px)");
    /* Phone + keep: iPhone-style push. The list slides away to the left, the panel slides in from the right */
    function pager() { return keep && phone.matches; }

    function q(el, s) { return el ? el.querySelector(s) : null; }
    function text(el) { return el ? el.textContent.trim() : ""; }
    function rect(el) {
      var b = stage.getBoundingClientRect();
      /* The featured photo may be mid Ken Burns: measure its layout box, not its scaled one */
      if (el.classList.contains("aud-photo") && el.offsetParent) {
        var p = el.offsetParent.getBoundingClientRect();
        return { left: p.left + el.offsetLeft - b.left, top: p.top + el.offsetTop - b.top, width: el.offsetWidth, height: el.offsetHeight };
      }
      var r = el.getBoundingClientRect();
      return { left: r.left - b.left, top: r.top - b.top, width: r.width, height: r.height };
    }
    function frame(r, radius) {
      return { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", borderRadius: radius };
    }
    function anim(el, frames, opts) {
      if (!el || reduce.matches || !el.animate) return Promise.resolve();
      opts.fill = "both";
      return el.animate(frames, opts).finished.catch(function () {});
    }
    function clear(els) {
      els.forEach(function (el) { if (el && el.getAnimations) el.getAnimations().forEach(function (a) { a.cancel(); }); });
    }
    function cardRadius(item) { return getComputedStyle(q(item, ".aud-media") || item).borderTopLeftRadius; }
    function srcRadius(item, src) { return keep ? getComputedStyle(src).borderTopLeftRadius : cardRadius(item); }
    function stacked() { return slot.offsetWidth >= detail.offsetWidth - 2; }
    function slotRadius() {
      var r = getComputedStyle(detail).borderTopLeftRadius || "24px";
      return stacked() ? r + " " + r + " 0 0" : r + " 0 0 " + r;
    }
    /* Where the photo flies from / back to: the big photo when it is shown, else the thumb */
    function source(item) {
      var photo = q(item, ".aud-photo");
      if (!keep || (photo && photo.offsetWidth)) return photo;
      return q(item, ".aud-thumb") || photo;
    }
    function setActive(i) {
      items.forEach(function (el, k) {
        ACTIVE.forEach(function (s) { var e = q(el, s); if (e) e.classList.toggle("is-active", k === i); });
      });
      var card = q(items[i], ".aud-card");
      if (card) card.dispatchEvent(new Event("focus")); /* keeps PersonaHover and the sentence in sync */
    }
    function lines() {
      return [eyebrow, title, desc].concat(Array.prototype.slice.call(list.children)).filter(Boolean);
    }
    function fill(i) {
      var item = items[i], card = q(item, ".aud-card"), data = q(item, ".aud-data");
      eyebrow.textContent = text(q(card, ".aud-chip"));
      title.textContent = text(q(card, ".aud-title"));
      desc.textContent = text(q(data, ".aud-data-desc"));
      list.innerHTML = "";
      (data ? data.querySelectorAll("li") : []).forEach(function (li) {
        var n = document.createElement("li"); n.textContent = text(li); list.appendChild(n);
      });
      if (count) count.textContent = (i + 1) + " / " + items.length;
      if (keep) items.forEach(function (el, k) { var c = q(el, ".aud-card"); if (c) c.setAttribute("aria-current", k === i ? "true" : "false"); });
    }
    function textIn(delay, quick) {
      return Promise.all(lines().map(function (el, k) {
        return anim(el, [{ opacity: 0, transform: "translateY(" + (quick ? 8 : 14) + "px)" }, { opacity: 1, transform: "none" }],
          { duration: quick ? 320 : 460, delay: delay + k * (quick ? 40 : 70), easing: EASE_OUT });
      }));
    }
    function makeMotion(src) {
      var wrap = document.createElement("div");
      wrap.className = "aud-motion";
      var img = document.createElement("img");
      img.src = src; img.alt = ""; img.className = "aud-motion-img";
      wrap.appendChild(img);
      stage.appendChild(wrap);
      return wrap;
    }
    function placeMotion() {
      if (!motion || sliding || !stage.classList.contains("is-open")) return;
      var f = frame(rect(slot), slotRadius());
      for (var k in f) motion.style[k] = f[k];
    }
    function others(i) { return items.filter(function (_, k) { return k !== i; }); }
    function bringIntoView() {
      var el = keep && stacked() ? detail : stage;
      var top = el.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.35) {
        window.scrollTo({ top: window.pageYOffset + top - 90, behavior: reduce.matches ? "auto" : "smooth" });
      }
    }

    function openPager(i) {
      selected = i;
      var item = items[i], photo = q(item, ".aud-photo");
      setActive(i);
      fill(i);
      var h0 = stage.offsetHeight, w = stage.offsetWidth;
      stage.setAttribute("data-motion", "");
      stage.classList.add("is-open");
      motion = makeMotion(photo.currentSrc || photo.src);
      placeMotion();
      sliding = true;
      var h1 = stage.offsetHeight;
      bringIntoView();
      lines().forEach(function (el) { el.style.opacity = "0"; });
      var push = [{ transform: "translateX(" + w + "px)" }, { transform: "none" }];
      Promise.all([
        anim(grid, [{ transform: "none", opacity: 1 }, { transform: "translateX(-30%)", opacity: 0 }], { duration: 460, easing: EASE_OUT }),
        anim(detail, push, { duration: 520, easing: EASE_FLY }),
        anim(motion, push, { duration: 520, easing: EASE_FLY }),
        anim(stage, [{ height: h0 + "px" }, { height: h1 + "px" }], { duration: 460, easing: EASE_OUT }),
        textIn(260)
      ]).then(function () {
        sliding = false;
        lines().forEach(function (el) { el.style.opacity = ""; });
        clear([grid, detail, motion, stage].concat(lines()));
        placeMotion();
        stage.classList.add("is-settled");
        stage.removeAttribute("data-motion");
        close.focus({ preventScroll: true });
      });
    }
    function shutPager() {
      var item = items[selected];
      var h0 = stage.offsetHeight, w = stage.offsetWidth;
      stage.setAttribute("data-motion", "");
      stage.classList.remove("is-settled");
      stage.classList.add("is-closing");
      stage.classList.remove("is-open");
      sliding = true;
      var h1 = stage.offsetHeight;
      var pop = [{ transform: "none" }, { transform: "translateX(" + w + "px)" }];
      Promise.all([
        anim(grid, [{ transform: "translateX(-30%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 460, easing: EASE_OUT }),
        anim(detail, pop, { duration: 460, easing: EASE_FLY }),
        anim(motion, pop, { duration: 460, easing: EASE_FLY }),
        anim(stage, [{ height: h0 + "px" }, { height: h1 + "px" }], { duration: 460, easing: EASE_OUT })
      ]).then(function () {
        sliding = false;
        stage.classList.remove("is-closing");
        motion.remove(); motion = null;
        clear([grid, detail, stage]);
        selected = null;
        stage.removeAttribute("data-motion");
        var card = q(item, ".aud-card");
        if (card) card.focus({ preventScroll: true });
      });
    }

    function open(i) {
      if (selected !== null || stage.hasAttribute("data-motion")) return;
      if (pager()) return openPager(i);
      selected = i;
      var item = items[i], photo = q(item, ".aud-photo");
      if (keep) setActive(i);
      fill(i);
      var src = source(item);
      var from = rect(src);
      motion = makeMotion(photo.currentSrc || photo.src);
      stage.setAttribute("data-motion", "");
      stage.classList.add("is-open");
      if (!keep) { grid.setAttribute("inert", ""); grid.setAttribute("aria-hidden", "true"); }
      placeMotion();
      var to = rect(slot);
      bringIntoView();
      lines().forEach(function (el) { el.style.opacity = "0"; });
      var steps = [
        anim(motion, [frame(from, srcRadius(item, src)), frame(to, slotRadius())], { duration: 680, easing: EASE_FLY }),
        anim(q(motion, "img"), [{ transform: "scale(1)" }, { transform: "scale(1.08)", offset: .55 }, { transform: "scale(1)" }], { duration: 900, easing: EASE_OUT }),
        anim(detail, [{ opacity: 0 }, { opacity: 1 }], { duration: 360, delay: 120, easing: EASE_OUT }),
        anim(close, [{ opacity: 0, transform: "translateY(-6px)" }, { opacity: 1, transform: "none" }], { duration: 360, delay: 380, easing: EASE_OUT }),
        textIn(300)
      ];
      if (!keep) {
        steps.push(anim(photo, [{ opacity: 1 }, { opacity: 0 }], { duration: 120 }));
        others(i).forEach(function (o, k) {
          steps.push(anim(o, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.96)" }], { duration: 320, delay: k * 30, easing: EASE_OUT }));
        });
      }
      Promise.all(steps).then(function () {
        lines().forEach(function (el) { el.style.opacity = ""; });
        clear([motion, q(motion, "img"), detail, close, photo].concat(lines(), items));
        stage.classList.add("is-settled");
        stage.removeAttribute("data-motion");
        close.focus({ preventScroll: true });
      });
    }

    function goTo(i, dir) {
      if (selected === null || i === selected || stage.hasAttribute("data-motion")) return;
      stage.setAttribute("data-motion", "");
      if (keep) setActive(i);
      var photo = q(items[i], ".aud-photo");
      var outgoing = motion.lastElementChild;
      var incoming = document.createElement("img");
      incoming.src = photo.currentSrc || photo.src; incoming.alt = ""; incoming.className = "aud-motion-img";
      motion.appendChild(incoming);
      var dx = dir > 0 ? 24 : -24;
      var imgIn = pager()
        ? Promise.all([
            anim(incoming, [{ transform: "translateX(" + (dir > 0 ? 100 : -100) + "%)" }, { transform: "none" }], { duration: 460, easing: EASE_FLY }),
            anim(outgoing, [{ transform: "none" }, { transform: "translateX(" + (dir > 0 ? -100 : 100) + "%)" }], { duration: 460, easing: EASE_FLY })
          ])
        : anim(incoming, [{ opacity: 0, transform: "scale(1.06)" }, { opacity: 1, transform: "scale(1)" }], { duration: 480, easing: EASE_OUT });
      Promise.all([
        imgIn,
        Promise.all(lines().map(function (el) {
          return anim(el, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateX(" + (-dx) + "px)" }], { duration: 150, easing: "ease-in" });
        }))
      ]).then(function () {
        clear(lines());
        selected = i;
        fill(i);
        lines().forEach(function (el) { el.style.opacity = "0"; });
        return textIn(0, true);
      }).then(function () {
        lines().forEach(function (el) { el.style.opacity = ""; });
        clear(lines().concat([incoming]));
        if (outgoing) outgoing.remove();
        stage.removeAttribute("data-motion");
      });
    }
    function go(step) {
      if (selected === null) return;
      goTo((selected + step + items.length) % items.length, step);
    }

    function shut() {
      if (selected === null || stage.hasAttribute("data-motion")) return;
      if (pager()) return shutPager();
      var item = items[selected], photo = q(item, ".aud-photo");
      stage.setAttribute("data-motion", "");
      stage.classList.remove("is-settled");
      var src = source(item);
      if (!keep) photo.style.opacity = "0";
      var from = rect(motion), to = rect(src);
      /* Panel above the list (tablet / phone): the list shifts when it closes, so fade instead of flying back */
      var fly = !(keep && src !== photo);
      var steps = [
        fly ? anim(motion, [frame(from, motion.style.borderRadius), frame(to, srcRadius(item, src))], { duration: 520, easing: EASE_FLY })
            : anim(motion, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: EASE_OUT }),
        anim(copy, [{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: "ease-in" }),
        anim(detail, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 80, easing: EASE_OUT })
      ];
      if (!keep) {
        others(selected).forEach(function (o, k) {
          steps.push(anim(o, [{ opacity: 0, transform: "scale(.96)" }, { opacity: 1, transform: "none" }], { duration: 380, delay: 160 + k * 40, easing: EASE_OUT }));
        });
      }
      Promise.all(steps).then(function () {
        /* Show the real photo without its fade, then drop the flying copy: no flash */
        photo.style.transition = "none";
        photo.style.opacity = "";
        stage.classList.remove("is-open");
        void photo.offsetWidth;
        motion.remove(); motion = null;
        requestAnimationFrame(function () { photo.style.transition = ""; });
        clear([detail, copy].concat(items));
        var card = q(item, ".aud-card");
        selected = null;
        stage.removeAttribute("data-motion");
        if (!keep) { grid.removeAttribute("inert"); grid.removeAttribute("aria-hidden"); }
        if (card) card.focus({ preventScroll: true });
      });
    }

    items.forEach(function (item, i) {
      var card = q(item, ".aud-card");
      if (!card) return;
      card.setAttribute("role", "button");
      card.setAttribute("aria-haspopup", "dialog");
      function pick(e) {
        e.preventDefault();
        if (keep && selected !== null) goTo(i, i > selected ? 1 : -1); else open(i);
      }
      card.addEventListener("click", pick);
      card.addEventListener("keydown", function (e) { if (e.key === " ") pick(e); });
    });
    close.addEventListener("click", function (e) { e.preventDefault(); shut(); });
    if (prev) prev.addEventListener("click", function (e) { e.preventDefault(); go(-1); });
    if (next) next.addEventListener("click", function (e) { e.preventDefault(); go(1); });
    stage.addEventListener("keydown", function (e) {
      if (selected === null) return;
      if (e.key === "Escape") shut();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    });
    /* Swipe the panel left / right for the next / previous team */
    var sx = null, sy = 0;
    detail.addEventListener("touchstart", function (e) { var t = e.touches[0]; sx = t.clientX; sy = t.clientY; }, { passive: true });
    detail.addEventListener("touchend", function (e) {
      if (sx === null) return;
      var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      sx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
    }, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(placeMotion).observe(stage);
  }
  function boot() { document.querySelectorAll("[data-aud]").forEach(init); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();

/* PERSONA HOVER v1.2 (Dec 14, moved from the Webflow-registered PersonaHover 1.1.0 script).
   Option (off by default): <meta name="savoya-aud-hover" content="1">. Hover or focus a role to make it
   active (card, photo, title, arrow, benefit, thumb get is-active) and swap the sentence copy
   (data-role / data-need): old words fade out, new words fade in slower. The sentence block keeps the
   height of its longest version at every width, so nothing below it jumps. */
(function(){if(!document.querySelector('meta[name="savoya-aud-hover"]'))return;
var Q=['.aud-card','.aud-photo','.aud-title','.aud-arrow','.aud-benefit','.aud-thumb'],rm=matchMedia('(prefers-reduced-motion: reduce)');
function init(st){if(st.dataset.audHover)return;st.dataset.audHover='1';var it=[].slice.call(st.querySelectorAll('.aud-item'));if(!it.length)return;
var sec=st.closest('.aud-section'),r=sec&&sec.querySelector('.aud-sentence-role'),n=sec&&sec.querySelector('.aud-sentence-need'),cur=-1;
/* Fixed height (Dec 14): invisible copies of every sentence share one grid cell with the live one, so the block is always as tall as the longest sentence at any width */
var h2=sec&&sec.querySelector('.aud-sentence');if(h2&&!h2.parentNode.classList.contains('aud-sentence-wrap')){var wrap=document.createElement('div');wrap.className='aud-sentence-wrap';wrap.style.cssText='display:grid';h2.parentNode.insertBefore(wrap,h2);wrap.appendChild(h2);h2.style.gridArea='1/1';
it.forEach(function(el){var g=h2.cloneNode(true);g.classList.remove('fade-in');g.setAttribute('aria-hidden','true');g.style.cssText='grid-area:1/1;visibility:hidden;pointer-events:none';var gr=g.querySelector('.aud-sentence-role'),gn=g.querySelector('.aud-sentence-need');if(gr&&el.dataset.role)gr.textContent=el.dataset.role;if(gn&&el.dataset.need)gn.textContent=el.dataset.need;wrap.insertBefore(g,h2)})}
function swap(el,t){if(!el||!t)return;if(el._to===undefined&&el.textContent===t){el._to=t;return}if(el._to===t)return;el._to=t;
/* Fade the old words out, then the new words in, slower (Dec 14) */
if(!el.animate||rm.matches){el.textContent=t;return}
var ez='cubic-bezier(.25,.1,.25,1)',tok=(el._tok||0)+1;el._tok=tok;
el.getAnimations().forEach(function(a){a.cancel()});
var out=el.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-4px)'}],{duration:350,easing:ez,fill:'forwards'});
out.finished.then(function(){if(el._tok!==tok)return;el.textContent=t;out.cancel();
el.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:900,easing:ez,fill:'backwards'})}).catch(function(){})}
function set(i){if(i===cur)return;cur=i;it.forEach(function(el,k){Q.forEach(function(q){var e=el.querySelector(q);if(e)e.classList.toggle('is-active',k===i)})});var d=it[i].dataset;swap(r,d.role);swap(n,d.need)}
it.forEach(function(el,k){var c=el.querySelector('.aud-card');if(!c)return;c.addEventListener('mouseenter',function(){if(!st.classList.contains('is-open'))set(k)});c.addEventListener('focus',function(){set(k)})});set(0)}
function boot(){document.querySelectorAll('.aud-photo').forEach(function(i){i.loading='eager';i.decoding='async'});document.querySelectorAll('[data-aud]').forEach(init)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot()})();
