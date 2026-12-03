/* ==========================================================================
   Savoya Home · How it works cards  (savoyaground/core → how-it-works.js)
   Loaded with `defer` on pages that have the How it works section (.hiw-grid).

   1. Artwork  – builds each card's artwork into its .hiw-fit box
                 (booking widget, chauffeur card + name sign, live trip map)
   2. Fit      – scales the 416 × 440 artwork to the column width (--hiw-s)
   3. Motion   – GSAP + ScrollTrigger load when the section is near, then each
                 card plays once as it scrolls into view. Desktop (992px+):
                 one trigger for the row, cards start 0.5 s apart. Tablet and
                 phone: each card plays when it scrolls into view.
                 Reduced motion or no GSAP: cards stay in their final state.

   Images are Webflow assets (CDN); icons are inline SVG from Figma.
   Source: Figma "Web Template Library" → How It Works → Version 3 (6709:6708)
   ========================================================================== */
(function () {
  'use strict';

  var root = document.querySelector('.hiw-grid');
  if (!root) return;

  var CDN = 'https://cdn.prod.website-files.com/62faa9dc6b970a350019a1cd/';
  var IMG = {
    standard: CDN + '6ae4dac1675db91415368cbf_hiw-standard.webp',
    premium: CDN + '6ae4dac1790a43e7a48c36eb_hiw-premium.webp',
    suv: CDN + '6ae4dac1ec12904614056b2a_hiw-suv.webp',
    chauffeur: CDN + '6ae4dac1a0a5181186a9a6f6_hiw-chauffeur.webp',
    map: CDN + '6ae4dac1a0a5181186a9a6e1_hiw-map.webp'
  };
  var GSAP = 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js';
  var SCROLL_TRIGGER = 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js';
  var CASCADE = 0.5;   // seconds between cards on desktop

  /* ---------- Icons (inline SVG from Figma) ---------- */
  var SVG = {
    pick: '<svg viewBox="0 0 10 10" fill="none"><path d="M9 5C9 7.20914 7.20914 9 5 9C2.79086 9 1 7.20914 1 5C1 2.79086 2.79086 1 5 1C7.20914 1 9 2.79086 9 5Z" stroke-width="2" stroke="#1D1D1D"/></svg>',
    drop: '<svg viewBox="0 0 10 10" fill="none"><circle cx="5" cy="5" r="5" fill="#1D1D1D"/></svg>',
    person: '<svg viewBox="0 0 14 14" fill="none"><path d="M1.16667 14C1.16667 14 0 14 0 12.8333C0 11.6667 1.16667 8.16667 7 8.16667C12.8333 8.16667 14 11.6667 14 12.8333C14 14 12.8333 14 12.8333 14H1.16667Z" fill="#000"/><path d="M7 7C8.933 7 10.5 5.433 10.5 3.5C10.5 1.567 8.933 0 7 0C5.067 0 3.5 1.567 3.5 3.5C3.5 5.433 5.067 7 7 7Z" fill="#000"/></svg>',
    logoIcon: '<svg width="12.83" height="15.02" viewBox="0 0 12.8266 15.0165" fill="none"><path d="M12.7499 9.21817V4.36883L5.30928 0L0.000191198 3.11911V4.34625L9.72638 10.0553L5.31137 12.6489L3.10608 11.3533V7.62016L2.13151 7.04825V10.7837L0.974378 10.1038V6.37044L0 5.79834V10.6479L7.44077 15.0165L12.7497 11.8976V10.6705L3.02368 4.96142L7.43849 2.36759L9.64342 3.663V7.39616L10.6184 7.96807V4.23284L11.7755 4.91253V8.64626L12.7499 9.21817ZM11.7753 11.2565V11.3531L7.44077 13.8999L6.26167 13.2073L10.6784 10.6125L11.7753 11.2565ZM2.07167 4.404L0.974568 3.76023V3.66356L5.30928 1.11675L6.48801 1.80922L2.07167 4.404Z" fill="#2C2C2C"/></svg>',
    wordmark: '<svg width="38.52" height="5.9" viewBox="0 0 38.5167 5.90147" fill="#2C2C2C"><path d="M35.0234 0.0774586H34.3099L31.0413 5.83282H32.8142L33.2904 4.9474H36.0604L36.5281 5.83282H38.3008L35.0234 0.0774586ZM33.9309 3.7631L34.6665 2.30656L35.3957 3.7631H33.9309Z"/><path d="M3.01373 2.28444C2.0387 2.12285 1.78608 2.07636 1.78608 1.78638C1.78608 1.4964 2.13177 1.30381 2.71458 1.30381C3.32767 1.29837 3.92004 1.52541 4.37214 1.93912L5.07904 0.697283C4.60704 0.327613 3.7428 0 2.68577 0C1.21214 0 0.199438 0.759268 0.199438 1.855C0.199438 2.95074 1.09691 3.31155 2.43315 3.52628C3.61427 3.71664 3.87353 3.80961 3.87353 4.10843C3.87353 4.40729 3.52784 4.59987 2.78549 4.59987C2.40103 4.60813 2.01891 4.53822 1.66235 4.39436C1.30578 4.25054 0.982223 4.03575 0.711331 3.76312L0 5.01824C0.503028 5.4986 1.4692 5.8926 2.79214 5.8926C4.15718 5.8926 5.46905 5.27946 5.46905 3.97786C5.46905 2.98836 4.64027 2.55229 3.01373 2.28444Z"/><path d="M8.94591 0.0774586L5.67733 5.83282H7.45012L7.92656 4.9474H10.6965L11.1641 5.83282H12.9369L9.66834 0.0774586H8.94591ZM8.56921 3.7631L9.30713 2.30656L10.0362 3.7631H8.56921Z"/><path d="M22.3417 0C20.4227 0 18.9668 1.24183 18.9668 2.94409C18.9668 4.64635 20.4138 5.90147 22.3417 5.90147C24.2696 5.90147 25.7322 4.64857 25.7322 2.94409C25.7322 1.23962 24.2674 0 22.3417 0ZM22.3417 4.57551C21.36 4.57551 20.5689 3.94021 20.5689 2.94409C20.5689 1.94797 21.3578 1.32595 22.3417 1.32595C23.3256 1.32595 24.1455 1.94797 24.1455 2.94409C24.1455 3.94021 23.33 4.57551 22.3417 4.57551Z"/><path d="M15.2593 3.42441L13.4112 0.0774586H11.6295L14.8981 5.82398H15.6117L18.8802 0.0774586H17.1008L15.2593 3.42441Z"/><path d="M30.6027 0.0774586L29.0692 2.22244L27.5335 0.0774586H25.6012L28.3002 3.70999V5.82398H29.8426V3.70112L32.5373 0.0774586H30.6027Z"/><path fill-rule="evenodd" clip-rule="evenodd" d="M37.206 0.729482C37.206 0.408404 37.4663 0.148118 37.7872 0.148118C38.1082 0.148118 38.3685 0.408404 38.3685 0.729482C38.3685 1.05056 38.1082 1.31085 37.7872 1.31085C37.4663 1.31085 37.206 1.05056 37.206 0.729482ZM37.7872 0C37.3843 0 37.0577 0.3266 37.0577 0.729482C37.0577 1.13237 37.3843 1.45897 37.7872 1.45897C38.1902 1.45897 38.5167 1.13237 38.5167 0.729482C38.5167 0.3266 38.1902 0 37.7872 0ZM37.8354 0.646537C37.8176 0.662089 37.7881 0.670236 37.7473 0.670236H37.6644V0.473979H37.7473C37.7881 0.473979 37.8176 0.481385 37.8354 0.496196C37.8532 0.511749 37.8628 0.536189 37.8628 0.570997C37.8628 0.606544 37.8532 0.631725 37.8354 0.646537ZM37.6644 1.09459V0.805763H37.7198C37.7516 0.805763 37.7776 0.813171 37.7969 0.827241C37.8161 0.840571 37.8354 0.867232 37.8538 0.905004L37.9471 1.09459H38.1566L38.0493 0.878343C38.028 0.833906 38.0064 0.801322 37.9851 0.779843C37.9635 0.758367 37.9398 0.744293 37.9124 0.737629C37.962 0.722817 37.9982 0.698377 38.0227 0.666533C38.0472 0.633946 38.0589 0.592473 38.0589 0.542113C38.0589 0.468794 38.0361 0.415472 37.9886 0.382146C37.9419 0.348079 37.8686 0.331044 37.768 0.331044H37.4674V1.09459H37.6644Z"/></svg>',
    glow: '<svg width="176" height="176" viewBox="0 0 176 176" fill="none"><defs><filter id="hiw-glow-f" x="0" y="0" width="176" height="176" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="17.6"/></filter></defs><circle cx="88" cy="88" r="52.8" fill="#FFD6AE" filter="url(#hiw-glow-f)"/></svg>',
    pin: '<svg viewBox="0 0 35.2 35.2" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M4.4 14.6667C4.4 7.37651 10.3098 1.46667 17.6 1.46667C24.8902 1.46667 30.8 7.37651 30.8 14.6667C30.8 18.3717 29.118 21.619 26.8287 24.5916C24.9157 27.0756 22.4669 29.5032 20.0209 31.9279L20.0192 31.9296C19.5572 32.3876 19.0953 32.8456 18.6371 33.3038C18.0643 33.8765 17.1357 33.8765 16.5629 33.3038C16.1044 32.8452 15.6411 32.386 15.1788 31.9276C12.7328 29.5029 10.2843 27.0756 8.37132 24.5916C6.08202 21.619 4.4 18.3717 4.4 14.6667ZM22 14.6667C22 17.0967 20.0301 19.0667 17.6 19.0667C15.1699 19.0667 13.2 17.0967 13.2 14.6667C13.2 12.2366 15.1699 10.2667 17.6 10.2667C20.0301 10.2667 22 12.2366 22 14.6667Z" fill="#000"/></svg>',
    dest: '<svg viewBox="0 0 46.9334 46.9334" fill="none"><circle opacity="0.1" cx="23.4667" cy="23.4668" r="23.4667" fill="#A87952"/><path d="M25.586 35.4641C28.7815 32.6518 34.4667 26.9061 34.4667 21.6334C34.4667 18.716 33.3078 15.9181 31.2449 13.8552C29.182 11.7923 26.3841 10.6334 23.4667 10.6334C20.5493 10.6334 17.7514 11.7923 15.6885 13.8552C13.6256 15.9181 12.4667 18.716 12.4667 21.6334C12.4667 26.9061 18.15 32.6518 21.3474 35.4641C21.9306 35.9846 22.685 36.2724 23.4667 36.2724C24.2484 36.2724 25.0028 35.9846 25.586 35.4641ZM19.8 21.6334C19.8 20.661 20.1864 19.7283 20.874 19.0407C21.5616 18.3531 22.4942 17.9668 23.4667 17.9668C24.4392 17.9668 25.3718 18.3531 26.0594 19.0407C26.7471 19.7283 27.1334 20.661 27.1334 21.6334C27.1334 22.6059 26.7471 23.5385 26.0594 24.2261C25.3718 24.9138 24.4392 25.3001 23.4667 25.3001C22.4942 25.3001 21.5616 24.9138 20.874 24.2261C20.1864 23.5385 19.8 22.6059 19.8 21.6334Z" fill="#A87952"/></svg>',
    pointer: '<svg viewBox="0 0 26.4 16.6222" fill="none"><path d="M12.0267 0.586667C12.6133 -0.195556 13.7867 -0.195555 14.3733 0.586667L26.4 16.6222H0L12.0267 0.586667Z" fill="#fff"/></svg>',
    car: '<svg viewBox="0 0 21.1376 45.1379" preserveAspectRatio="none" fill="none"><path fill-rule="evenodd" d="M3.04466 2.67444C3.04466 2.67444 2.99359 3.3497 3.75895 3.29988C4.52431 3.24982 6.73618 0.972727 6.45963 0.548032C6.18308 0.123336 3.37652 2.04924 3.04466 2.67444" fill="#F38744"/><path fill-rule="evenodd" d="M18.3568 2.67444C18.3568 2.67444 18.4079 3.3497 17.6425 3.29988C16.8772 3.24982 14.6653 0.972727 14.9418 0.548032C15.2184 0.123336 18.0252 2.04924 18.3568 2.67444" fill="#F38744"/><path fill-rule="evenodd" d="M11.1279 0.0298981V45.117C11.0098 45.1231 10.9106 45.129 10.8309 45.1319V45.138C10.8309 45.138 10.7925 45.138 10.7252 45.1351C10.6562 45.138 10.6179 45.138 10.6179 45.138V45.1319C9.3749 45.0808 3.03701 44.5995 2.52578 40.1393C2.52578 40.1393 1.95923 36.0948 1.81847 34.1848C1.67596 32.276 1.81847 11.1093 1.81847 11.1093C1.81847 11.1093 0.711535 4.99852 3.55298 2.78663C6.39568 0.573284 6.81971 0.286572 7.66953 0.208422C8.36289 0.144192 10.0284 0.046505 10.6179 0.011826V0C10.6179 0 10.6562 0.00303412 10.7252 0.00596474C10.7925 0.00303412 10.8309 0 10.8309 0V0.011826C10.9118 0.0164661 11.0115 0.0225716 11.1279 0.0298981" fill="#2C2D30"/><path fill-rule="evenodd" d="M10.3163 0.0298981V45.117C10.4344 45.1231 10.5338 45.129 10.6133 45.1319V45.138C10.6133 45.138 10.6517 45.138 10.7189 45.1351C10.7879 45.138 10.8261 45.138 10.8261 45.138V45.1319C12.0695 45.0808 18.4069 44.5995 18.9186 40.1393C18.9186 40.1393 19.4849 36.0948 19.6257 34.1848C19.768 32.276 19.6257 11.1093 19.6257 11.1093C19.6257 11.1093 20.7324 4.99852 17.8914 2.78663C15.0485 0.573284 14.6245 0.286572 13.7746 0.208422C13.081 0.144192 11.4155 0.046505 10.8261 0.011826V0C10.8261 0 10.7879 0.00303412 10.7189 0.00596474C10.6517 0.00303412 10.6133 0 10.6133 0V0.011826C10.5323 0.0164661 10.4327 0.0225716 10.3163 0.0298981" fill="#2C2D30"/><path fill-rule="evenodd" d="M18.3746 11.6987C15.798 8.80864 10.7247 8.91292 10.7247 8.91292C10.7247 8.91292 5.65147 8.80864 3.07511 11.6987C3.07511 11.6987 2.89772 11.6555 3.07511 12.7315C3.25225 13.8075 3.81879 17.8694 3.81879 17.8694C3.81879 17.8694 5.81989 16.9494 10.7247 16.9059C15.6295 16.9494 17.6311 17.8691 17.6311 17.8691C17.6311 17.8691 18.1977 13.8075 18.3746 12.7315C18.5517 11.6552 18.3746 11.6987 18.3746 11.6987" fill="#6C737F"/><path fill-rule="evenodd" d="M10.7056 40.7479C11.5385 40.7049 15.0691 40.4409 17.1641 38.9937L16.8723 32.6064C16.8723 32.6064 14.7723 33.5474 10.6154 33.6707C6.45851 33.5474 4.35875 32.6064 4.35875 32.6064L4.06651 38.9937C6.16203 40.4409 9.69235 40.7049 10.5252 40.7479V40.7555C10.5252 40.7555 10.5571 40.7548 10.6154 40.7523C10.6737 40.7548 10.7056 40.7555 10.7056 40.7555V40.7479Z" fill="#6C737F"/><path fill-rule="evenodd" d="M3.43952 38.8548C3.43952 38.8548 4.82749 28.4765 2.36672 12.169C2.36672 12.169 1.66315 33.3523 3.43952 38.8548" fill="#6C737F"/><path fill-rule="evenodd" d="M17.9476 38.8548C17.9476 38.8548 16.5596 28.4765 19.0204 12.169C19.0204 12.169 19.724 33.3523 17.9476 38.8548" fill="#6C737F"/><path fill-rule="evenodd" d="M2.59686 13.5473C2.59686 13.5473 0.41887 14.068 0.153286 14.6756C-0.112298 15.2832 -0.07692 15.5606 0.613697 15.4217C1.30456 15.2832 2.59686 14.9186 2.59686 14.9186C2.59686 14.9186 3.23441 13.2523 2.59686 13.5473" fill="#2C2C2C"/><path fill-rule="evenodd" d="M2.33067 14.9924L2.35235 15.0225L2.99638 15.9083L2.7577 14.07" fill="#2C2C2C"/><path fill-rule="evenodd" d="M18.5405 13.5473C18.5405 13.5473 20.7185 14.068 20.9843 14.6756C21.2499 15.2832 21.2143 15.5606 20.5237 15.4217C19.8328 15.2832 18.5405 14.9186 18.5405 14.9186C18.5405 14.9186 17.9032 13.2523 18.5405 13.5473" fill="#2C2C2C"/><path fill-rule="evenodd" d="M18.8069 14.9924L18.7853 15.0225L18.141 15.9083L18.3797 14.07" fill="#2C2C2C"/></svg>'
  };


  /* ==========================================================================
     1. Artwork
     ========================================================================== */
  function vehicle(id, name, sub, img, max, checked) {
    return '<div class="hiw-row" id="hiw-v-' + id + '" role="radio" aria-checked="' + checked + '">' +
      '<div class="hiw-thumb"><img src="' + img + '" alt="" width="58" height="29" loading="lazy" decoding="async"></div>' +
      '<div class="hiw-info"><div class="hiw-v-name">' + name + '</div><div class="hiw-v-sub">' + sub + '</div></div>' +
      '<div class="hiw-cap">' + SVG.person + max + ' max</div></div>';
  }

  var ART = [
    /* Step 1 · Book your trip */
    '<div class="hiw-art hiw-art--book" aria-hidden="true"><div class="hiw-widget" id="hiw-widget">' +
      '<div class="hiw-route">' +
        '<div class="hiw-stop"><span class="hiw-mk" id="hiw-mk-pick">' + SVG.pick + '</span><span class="hiw-stop-t" id="hiw-t-pick" data-text="DFW International Airport">DFW International Airport</span></div>' +
        '<div class="hiw-stop"><span class="hiw-mk" id="hiw-mk-drop">' + SVG.drop + '</span><span class="hiw-stop-t" id="hiw-t-drop" data-text="Hotel Crescent Court, Dallas">Hotel Crescent Court, Dallas</span></div>' +
        '<div class="hiw-meta" id="hiw-meta">Fri, Oct 23 · 1:45 PM · 2 passengers</div>' +
      '</div>' +
      '<div class="hiw-divider" id="hiw-divider"></div>' +
      '<div class="hiw-options" id="hiw-options">' +
        '<div class="hiw-ring" id="hiw-ring"></div>' +
        vehicle('standard', 'Standard Sedan', 'E-Class or similar', IMG.standard, 3, true) +
        vehicle('premium', 'Premium Sedan', 'S-Class or similar', IMG.premium, 3, false) +
        vehicle('suv', 'SUV', 'Escalade or similar', IMG.suv, 6, false) +
      '</div>' +
      '<div class="hiw-cta" id="hiw-cta">' +
        '<span class="hiw-lbl" id="hiw-lbl-idle">Next: Generate Quote</span>' +
        '<span class="hiw-lbl" id="hiw-lbl-load">Generating quote<span class="hiw-dots"><i>.</i><i>.</i><i>.</i></span></span>' +
        '<span class="hiw-lbl" id="hiw-lbl-done">Quote ready</span>' +
      '</div>' +
    '</div></div>',

    /* Step 2 · Meet your chauffeur */
    '<div class="hiw-art hiw-art--meet" aria-hidden="true"><div class="hiw-stack">' +
      '<div class="hiw-ch-card" id="hiw-ch-card">' +
        '<div class="hiw-ch-eyebrow" id="hiw-ch-eyebrow">Your chauffeur</div>' +
        '<div class="hiw-ch-who"><img class="hiw-ch-avatar" id="hiw-ch-avatar" src="' + IMG.chauffeur + '" alt="" width="48" height="48" loading="lazy" decoding="async">' +
          '<div class="hiw-ch-info"><div class="hiw-ch-name" id="hiw-ch-name">John Bellamy</div><div class="hiw-ch-car" id="hiw-ch-car">Mercedes S Class · ECS-208</div></div></div>' +
        '<div class="hiw-ch-div" id="hiw-ch-div"></div>' +
        '<div class="hiw-ch-row" id="hiw-ch-r1"><span>Pickup</span><b>DFW International Airport</b></div>' +
        '<div class="hiw-ch-row" id="hiw-ch-r2"><span>Meeting point</span><b>Terminal D, baggage claim</b></div>' +
      '</div>' +
      '<div class="hiw-sign" id="hiw-sign">' +
        '<div class="hiw-sign-logo" id="hiw-sign-logo"><span class="hiw-logo-icon">' + SVG.logoIcon + '</span>' + SVG.wordmark + '</div>' +
        '<div class="hiw-sign-name" id="hiw-sign-name">A. Morgan</div>' +
        '<div class="hiw-sign-sub" id="hiw-sign-sub">Terminal D · Baggage claim</div>' +
      '</div>' +
    '</div></div>',

    /* Step 3 · Travel fully supported */
    '<div class="hiw-art hiw-art--track" aria-hidden="true">' +
      '<img class="hiw-s3-map" id="hiw-s3-map" src="' + IMG.map + '" alt="" width="416" height="440" loading="lazy" decoding="async">' +
      '<div class="hiw-s3-glow" id="hiw-s3-glow-pin">' + SVG.glow + '</div>' +
      '<div class="hiw-s3-glow" id="hiw-s3-glow-car">' + SVG.glow + '</div>' +
      '<svg class="hiw-s3-route" viewBox="0 0 89.4667 144.467" fill="none"><path id="hiw-s3-route-path" d="M22 1.46667H1.46667V66.7333C8.06667 66.9778 22.5867 68.4933 27.8667 72.6C33.1467 76.7067 36.9111 80.1778 38.1333 81.4H88V144.467" stroke-width="2.93333" stroke="#000"/></svg>' +
      '<div id="hiw-s3-pin">' + SVG.pin + '</div>' +
      '<div id="hiw-s3-dest"><div class="hiw-s3-dest-card">' + SVG.dest + '<div class="hiw-s3-dest-txt"><span>Destination</span><b>ABC Cinema</b></div></div>' +
        '<div class="hiw-s3-pointer">' + SVG.pointer + '</div></div>' +
      '<div id="hiw-s3-car">' + SVG.car + '</div>' +
      '<div id="hiw-s3-eta"><b>90</b><span>min</span></div>' +
      '<div class="hiw-s3-fade"></div>' +
      '<div class="hiw-s3-status"><div id="hiw-s3-status-1">Arriving in 90 min</div><div id="hiw-s3-status-2">Live updates for travelers and bookers</div></div>' +
    '</div>'
  ];

  var fits = root.querySelectorAll('.hiw-fit');
  fits.forEach(function (fit, i) {
    if (!ART[i] || fit.querySelector('.hiw-art')) return;
    var host = fit.querySelector('.w-embed') || fit;
    host.innerHTML = ART[i];
  });
  if (!document.getElementById('hiw-widget')) return;

  var $ = function (id) { return document.getElementById('hiw-' + id); };


  /* ==========================================================================
     2. Fit: scale each 416-wide artwork to its column width
     ========================================================================== */
  var fit = function (el) { el.style.setProperty('--hiw-s', String(el.clientWidth / 416)); };
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(function (es) { es.forEach(function (e) { fit(e.target); }); });
    fits.forEach(function (f) { ro.observe(f); });
  } else {
    fits.forEach(fit);
    window.addEventListener('resize', function () { fits.forEach(fit); });
  }


  /* ==========================================================================
     3. Motion
     ========================================================================== */

  /* Step 1: the selection ring follows the chosen vehicle (also clickable) */
  var rows = [$('v-standard'), $('v-premium'), $('v-suv')], ring = $('ring');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function ringTo(row, animate) {
    rows.forEach(function (r) { r.setAttribute('aria-checked', String(r === row)); });
    var props = { y: row.offsetTop, height: row.offsetHeight };
    if (window.gsap && animate && !reduce) window.gsap.to(ring, Object.assign({ duration: 0.45, ease: 'power3.inOut' }, props));
    else if (window.gsap) window.gsap.set(ring, props);
    else { ring.style.transform = 'translateY(' + row.offsetTop + 'px)'; ring.style.height = row.offsetHeight + 'px'; }
  }
  var current = function () { return rows.filter(function (r) { return r.getAttribute('aria-checked') === 'true'; })[0] || rows[0]; };
  ringTo(rows[0], false);
  rows.forEach(function (r) { r.addEventListener('click', function () { ringTo(r, true); }); });
  window.addEventListener('resize', function () { ringTo(current(), false); });

  if (reduce) return;

  function addScript(src, onload) {
    var s = document.createElement('script');
    s.src = src;
    s.onload = onload;
    document.head.appendChild(s);
  }

  // Load GSAP + ScrollTrigger once the section is within 800px of the screen
  function whenNear(el, fn) {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    var io = new IntersectionObserver(function (en) {
      if (en.some(function (e) { return e.isIntersecting; })) { io.disconnect(); fn(); }
    }, { rootMargin: '800px 0px' });
    io.observe(el);
  }

  whenNear(root, function () {
    if (window.gsap && window.ScrollTrigger) { play(); return; }
    addScript(GSAP, function () { addScript(SCROLL_TRIGGER, play); });
  });

  function play() {
    var gsap = window.gsap;
    gsap.registerPlugin(window.ScrollTrigger);
    ringTo(current(), false);

    function typeIn(tl, el, at, dur) {
      var full = el.getAttribute('data-text'), p = { n: 0 };
      tl.fromTo(p, { n: 0 }, { n: full.length, duration: dur, ease: 'none',
        onUpdate: function () { el.textContent = full.slice(0, Math.round(p.n)); } }, at);
    }

    function step1() {
      var tl = gsap.timeline({ paused: true });
      tl.call(function () { ringTo(rows[0], false); }, null, 0)
        .fromTo('#hiw-widget', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' }, 0)
        .fromTo('#hiw-mk-pick', { scale: 0 }, { scale: 1, duration: 0.35, ease: 'back.out(3)' }, 0.35)
        .fromTo('#hiw-mk-drop', { scale: 0 }, { scale: 1, duration: 0.35, ease: 'back.out(3)' }, 1.0);
      typeIn(tl, $('t-pick'), 0.4, 0.55);
      typeIn(tl, $('t-drop'), 1.05, 0.6);
      tl.fromTo('#hiw-meta', { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' }, 1.75)
        .fromTo('#hiw-divider', { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'power3.inOut' }, 2.05)
        .fromTo('#hiw-options .hiw-row', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.08 }, 2.25)
        .fromTo('#hiw-options .hiw-thumb img', { x: -18, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, ease: 'power3.out', stagger: 0.08 }, 2.55)
        .fromTo(ring, { opacity: 0, scale: 0.97 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'power2.out' }, 3.1)
        .call(function () { ringTo(rows[1], true); }, null, 3.7)
        .fromTo('#hiw-cta', { scale: 1 }, { scale: 0.97, duration: 0.12, ease: 'power2.inOut', yoyo: true, repeat: 1 }, 4.4)
        .fromTo('#hiw-lbl-idle', { opacity: 1, y: 0 }, { opacity: 0, y: -8, duration: 0.2 }, 4.55)
        .fromTo('#hiw-lbl-load', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out' }, 4.6)
        .fromTo('#hiw-lbl-load .hiw-dots i', { opacity: 0.25 }, { opacity: 1, duration: 0.3, stagger: 0.15, repeat: 1, yoyo: true }, 4.75)
        .to('#hiw-lbl-load', { opacity: 0, y: -8, duration: 0.2 }, 5.6)
        .fromTo('#hiw-lbl-done', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, 5.65)
        .to('#hiw-lbl-done', { opacity: 0, duration: 0.25 }, 7.0)
        .fromTo('#hiw-lbl-idle', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.3, immediateRender: false }, 7.1);
      return tl;
    }

    function step2() {
      var tl = gsap.timeline({ paused: true });
      tl.fromTo('#hiw-ch-card', { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' }, 0)
        .fromTo('#hiw-ch-eyebrow', { opacity: 0, letterSpacing: '6px' }, { opacity: 1, letterSpacing: '1.32px', duration: 0.6, ease: 'power2.out' }, 0.35)
        .fromTo('#hiw-ch-avatar', { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2)' }, 0.55)
        .fromTo(['#hiw-ch-name', '#hiw-ch-car'], { x: -10, opacity: 0 }, { x: 0, opacity: function (i) { return i === 0 ? 1 : 0.7; }, duration: 0.45, ease: 'power3.out', stagger: 0.08 }, 0.7)
        .fromTo('#hiw-ch-div', { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'power3.inOut' }, 1.1)
        .fromTo(['#hiw-ch-r1', '#hiw-ch-r2'], { y: 6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out', stagger: 0.15 }, 1.35)
        .fromTo('#hiw-sign', { y: 70, rotation: -8, opacity: 0 }, { y: 0, rotation: 2, opacity: 1, duration: 0.9, ease: 'back.out(1.4)' }, 2.0)
        .fromTo('#hiw-sign-logo', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 2.3)
        .fromTo('#hiw-sign-name', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.6, ease: 'power2.inOut' }, 2.45)
        .fromTo('#hiw-sign-sub', { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }, 2.9)
        .to('#hiw-sign', { rotation: 0.6, duration: 0.8, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 3.4);
      return tl;
    }

    function step3() {
      var route = $('s3-route-path'), len = route.getTotalLength();
      route.style.strokeDasharray = len + ' ' + len;
      var tl = gsap.timeline({ paused: true });
      tl.fromTo('#hiw-s3-map', { scale: 1.06, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.9, ease: 'power2.out' }, 0)
        .fromTo('#hiw-s3-car', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' }, 0.45)
        .fromTo('#hiw-s3-glow-car', { scale: 0.4, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: 0.7, ease: 'power2.out' }, 0.6)
        .fromTo(route, { strokeDashoffset: -len }, { strokeDashoffset: 0, duration: 1.0, ease: 'power2.inOut' }, 0.95)
        .fromTo('#hiw-s3-pin', { y: -24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'back.out(2.2)' }, 1.85)
        .fromTo('#hiw-s3-glow-pin', { scale: 0.4, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: 0.7, ease: 'power2.out' }, 1.95)
        .fromTo('#hiw-s3-dest', { y: 10, scale: 0.9, opacity: 0, transformOrigin: '38% 60%' }, { y: 0, scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(1.6)' }, 2.25)
        .fromTo('#hiw-s3-eta', { scale: 0.6, opacity: 0, transformOrigin: '0% 50%' }, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2)' }, 2.7)
        .fromTo(['#hiw-s3-status-1', '#hiw-s3-status-2'], { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out', stagger: 0.1 }, 3.05)
        .to('#hiw-s3-glow-car', { scale: 1.18, duration: 0.8, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 3.7);
      return tl;
    }

    var tls = [step1(), step2(), step3()];
    var cards = root.querySelectorAll('.hiw-step');
    gsap.matchMedia().add({ wide: '(min-width: 992px)', narrow: '(max-width: 991px)' }, function (ctx) {
      var triggers = [];
      if (ctx.conditions.wide) {
        triggers.push(window.ScrollTrigger.create({ trigger: root, start: 'top 75%', once: true,
          onEnter: function () { tls.forEach(function (tl, i) { gsap.delayedCall(i * CASCADE, function () { tl.play(); }); }); } }));
      } else {
        tls.forEach(function (tl, i) {
          triggers.push(window.ScrollTrigger.create({ trigger: cards[i], start: 'top 80%', once: true, onEnter: function () { tl.play(); } }));
        });
      }
      return function () { triggers.forEach(function (t) { t.kill(); }); };
    });
  }
})();
