/* =====================================================================
   NEOXS — core.js
   Sistem animasi bersama: smooth scroll, loader, page transition, cursor,
   menu, split-text, efek teks kinetik, marquee berbasis kecepatan scroll.
   Bergantung pada: GSAP + ScrollTrigger + Lenis (js/vendor/).
   ===================================================================== */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var body = document.body;
  var clamp = gsap.utils.clamp;
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var store = {
    get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) { } }
  };

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  if (RM) root.classList.add('rm');

  var NX = window.NX = {
    $: $, $$: $$, RM: RM, FINE: FINE, PAGE: '', clamp: clamp, lerp: lerp,
    lenis: null, isReady: false, _q: [], pages: {}, vel: 0,
    mouse: { x: innerWidth / 2, y: innerHeight / 2, has: false }
  };
  NX.cleanups = [];
  NX.onCleanup = function (fn) { NX.cleanups.push(fn); };
  NX.tick = function (fn) { gsap.ticker.add(fn); NX.onCleanup(function () { gsap.ticker.remove(fn); }); };
  NX.listen = function (t, e, fn, o) { t.addEventListener(e, fn, o); NX.onCleanup(function () { t.removeEventListener(e, fn, o); }); };
  NX.resetReady = function () { NX.isReady = false; NX._q.length = 0; };
  NX.whenReady = function (fn) { NX.isReady ? fn() : NX._q.push(fn); };
  NX.ready = function () { if (NX.isReady) return; NX.isReady = true; NX._q.splice(0).forEach(function (f) { f(); }); };

  /* ------------------------------------------------------------------
     Split text  (chars / words) — menjaga <br> dan elemen inline
     ------------------------------------------------------------------ */
  NX.split = function (el, mode, nomask) {
    if (el._nx) return el._nx;
    mode = mode || 'chars';
    var res = { chars: [], words: [], el: el };
    var label = el.textContent.replace(/\s+/g, ' ').trim();
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
            var wi = document.createElement('span'); wi.className = 'wi';
            if (mode === 'chars') {
              Array.from(p).forEach(function (c) {
                var s = document.createElement('span'); s.className = 'ch'; s.textContent = c; wi.appendChild(s); res.chars.push(s);
              });
            } else wi.textContent = p;
            w.appendChild(wi); frag.appendChild(w); res.words.push(wi);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    })(el);
    el.setAttribute('aria-label', label);
    if (nomask) el.classList.add('nomask');
    return (el._nx = res);
  };
  var targets = function (s) { return s.chars.length ? s.chars : s.words; };

  /* ------------------------------------------------------------------
     Scramble text (efek "decode")
     ------------------------------------------------------------------ */
  var GLYPHS = '!<>-_\\/[]{}=+*^?#01';
  var rg = function () { return GLYPHS[(Math.random() * GLYPHS.length) | 0]; };
  NX.scramble = function (el, o) {
    o = o || {};
    var final = o.text != null ? o.text : (el._nxt || (el._nxt = el.textContent));
    el._nxt = el._nxt || final;
    if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', final);
    if (el._nxs) el._nxs.kill();
    var st = { p: 0 }, len = final.length;
    el._nxs = gsap.to(st, {
      p: 1, duration: o.dur || .8, ease: 'none',
      onUpdate: function () {
        var n = Math.floor(st.p * len), s = final.slice(0, n);
        for (var i = n; i < len; i++) s += final[i] === ' ' ? ' ' : rg();
        el.textContent = s;
      },
      onComplete: function () { el.textContent = final; }
    });
    return el._nxs;
  };
  NX.scrambleChars = function (chars, o) {
    o = o || {};
    var tl = gsap.timeline({ paused: true }), dur = o.dur || 1, gap = o.stagger || .05;
    gsap.set(chars, { opacity: 0 });
    chars.forEach(function (c, i) {
      var f = c._f || (c._f = c.textContent), st = { p: 0 };
      if (f === ' ') { tl.set(c, { opacity: 1 }, i * gap); return; }
      tl.set(c, { opacity: 1 }, i * gap).to(st, {
        p: 1, duration: dur, ease: 'none',
        onUpdate: function () { c.textContent = st.p < 1 ? rg() : f; },
        onComplete: function () { c.textContent = f; }
      }, i * gap);
    });
    return tl;
  };

  /* ------------------------------------------------------------------
     Proximity: berat & lebar huruf (font variable) mengikuti kursor
     ------------------------------------------------------------------ */
  NX.proximity = function (chars, o) {
    o = o || {};
    var radius = o.radius || 220, wMin = o.wMin || 300, wMax = o.wMax || 900, sMin = o.sMin || 75, sMax = o.sMax || 118;
    var idle = o.idle !== false, t = 0, visible = true;
    var st = chars.map(function (c) { return { c: c, w: wMin, s: sMin }; });
    if (o.container && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }, { rootMargin: '100px' }); io.observe(o.container); NX.onCleanup(function () { io.disconnect(); });
    }
    var tick = function (time, dt) {
      if (!visible || (o.active && !o.active())) return;
      t += dt / 1000;
      var m = NX.mouse;
      var rects = st.map(function (x) { return x.c.getBoundingClientRect(); });
      st.forEach(function (x, i) {
        var r = rects[i], k = 0;
        if (m.has) {
          var d = Math.hypot(m.x - (r.left + r.width / 2), (m.y - (r.top + r.height / 2)) * .85);
          k = Math.max(0, 1 - d / radius); k = k * k * (3 - 2 * k);
        }
        var ik = idle ? (.5 + .5 * Math.sin(t * 1.6 + i * .8)) * .4 : 0;
        var tg = Math.max(k, ik);
        x.w += (wMin + (wMax - wMin) * tg - x.w) * .14;
        x.s += (sMin + (sMax - sMin) * tg - x.s) * .14;
      });
      st.forEach(function (x) { x.c.style.fontWeight = Math.round(x.w); x.c.style.fontStretch = x.s.toFixed(1) + '%'; });
    };
    NX.tick(tick);
    return { destroy: function () { gsap.ticker.remove(tick); } };
  };

  /* count-up */
  NX.count = function (el) {
    var end = parseFloat(el.dataset.count), dot = el.dataset.dot;
    var fmt = function (v) { v = Math.round(v); return dot ? String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : String(v); };
    el.textContent = fmt(0);
    var o = { v: 0 };
    return gsap.to(o, { v: end, duration: 1.8, ease: 'expo.out', paused: true, onUpdate: function () { el.textContent = fmt(o.v); } });
  };

  /* reveal helper: timeline dijalankan saat elemen masuk viewport (dan intro selesai) */
  NX.reveal = function (el, tl, start) {
    tl.pause();
    ScrollTrigger.create({ trigger: el, start: start || el.dataset.start || 'top 90%', once: true, onEnter: function () { NX.whenReady(function () { tl.play(); }); } });
    return tl;
  };
  var mk = function () { return gsap.timeline({ paused: true }); };

  /* ------------------------------------------------------------------
     Efek teks: dipanggil via data-fx="..."
     ------------------------------------------------------------------ */
  var FX = {
    'fade': function (el) { gsap.set(el, { opacity: 0, y: 24 }); return mk().to(el, { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }); },
    'chars-rise': function (el, s) { var t = targets(s); gsap.set(t, { yPercent: 125, rotate: 7 }); return mk().to(t, { yPercent: 0, rotate: 0, duration: 1.2, ease: 'expo.out', stagger: .035 }); },
    'chars-flip': function (el, s) { var t = targets(s); gsap.set(t, { rotationX: -100, yPercent: 40, opacity: 0, transformOrigin: '50% 100%', transformPerspective: 700 }); return mk().to(t, { rotationX: 0, yPercent: 0, opacity: 1, duration: 1.1, ease: 'back.out(1.5)', stagger: .045 }); },
    'chars-blur': function (el, s) { var t = targets(s); gsap.set(t, { opacity: 0, filter: 'blur(14px)', yPercent: 30, scale: 1.4 }); return mk().to(t, { opacity: 1, filter: 'blur(0px)', yPercent: 0, scale: 1, duration: 1.3, ease: 'power3.out', stagger: { each: .04, from: 'random' } }); },
    'chars-blurwave': function (el, s) { var t = targets(s); gsap.set(t, { opacity: 0, filter: 'blur(18px)', yPercent: 45, scale: 1.3 }); return mk().to(t, { opacity: 1, filter: 'blur(0px)', yPercent: 0, scale: 1, duration: 1.5, ease: 'power3.out', stagger: { each: .06, from: 'center' } }); },
    'chars-scale': function (el, s) { var t = targets(s); gsap.set(t, { scale: 0, yPercent: 80, opacity: 0 }); return mk().to(t, { scale: 1, yPercent: 0, opacity: 1, duration: 1.4, ease: 'elastic.out(1,.6)', stagger: .06 }); },
    'chars-weight': function (el, s) {
      var t = targets(s); gsap.set(t, { fontWeight: 100, fontStretch: '62%', yPercent: 60, opacity: 0 });
      return mk().to(t, { opacity: 1, yPercent: 0, duration: .8, ease: 'power3.out', stagger: .05 }, 0)
        .to(t, { fontWeight: 900, fontStretch: '100%', duration: 1.4, ease: 'expo.inOut', stagger: .05 }, .1);
    },
    'scramble': function (el, s) { return NX.scrambleChars(s.chars, { dur: 1.1, stagger: .05 }); },
    'lines': function (el, s) {
      var w = s.words, tops = [], idx = [];
      w.forEach(function (x) { var t = Math.round(x.parentNode.offsetTop); var i = tops.indexOf(t); if (i < 0) { tops.push(t); i = tops.length - 1; } idx.push(i); });
      gsap.set(w, { yPercent: 115 });
      var tl = mk();
      w.forEach(function (x, i) { tl.to(x, { yPercent: 0, duration: 1.1, ease: 'expo.out' }, idx[i] * .09 + i * .008); });
      return tl;
    },
    'val': function (el) { gsap.set(el, { opacity: 0, x: -50 }); return mk().to(el, { opacity: 1, x: 0, duration: 1, ease: 'expo.out' }); },
    'term': function (el) { var odd = Array.prototype.indexOf.call(el.parentNode.children, el) % 2 === 0; gsap.set(el, { opacity: 0, x: odd ? -90 : 90, rotate: odd ? -2 : 2 }); return mk().to(el, { opacity: 1, x: 0, rotate: 0, duration: 1.2, ease: 'expo.out' }); },
    'feat': function (el) { gsap.set(el, { opacity: 0, x: -60 }); return mk().to(el, { opacity: 1, x: 0, duration: 1, ease: 'expo.out' }); }
  };
  var SPLIT_FOR = function (fx) { return /^chars|^scramble/.test(fx) ? 'chars' : (fx === 'lines' || fx === 'words-scrub') ? 'words' : null; };

  function initRoll(scope) {
    $$('[data-roll]', scope).forEach(function (el) {
      if (el._roll) return; el._roll = 1;
      var t = el.textContent; el.setAttribute('aria-label', t); el.textContent = '';
      Array.from(t).forEach(function (c, i) {
        var r = document.createElement('span'); r.className = 'r'; r.setAttribute('aria-hidden', 'true');
        var a = document.createElement('span'); a.style.setProperty('--i', i); a.textContent = c === ' ' ? '\u00a0' : c;
        r.appendChild(a); r.appendChild(a.cloneNode(true)); el.appendChild(r);
      });
    });
  }

  function initText(scope) {
    $$('[data-split]', scope).forEach(function (el) { NX.split(el, el.dataset.split, el.hasAttribute('data-nomask')); });
    $$('[data-flip]', scope).forEach(function (el) { NX.split(el, 'chars', true); });
    $$('[data-fx]', scope).forEach(function (el) {
      var fx = el.dataset.fx, sp = SPLIT_FOR(fx);
      if (sp) NX.split(el, sp, fx === 'words-scrub');
      if (RM) return;
      if (fx === 'words-scrub') {
        var w = el._nx.words;
        gsap.set(w, { opacity: .14 });
        gsap.to(w, { opacity: 1, ease: 'none', stagger: .1, scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 55%', scrub: .6 } });
        return;
      }
      if (FX[fx]) NX.reveal(el, FX[fx](el, el._nx));
    });
    $$('[data-count]', scope).forEach(function (el) { if (RM) return; NX.reveal(el, NX.count(el), 'top 92%'); });
    initRoll(scope);
    // scramble on hover
    $$('[data-scramble]', scope).forEach(function (el) {
      var host = el.closest('a,article') || el;
      host.addEventListener('mouseenter', function () { if (!RM) NX.scramble(el, { dur: .7 }); });
    });
    // flip on hover
    $$('[data-flip]', scope).forEach(function (el) {
      var host = el.closest('a,article') || el, ch = el._nx.chars, busy = false;
      host.addEventListener('mouseenter', function () {
        if (RM || busy) return; busy = true;
        gsap.fromTo(ch, { rotationX: 0 }, { rotationX: 360, transformPerspective: 600, duration: .9, ease: 'back.out(1.7)', stagger: .03, onComplete: function () { busy = false; } });
      });
    });
  }

  /* ------------------------------------------------------------------
     Smooth scroll (Lenis) + velocity
     ------------------------------------------------------------------ */
  function initScroll() {
    if (NX._scrollInit) return; NX._scrollInit = true;
    var lastY = window.scrollY, sv = 0;
    if (!RM && window.Lenis) {
      NX.lenis = new Lenis({ lerp: .085, wheelMultiplier: 1, smoothWheel: true });
      NX.lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { NX.lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    }
    gsap.ticker.add(function () {
      var y = window.scrollY; sv = lerp(sv, y - lastY, .2); lastY = y; NX.vel = sv;
    });
    document.addEventListener('click', function (e) {
      var tp = e.target.closest('a[data-top]');
      if (tp) { e.preventDefault(); NX.lenis ? NX.lenis.scrollTo(0, { duration: 1.6 }) : window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      var a = e.target.closest('a[href^="#"]'); if (!a) return;
      var id = a.getAttribute('href'); if (id.length < 2) return;
      var t = $(id); if (!t) return; e.preventDefault();
      NX.lenis ? NX.lenis.scrollTo(t, { duration: 1.4 }) : t.scrollIntoView({ behavior: 'smooth' });
    });
  }

  /* ------------------------------------------------------------------
     Marquee: kecepatan & arah mengikuti scroll, miring (skew) saat ngebut
     ------------------------------------------------------------------ */
  function initMarquees(scope) {
    if (RM) return;
    $$('.marquee', scope).forEach(function (m) {
      var inner = $('.mq__in', m), groups = $$('.mq__g', m), g0 = groups[0];
      var speed = parseFloat(m.dataset.speed) || 60, w = 0, x = 0, vis = true, dir = 1;
      var skew = gsap.quickTo(m, 'skewX', { duration: .5, ease: 'power3' });
      var fill = function () {
        var guard = 0;
        while (g0.getBoundingClientRect().width < innerWidth * 1.05 && guard++ < 8) {
          groups.forEach(function (g) { Array.prototype.slice.call(g.children).forEach(function (c) { g.appendChild(c.cloneNode(true)); }); });
        }
        w = g0.getBoundingClientRect().width;
      };
      fill(); NX.listen(window, 'resize', function () { w = g0.getBoundingClientRect().width; });
      if ('IntersectionObserver' in window) { var mio = new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }); mio.observe(m); NX.onCleanup(function () { mio.disconnect(); }); }
      var sk = !m.classList.contains('mq--thin');
      NX.tick(function (t, dt) {
        if (!vis || !w) return;
        var v = NX.vel, boost = 1 + Math.min(Math.abs(v) * .16, 7);
        if (Math.abs(v) > .6) dir = v > 0 ? 1 : -1;
        var s = Math.abs(speed) * (speed < 0 ? -1 : 1) * dir * boost * (dt / 1000);
        x -= s; x = ((x % w) - w) % w;
        inner.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
        if (sk) skew(clamp(-12, 12, -v * .35));
      });
    });
  }

  /* ------------------------------------------------------------------
     Magnetic, tilt, parallax
     ------------------------------------------------------------------ */
  function initInteractions(scope) {
    if (RM) return;
    if (FINE) {
      $$('.mag', scope).forEach(function (el) {
        var xt = gsap.quickTo(el, 'x', { duration: .6, ease: 'elastic.out(1,.5)' }), yt = gsap.quickTo(el, 'y', { duration: .6, ease: 'elastic.out(1,.5)' });
        el.addEventListener('mousemove', function (e) {
          var r = el.getBoundingClientRect();
          xt((e.clientX - (r.left + r.width / 2)) * .32); yt((e.clientY - (r.top + r.height / 2)) * .42);
        });
        el.addEventListener('mouseleave', function () { xt(0); yt(0); });
      });
      $$('[data-tilt]', scope).forEach(function (el) {
        var rx = gsap.quickTo(el, 'rotationX', { duration: .6, ease: 'power3' }), ry = gsap.quickTo(el, 'rotationY', { duration: .6, ease: 'power3' });
        gsap.set(el, { transformPerspective: 1100 });
        el.addEventListener('mousemove', function (e) {
          var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
          ry(px * 14); rx(-py * 12);
        });
        el.addEventListener('mouseleave', function () { rx(0); ry(0); });
      });
    }
    $$('[data-parallax]', scope).forEach(function (el) {
      var k = parseFloat(el.dataset.parallax) || .15;
      gsap.fromTo(el, { yPercent: -k * 50 }, { yPercent: k * 50, ease: 'none', scrollTrigger: { trigger: el.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    $$('img[data-inner-parallax]', scope).forEach(function (img) {
      gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: img.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    // footer giant word
    var fw = $$('.foot__word span', scope);
    if (fw.length) {
      gsap.set(fw, { yPercent: 100 });
      NX.reveal($('.foot__word', scope), mk().to(fw, { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: .08 }), 'top 95%');
    }
  }

  /* ------------------------------------------------------------------
     Cursor tipografis
     ------------------------------------------------------------------ */
  function initCursor() {
    if (!FINE) return;
    root.classList.add('has-cur');
    var c = document.createElement('div'); c.className = 'cur is-hide'; c.setAttribute('aria-hidden', 'true');
    c.innerHTML = '<div class="cur__a"><div class="cur__dot"></div></div><div class="cur__b"><div class="cur__ring"><svg viewBox="0 0 100 100"><defs><path id="cp" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0"/></defs><text><textPath href="#cp" textLength="236" lengthAdjust="spacing">NEOXS CREATIVE • NEOXS CREATIVE • </textPath></text></svg><span class="cur__lab"></span></div></div>';
    body.appendChild(c);
    var a = $('.cur__a', c), b = $('.cur__b', c), lab = $('.cur__lab', c);
    var rx = innerWidth / 2, ry = innerHeight / 2, MAP = { view: 'LIHAT', open: 'BUKA', drag: 'GESER' };
    addEventListener('mousemove', function (e) { NX.mouse.x = e.clientX; NX.mouse.y = e.clientY; NX.mouse.has = true; c.classList.remove('is-hide'); }, { passive: true });
    document.documentElement.addEventListener('mouseleave', function () { c.classList.add('is-hide'); });
    gsap.ticker.add(function () {
      var m = NX.mouse; rx = lerp(rx, m.x, .17); ry = lerp(ry, m.y, .17);
      a.style.transform = 'translate3d(' + m.x + 'px,' + m.y + 'px,0)';
      b.style.transform = 'translate3d(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px,0)';
    });
    document.addEventListener('mouseover', function (e) {
      var t = e.target.closest('[data-cursor],a,button,[role=button],.fq__q,label,input,textarea,select');
      c.classList.remove('is-link', 'is-label', 'is-text');
      if (!t) return;
      if (t.matches('input,textarea')) { c.classList.add('is-text'); return; }
      var k = t.dataset.cursor;
      if (k && MAP[k]) { lab.textContent = MAP[k]; c.classList.add('is-label'); } else c.classList.add('is-link');
    });
    addEventListener('mousedown', function () { c.classList.add('is-down'); });
    addEventListener('mouseup', function () { c.classList.remove('is-down'); });
  }

  /* ------------------------------------------------------------------
     Menu fullscreen
     ------------------------------------------------------------------ */
  function initMenu() {
    var menu = $('#menu'), btn = $('.bar__menu'), bg = $('.menu__bg'), links = $$('.menu__link'), side = $('.menu__side');
    var label = $('.bar__menu-t'), open = false, tl = null;
    function set(o) {
      open = o; btn.setAttribute('aria-expanded', o); menu.setAttribute('aria-hidden', !o); label.textContent = o ? 'CLOSE' : 'MENU';
      if (tl) tl.kill();
      if (o) {
        menu.classList.add('is-open'); NX.lenis && NX.lenis.stop(); body.style.overflow = 'hidden';
        tl = gsap.timeline();
        tl.fromTo(bg, { clipPath: 'circle(0px at calc(100% - 60px) 38px)' }, { clipPath: 'circle(160vmax at calc(100% - 60px) 38px)', duration: 1.1, ease: 'expo.inOut' })
          .fromTo(links, { yPercent: 70, opacity: 0, rotate: 4 }, { yPercent: 0, opacity: 1, rotate: 0, duration: 1, ease: 'expo.out', stagger: .08 }, .3)
          .fromTo(side, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .8 }, .6);
        setTimeout(function () { links[0] && links[0].focus({ preventScroll: true }); }, 500);
      } else {
        tl = gsap.timeline({ onComplete: function () { menu.classList.remove('is-open'); NX.lenis && NX.lenis.start(); body.style.overflow = ''; } });
        tl.to(links, { yPercent: -40, opacity: 0, duration: .4, ease: 'power3.in', stagger: .03 })
          .to(side, { opacity: 0, duration: .3 }, 0)
          .to(bg, { clipPath: 'circle(0px at calc(100% - 60px) 38px)', duration: .8, ease: 'expo.inOut' }, .15);
      }
    }
    NX.closeMenu = function () { if (open) set(false); };
    btn.addEventListener('click', function () { set(!open); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) { set(false); btn.focus(); } });
  }

  /* ------------------------------------------------------------------
     Progress, ticker teks, tahun
     ------------------------------------------------------------------ */
  function initMisc() {
    var pn = $('.progress__n'), pb = $('.progress__bar b');
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (s) { pn.textContent = String(Math.round(s.progress * 100)).padStart(3, '0'); pb.style.transform = 'scaleX(' + s.progress + ')'; } });
    var tk = $('#ticker');
    var P = ['HALO SEMUA!!', 'SELAMAT DATANG DI WEB KAMI', 'KAMI SIAP MELAYANI.', 'AYO BUAT BRAND-MU MENJADI KEREN!!', 'ELEVATE YOUR BRAND', 'WHERE DESIGN MEETS CODE', 'CREATIVITY IN MOTION', 'CRAFTING DIGITAL IDENTITY', 'INSPIRE. DESIGN. IMPACT.', 'MODERN • CLEAN • BOLD', 'BRINGING IDEAS TO LIFE', 'NEXT-LEVEL VISUALS', 'YOUR VISION, OUR CREATION'];
    var i = 0;
    (function next() {
      if (RM) tk.textContent = P[i]; else NX.scramble(tk, { text: P[i], dur: .9 });
      i = (i + 1) % P.length; setTimeout(next, 3400);
    })();
  }

  /* ------------------------------------------------------------------
     Loader (kunjungan pertama) & transisi halaman
     ------------------------------------------------------------------ */
  var LABELS = { index: 'HOME', about: 'ABOUT US', category: 'CATEGORY', services: 'SERVICES', contact: 'CONTACT', 'portfolio-web': 'WEB DEV', 'portfolio-design': 'DESIGN', 'portfolio-art': 'DIGITAL ART', 'detail-web1': 'WEB DETAIL', 'detail-design': 'DESIGN DETAIL', 'detail-art': 'ART DETAIL' };
  var labelFor = function (u) { var f = (u.pathname.split('/').pop() || 'index').replace('.html', '') || 'index'; return LABELS[f] || f.toUpperCase(); };
  var pt, strips, ptl;
  var setLabel = function (txt) {
    ptl.innerHTML = '';
    Array.from(txt).forEach(function (c) { var s = document.createElement('span'); s.className = 'c'; s.textContent = c === ' ' ? ' ' : c; ptl.appendChild(s); });
  };

  function runLoader() {
    store.set('nx-seen', '1');
    var L = document.createElement('div'); L.className = 'loader'; L.setAttribute('aria-hidden', 'true');
    L.innerHTML = '<div class="loader__a"></div><div class="loader__b"></div><div class="loader__w">' + 'NEOXS'.split('').map(function (c) { return '<span>' + c + '</span>'; }).join('') + '</div><div class="loader__n">000</div><div class="loader__t mono">WHERE DESIGN MEETS CODE</div><div class="loader__bar"></div>';
    body.appendChild(L); root.classList.remove('ld-cover'); body.classList.add('is-loading');
    var letters = $$('.loader__w span', L), n = $('.loader__n', L), cnt = { v: 0 };
    gsap.set(letters, { fontWeight: 100, fontStretch: '62%' });
    var tl = gsap.timeline({ onComplete: function () { L.remove(); body.classList.remove('is-loading'); NX.ready(); } });
    tl.to(cnt, { v: 100, duration: 1, ease: 'power2.inOut', onUpdate: function () { n.textContent = String(Math.round(cnt.v)).padStart(3, '0'); } }, 0)
      .to($('.loader__bar', L), { scaleX: 1, duration: 2, ease: 'power2.inOut' }, 0)
      .to(letters, { fontWeight: 900, fontStretch: '125%', duration: 1.3, ease: 'expo.inOut', stagger: .08 }, .15)
      .to([n, $('.loader__t', L), $('.loader__bar', L)], { opacity: 0, duration: .35, ease: 'power2.out' }, 2.25)
      .to(letters, { y: '-100vh', duration: .95, ease: 'expo.inOut', stagger: .035 }, 2.35)
      .to($('.loader__a', L), { yPercent: -101, duration: 1.15, ease: 'expo.inOut' }, 2.45)
      .to($('.loader__b', L), { yPercent: 101, duration: 1.15, ease: 'expo.inOut' }, 2.45)
      .call(NX.ready, null, 3.15);
  }

  function pageIn() {
    var lab = store.get('nx-label') || labelFor(location);
    setLabel(lab);
    gsap.set(strips, { scaleY: 1, transformOrigin: '50% 0%' });
    gsap.set($$('.c', ptl), { yPercent: 0 });
    pt.classList.add('is-on');
        gsap.timeline({ onComplete: function () { pt.classList.remove('is-on'); root.classList.remove('pt-cover'); gsap.set(strips, { clearProps: 'all' }); gsap.set($('.pt__label'), { clearProps: 'clipPath' }); } })
            .to($$('.c', ptl), { yPercent: -130, duration: .6, ease: 'expo.in', stagger: .02 }, .05)
      .to($('.pt__label'), { clipPath: 'inset(0% 0% 100% 0%)', duration: .85, ease: 'expo.inOut' }, .3)
      .to(strips, { scaleY: 0, duration: .85, ease: 'expo.inOut', stagger: .06 }, .3)
      .call(NX.ready, null, .6);
  }

  function initTransitions() {
    var leaving = false;
    // capture: mencegah <Link> langsung pindah; kita jalankan wipe dulu, lalu navigate()
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.hasAttribute('download') || a.hasAttribute('data-top')) return;
      var href = a.getAttribute('href');
      if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/i.test(href)) return;
      var u; try { u = new URL(a.href, location.href); } catch (er) { return; }
      if (u.protocol !== location.protocol || u.host !== location.host) return;
      if (/\.[a-z0-9]{2,5}$/i.test(u.pathname)) return;
      e.preventDefault(); e.stopPropagation();
      if (u.pathname === location.pathname && u.search === location.search) { NX.closeMenu && NX.closeMenu(); NX.lenis ? NX.lenis.scrollTo(0, { duration: 1.2 }) : window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      if (leaving) return; leaving = true;
      NX.closeMenu && NX.closeMenu();
      var lab = labelFor(u); store.set('nx-label', lab); store.set('nx-seen', '1');
      var done = false;
      var go = function () { if (done) return; done = true; leaving = false; NX.navigate ? NX.navigate(u.pathname + u.search + u.hash) : (location.href = u.href); };
      if (RM) return go();
      setLabel(lab);
      pt.classList.add('is-on');
      gsap.set(strips, { scaleY: 0, transformOrigin: '50% 100%' });
            gsap.set($$('.c', ptl), { yPercent: 130 });
      gsap.set($('.pt__label'), { clipPath: 'inset(100% 0% 0% 0%)' });
      gsap.timeline({ onComplete: go })
        .to($('.pt__label'), { clipPath: 'inset(0% 0% 0% 0%)', duration: .7, ease: 'expo.inOut' }, 0)
        .to(strips, { scaleY: 1, duration: .7, ease: 'expo.inOut', stagger: .06 }, 0)
        .to($$('.c', ptl), { yPercent: 0, duration: .6, ease: 'expo.out', stagger: .025 }, .35)
        .to({}, { duration: .15 });
      setTimeout(go, 3000);
    }, true);
    addEventListener('pageshow', function (e) {
      if (e.persisted) { leaving = false; pt.classList.remove('is-on'); root.classList.remove('pt-cover'); gsap.set(strips, { clearProps: 'all' }); }
    });
  }

  /* ------------------------------------------------------------------
     LIFECYCLE (React): chrome sekali, halaman tiap route
     ------------------------------------------------------------------ */
  var chromeReady = false, booted = false;
  function ensureChrome() {
    if (chromeReady) return; chromeReady = true;
    pt = $('.pt'); strips = $$('.pt__strips i'); ptl = $('.pt__label span');
    initScroll();
    // roll untuk menu / bar (persisten)
    initRoll($('.menu'));
    initCursor(); initMenu(); initMisc(); initTransitions();
    setTimeout(function () { NX.ready(); body.classList.remove('is-loading'); }, 7000); // fail-safe
  }

  NX.mountPage = function (name) {
    NX.PAGE = name; body.dataset.page = name;
    NX.resetReady();
    window.scrollTo(0, 0); NX.lenis && NX.lenis.scrollTo(0, { immediate: true, force: true });
    ensureChrome();
    var ctx = null, cancelled = false;
    var run = function () {
      if (cancelled) return;
      ctx = gsap.context(function () {
        var scope = $('.page');
        initText(scope); initMarquees(scope); initInteractions(scope);
        if (NX.pages._all) NX.pages._all(NX);
        if (NX.pages[name]) NX.pages[name](NX);
      });
      ScrollTrigger.refresh();
      if (RM) { root.classList.remove('ld-cover', 'pt-cover'); NX.ready(); }
      else if (!booted) { booted = true; root.classList.contains('pt-cover') ? pageIn() : runLoader(); }
      else pageIn();
    };
    var fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    Promise.race([fonts, new Promise(function (r) { setTimeout(r, 1800); })]).then(run);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!cancelled) ScrollTrigger.refresh(); });
    return function () {
      cancelled = true;
      if (ctx) ctx.revert();
      NX.cleanups.splice(0).forEach(function (f) { f(); });
      NX._q.length = 0;
    };
  };
export default window.NX;
