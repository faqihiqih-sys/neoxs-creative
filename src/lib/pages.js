/* =====================================================================
   NEOXS — pages.js
   Animasi khusus tiap halaman. Setiap halaman punya gaya scroll,
   layout card, dan efek hover yang berbeda.
   ===================================================================== */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import emailjs from '@emailjs/browser';
import './nx.js';

  var NX = window.NX, $ = NX.$, $$ = NX.$$, RM = NX.RM, FINE = NX.FINE, clamp = NX.clamp;
  var root = document.documentElement;
  var mk = function () { return gsap.timeline({ paused: true }); };
  var vw = function () { return window.innerWidth; };

  /* util: pin + geser horizontal (dipakai di Home & Portofolio Art) */
  function horizontal(section, track, bg, opts) {
    opts = opts || {};
    var mm = gsap.matchMedia(); NX.onCleanup(function () { mm.revert(); });
    mm.add(opts.mobilePin ? '(min-width:0px)' : '(min-width:1001px)', function () {
      if (RM) return;
      var dist = function () { return Math.max(0, track.scrollWidth - vw() + (opts.extra || 0)); };
      var skew = gsap.quickTo(track, 'skewX', { duration: .6, ease: 'power3' });
      gsap.to(track, {
        x: function () { return -dist(); }, ease: 'none',
        scrollTrigger: {
          trigger: section, start: 'top top', end: function () { return '+=' + dist(); }, pin: true, scrub: .9, invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: function (s) { skew(clamp(-8, 8, -s.getVelocity() / 260)); }
        }
      });
      if (bg) gsap.to(bg, { xPercent: -45, ease: 'none', scrollTrigger: { trigger: section, start: 'top top', end: function () { return '+=' + dist(); }, scrub: .9, invalidateOnRefresh: true } });
    });
    if (!opts.mobilePin) {
      mm.add('(max-width:1000px)', function () { root.classList.add('touch-scroll'); return function () { root.classList.remove('touch-scroll'); }; });
    }
  }

  /* ===== efek umum semua halaman ===== */
  NX.pages._all = function () {
    var h = $('.hero-p');
    if (h && !RM) {
      gsap.to($('.hero-p__t', h), { yPercent: -18, ease: 'none', scrollTrigger: { trigger: h, start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to($$('.hero-p__sub,.hero-p__k,.hero-p__scroll', h), { opacity: 0, y: -40, ease: 'none', scrollTrigger: { trigger: h, start: '15% top', end: '70% top', scrub: true } });
    }
  };

  /* =====================================================================
     HOME
     ===================================================================== */
  NX.pages.home = function () {
    
    var hero = $('#hero'), title = $('.hero__title'), L = $$('.hl', title);

    function fit() {
      L.forEach(function (l) { l.style.fontWeight = 900; l.style.fontStretch = '125%'; });
      title.style.fontSize = '100px';
      var w = L.reduce(function (a, l) { return a + l.getBoundingClientRect().width; }, 0);
      var fs = 100 * (vw() - parseFloat(getComputedStyle(hero).paddingLeft) * 2) / w;
      title.style.fontSize = Math.min(fs, window.innerHeight * .56) + 'px';
    }
    fit(); var rt; NX.listen(window, 'resize', function () { clearTimeout(rt); rt = setTimeout(fit, 150); });
    NX.proximity(L, { container: hero, radius: Math.max(260, vw() * .22), wMin: 520, wMax: 900, sMin: 85, sMax: 125 });

    if (!RM) {
      // intro
      gsap.set(L, { yPercent: 130, rotationX: -80, opacity: 0, transformPerspective: 900 });
      gsap.set($$('.hero__row>*'), { opacity: 0, y: 30 });
      NX.whenReady(function () {
        gsap.timeline()
          .to(L, { yPercent: 0, rotationX: 0, opacity: 1, duration: 1.5, ease: 'expo.out', stagger: .09 })
          
          .to($$('.hero__row>*'), { opacity: 1, y: 0, stagger: .12, duration: 1, ease: 'power3.out' }, .7);
      });
      // rotating slot
      var bs = $$('.slot b'); var first = bs[0].cloneNode(true); $('.slot').appendChild(first); bs = $$('.slot b');
      var st = gsap.timeline({ repeat: -1 });
      for (var i = 1; i < bs.length; i++) st.to(bs, { yPercent: -100 * i, duration: .9, ease: 'expo.inOut' }, '+=1.5');
      st.set(bs, { yPercent: 0 });
      // scatter pinned hero
      var dirs = [-1, -.5, 0, .5, 1], ys = [-.35, .3, -.5, .4, -.25], rs = [-35, 22, -12, 40, -28], sc = [1.8, .6, 2.4, .7, 1.6];
      var tl = gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: '+=85%', scrub: .6, pin: true, anticipatePin: 1, invalidateOnRefresh: true } });
      // fromTo + nilai awal eksplisit: supaya huruf kembali utuh saat di-scroll balik ke atas
      L.forEach(function (l, i) {
        tl.fromTo(l, { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, yPercent: 0, rotationX: 0 },
          { x: function () { return dirs[i] * vw() * .55; }, y: function () { return ys[i] * innerHeight; }, rotation: rs[i], scale: sc[i], opacity: 0, ease: 'power2.in', immediateRender: false }, 0);
      });
      tl.fromTo($$('.hero__row,.hero__meta,.hero .hero-p__scroll'), { opacity: 1, y: 0 }, { opacity: 0, y: -50, ease: 'none', immediateRender: false }, 0);
    }

    /* Reel horizontal */
    horizontal($('#reel'), $('.reel__track'), $('.reel__bg'), { mobilePin: true });

    /* Templates — tiga card, tiga entrance & tiga hover berbeda */
        if (!RM) {
      var web = $('.tc--web'), des = $('.tc--des'), ban = $('.tc--ban');

      // card Web: naik sambil rotasi 3D
      gsap.set(web, { y: 140, rotationX: 28, opacity: 0, transformPerspective: 1200, transformOrigin: '50% 100%' });
      NX.reveal(web, mk().to(web, { y: 0, rotationX: 0, opacity: 1, duration: 1.5, ease: 'expo.out' }), 'top 88%');

      // card Design: terbuka dari bawah ke atas sambil meluncur dari kanan, berakhir di bentuk miring
            gsap.set(des, { clipPath: 'polygon(0% 100%,100% 100%,100% 100%,0% 100%)', x: 160, y: 90, rotate: 8, opacity: 0 });
      NX.reveal(des, mk().to(des, { clipPath: 'polygon(0% 0%,100% 6%,100% 100%,0% 94%)', x: 0, y: 0, rotate: 0, opacity: 1, duration: 1.6, ease: 'expo.out' }), 'top 90%');

      // card Design: gambar bergeser mengikuti kursor + judul menebal saat di-hover
      var dimg = $('.media img', des), dh3 = $('h3', des), dhover = false;
      des.addEventListener('mouseenter', function () { dhover = true; }); des.addEventListener('mouseleave', function () { dhover = false; });
      if (dh3 && dh3._nx) NX.proximity(dh3._nx.chars, { radius: 130, wMin: 500, wMax: 900, sMin: 90, sMax: 125, idle: false, active: function () { return dhover; } });
      if (FINE && dimg) {
        var dpx = gsap.quickTo(dimg, 'xPercent', { duration: .9, ease: 'power3' }), dpy = gsap.quickTo(dimg, 'yPercent', { duration: .9, ease: 'power3' });
        des.addEventListener('mousemove', function (e) { var r = des.getBoundingClientRect(); dpx(-((e.clientX - r.left) / r.width - .5) * 9); dpy(-((e.clientY - r.top) / r.height - .5) * 9); });
        des.addEventListener('mouseleave', function () { dpx(0); dpy(0); });
      }

      gsap.set(ban, { clipPath: 'inset(0 100% 0 0)' });
      NX.reveal(ban, mk().to(ban, { clipPath: 'inset(0 0% 0 0)', duration: 1.5, ease: 'expo.inOut' }), 'top 85%');
      $$('.tc .media img').forEach(function (img) {
        gsap.fromTo(img, { scale: 1.3 }, { scale: img.closest('.tc') === des ? 1.14 : 1, ease: 'none', scrollTrigger: { trigger: img.closest('.tc'), start: 'top bottom', end: 'center center', scrub: true } });
      });
      var run = $('.tc__run span');
      var rt2 = gsap.to(run, { xPercent: -50, duration: 14, ease: 'none', repeat: -1, paused: true });
      ban.addEventListener('mouseenter', function () { rt2.play(); }); ban.addEventListener('mouseleave', function () { rt2.pause(); });
    }

    /* Design list: preview mengikuti kursor + efek huruf berbeda per baris */
    var rows = $$('.dl__r'), fl = $('.dl__float'), fmedia = $$('.media', fl);
    rows.forEach(function (r, i) {
      var t = $('.dl__t', r), fx = r.dataset.fxr, s = NX.split(t, 'chars', true);
      if (RM) return;
      if (fx === 'wave') {
        var p = NX.proximity(s.chars, { radius: 150, wMin: 400, wMax: 900, sMin: 80, sMax: 120, idle: false, active: function () { return r._h; } });
        r.addEventListener('mouseleave', function () { gsap.to(s.chars, { fontWeight: 900, fontStretch: '100%', duration: .6, ease: 'expo.out', overwrite: true }); });
      }
      if (fx === 'stretch') {
        r.addEventListener('mouseenter', function () { gsap.to(s.chars, { fontStretch: '125%', fontWeight: 900, duration: .6, ease: 'expo.out', stagger: .035, overwrite: true }); });
        r.addEventListener('mouseleave', function () { gsap.to(s.chars, { fontStretch: '100%', fontWeight: 900, duration: .6, ease: 'expo.out', stagger: .02, overwrite: true }); });
      }
      r.addEventListener('mouseenter', function () { r._h = true; });
      r.addEventListener('mouseleave', function () { r._h = false; });
      NX.reveal(r, mk().from(r, { opacity: 0, y: 60, duration: 1, ease: 'expo.out' }), 'top 92%');
    });
    if (FINE && !RM) {
      gsap.set(fl, { xPercent: -50, yPercent: -50, scale: .6, x: 0, y: 0 });
      var fx = gsap.quickTo(fl, 'x', { duration: .55, ease: 'power3' }), fy = gsap.quickTo(fl, 'y', { duration: .55, ease: 'power3' }), fr = gsap.quickTo(fl, 'rotation', { duration: .6, ease: 'power3' });
      var lastX = 0;
      NX.listen(window, 'mousemove', function (e) { fx(e.clientX); fy(e.clientY); fr(clamp(-14, 14, (e.clientX - lastX) * .5)); lastX = e.clientX; });
      rows.forEach(function (r) {
        r.addEventListener('mouseenter', function () {
          fmedia.forEach(function (m, i) { m.classList.toggle('on', i === +r.dataset.img); });
          gsap.to(fl, { opacity: 1, scale: 1, duration: .5, ease: 'expo.out' });
        });
        r.addEventListener('mouseleave', function () { gsap.to(fl, { opacity: 0, scale: .6, duration: .4 }); });
      });
    }

    /* Pricing */
    if (!RM) {
      $$('.pc').forEach(function (pc, i) {
        var base = gsap.getProperty(pc, 'y');
        var from = [{ x: -140, rotation: -9, opacity: 0 }, { y: base + 180, scale: .82, opacity: 0 }, { x: 140, rotation: 9, opacity: 0 }][i];
        gsap.set(pc, from);
        NX.reveal(pc, mk().to(pc, { x: 0, y: base, rotation: 0, scale: 1, opacity: 1, duration: 1.5, ease: 'expo.out' }), 'top 90%');
        var plan = pc.dataset.plan, nm = $('.pc__n', pc), pr = $('.pc__price b', pc);
        if (plan === 'premium' && FINE) {
          var on = false; pc.addEventListener('mouseenter', function () { on = true; }); pc.addEventListener('mouseleave', function () { on = false; });
          NX.proximity(NX.split(nm, 'chars', true).chars, { radius: 120, wMin: 500, wMax: 900, sMin: 85, sMax: 125, idle: false, active: function () { return on; } });
        }
        if (plan === 'advanced') {
          var finalTxt = pr.dataset.count ? String(Math.round(parseFloat(pr.dataset.count))).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : pr.textContent;
          pc.addEventListener('mouseenter', function () { NX.scramble(pr, { text: finalTxt, dur: .8 }); });
        }
      });
    }

    /* CTA */
    var orb = $('.cta .orb');
    if (orb && !RM) { gsap.set(orb, { scale: 0, rotate: -90 }); NX.reveal(orb, mk().to(orb, { scale: 1, rotate: 0, duration: 1.6, ease: 'elastic.out(1,.55)' }), 'top 92%'); }
  };

  /* =====================================================================
     ABOUT — scroll: berat huruf variable font ditarik oleh scroll
     ===================================================================== */
  NX.pages.about = function () {
    var h = $('.ab-st__t');
    if (!h) return;
    var lines = $$('.ln', h), words = $$('.ln > span', h);
    function fit() {
      words.forEach(function (w) { w.style.fontWeight = 900; w.style.fontStretch = '100%'; });
      h.style.fontSize = '100px';
      var wide = Math.max.apply(null, lines.map(function (l) { return l.scrollWidth; }));
      var avail = vw() - parseFloat(getComputedStyle(h.parentNode).paddingLeft) * 2;
      h.style.fontSize = Math.min(100 * avail / wide, innerHeight * .26) + 'px';
      words.forEach(function (w) { w.style.fontWeight = ''; w.style.fontStretch = ''; });
    }
    fit(); var rt; NX.listen(window, 'resize', function () { clearTimeout(rt); rt = setTimeout(fit, 150); });
    if (!RM) {
      gsap.set(words, { fontWeight: 100, fontStretch: '62%' });
      var tl = gsap.timeline({ scrollTrigger: { trigger: '.ab-st', start: 'top top', end: 'bottom bottom', scrub: .8 } });
      tl.to(words, { fontWeight: 900, fontStretch: '100%', ease: 'none', duration: 1, stagger: .35 }, 0)
        .to(words[words.length - 1], { color: '#ddb11f', duration: .6 }, '>-.4')
        .from($('.ab-st .sec-k'), { opacity: 0, y: 20, duration: .3 }, 0);
      gsap.fromTo($('.ab-tx__line'), { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.ab-tx', start: 'top 85%', end: 'top 40%', scrub: true } });
      $$('.tm').forEach(function (t) {
        var left = t.dataset.from === 'left', n = $('.tm__n', t);
        gsap.fromTo(n, { x: left ? '-14vw' : '14vw' }, { x: left ? '6vw' : '-6vw', ease: 'none', scrollTrigger: { trigger: t, start: 'top bottom', end: 'bottom top', scrub: true } });
        gsap.from($$('.tm__k,.tm__d', t), { opacity: 0, y: 40, duration: 1, stagger: .15, ease: 'expo.out', scrollTrigger: { trigger: t, start: 'top 70%' } });
      });
      var br = $('.tm__brush'); gsap.set(br, { scaleX: 0 }); NX.reveal(br, mk().to(br, { scaleX: 1, duration: 1.4, ease: 'expo.inOut' }), 'top 85%');
    }
  };

  /* =====================================================================
     CATEGORY — accordion flex, efek judul beda per card
     ===================================================================== */
  NX.pages.category = function () {
    var cards = $$('.cc'), row = $('.cats__row'), cur = null;
    var desk = function () { return matchMedia('(min-width:1001px)').matches; };
    var titles = {};
    cards.forEach(function (c) { var t = $('.cc__t', c); if (c.dataset.cc === 'des') titles.des = NX.split(t, 'chars', true); });
    function fx(c) {
      if (RM) return;
      var k = c.dataset.cc, t = $('.cc__t', c);
      if (k === 'web') NX.scramble(t, { dur: .9 });
      if (k === 'des') gsap.fromTo(titles.des.chars, { x: function () { return gsap.utils.random(-70, 70); }, y: function () { return gsap.utils.random(-50, 50); }, rotation: function () { return gsap.utils.random(-45, 45); }, opacity: 0 }, { x: 0, y: 0, rotation: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: .02, delay: .15 });
      if (k === 'art') gsap.fromTo($('.media', c), { clipPath: 'circle(0% at 50% 100%)' }, { clipPath: 'circle(150% at 50% 100%)', duration: 1.3, ease: 'expo.out' });
    }
    function activate(c) {
      if (c === cur) return; cur = c;
      cards.forEach(function (x) { x.classList.toggle('is-active', x === c); });
      if (desk()) fx(c);
    }
    cards.forEach(function (c) {
      c.addEventListener('mouseenter', function () { if (desk()) activate(c); });
      c.addEventListener('focusin', function () { if (desk()) activate(c); });
      c.addEventListener('click', function (e) { if (desk() && !c.classList.contains('is-active')) { e.preventDefault(); activate(c); } });
    });
    cards[0].classList.add('is-active'); cur = cards[0];
    if (!RM) {
      gsap.set(cards, { y: 220, rotation: function (i) { return [-6, 0, 6][i]; }, opacity: 0 });
      NX.reveal(row, mk().to(cards, { y: 0, rotation: 0, opacity: 1, duration: 1.5, ease: 'expo.out', stagger: .14 }), 'top 85%');
      gsap.to($('.cats__head h2'), { x: '8vw', ease: 'none', scrollTrigger: { trigger: '.cats', start: 'top bottom', end: 'bottom top', scrub: true } });
    }
  };

  /* =====================================================================
     SERVICES — judul sticky yang melebar mengikuti scroll, FAQ accordion
     ===================================================================== */
  NX.pages.services = function () {
    $$('.sv').forEach(function (sv) {
      var t = $('.sv__t', sv), s = NX.split(t, 'chars'), rows = $$('.sr', sv);
      if (!RM) {
        gsap.set(s.chars, { yPercent: 120 });
        NX.reveal(t, mk().to(s.chars, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: .04 }), 'top 85%');
        gsap.fromTo(t, { fontStretch: '62%' }, { fontStretch: '112%', ease: 'none', scrollTrigger: { trigger: sv, start: 'top 60%', end: 'bottom 70%', scrub: true } });
        rows.forEach(function (r) { gsap.set(r, { opacity: 0, y: 70 }); NX.reveal(r, mk().to(r, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out' }), 'top 92%'); });
      }
    });
    // FAQ
    var qs = $$('.fq__q');
    qs.forEach(function (q) {
      var a = $('#' + q.getAttribute('aria-controls'));
      q.addEventListener('click', function () {
        var open = q.getAttribute('aria-expanded') === 'true';
        qs.forEach(function (o) {
          if (o !== q && o.getAttribute('aria-expanded') === 'true') { o.setAttribute('aria-expanded', 'false'); gsap.to($('#' + o.getAttribute('aria-controls')), { height: 0, duration: .6, ease: 'expo.inOut' }); }
        });
        q.setAttribute('aria-expanded', !open);
        gsap.to(a, { height: open ? 0 : 'auto', duration: .8, ease: 'expo.inOut', onComplete: function () { ScrollTrigger.refresh(); } });
        if (!open && !RM) gsap.fromTo($$('.fq__ai p', a), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .9, ease: 'expo.out', stagger: .08, delay: .25 });
      });
    });
    var orb = $('.cta .orb');
    if (orb && !RM) { gsap.set(orb, { scale: 0, rotate: 120 }); NX.reveal(orb, mk().to(orb, { scale: 1, rotate: 0, duration: 1.6, ease: 'elastic.out(1,.55)' }), 'top 92%'); }
  };

  /* =====================================================================
     CONTACT
     ===================================================================== */
  NX.pages.contact = function () {
    var t = $('.hero-p__t');
    if (t && t._nx) NX.proximity(t._nx.chars, { container: $('.hero-p'), radius: Math.max(240, vw() * .2), wMin: 100, wMax: 900, sMin: 75, sMax: 122 });
    if (!RM) {
      var f = $$('.fld,.form__h,.form .btn,.ct__link,.sub,.socials--lg');
      gsap.set(f, { opacity: 0, y: 50 });
      NX.reveal($('.ct'), mk().to(f, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: .07 }), 'top 80%');
    }
    var form = $('#contact-form'), status = $('#form-status');
    var say = function (m, err) { status.textContent = m; status.classList.toggle('err', !!err); if (!RM) NX.scramble(status, { text: m, dur: .6 }); };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      emailjs.init({ publicKey: 'j__Y-nBppX-2uq5Nm' });
      var btn = $('button[type=submit]', form); btn.disabled = true; say('MENGIRIM...');
      emailjs.sendForm('neoxs', 'template_vg5e998', form).then(function () {
        var fd = new FormData(form);
        return emailjs.send('neoxs', 'template_86tus3e', { name: fd.get('name'), email: fd.get('email'), subject: fd.get('subject'), message: fd.get('message') });
      }).then(function () {
        say('Pesan berhasil dikirim! Kami sudah membalas ke email kamu.'); form.reset();
      }, function (er) {
        say('Pesan gagal: ' + (er && (er.text || er.message) ? (er.text || er.message) : JSON.stringify(er)), true);
      }).then(function () { btn.disabled = false; });
    });
    var sb = $('#subscribe-button'), ss = $('#sub-status');
    sb.addEventListener('click', function () {
      var email = $('#subscribe-email').value.trim();
      if (!email) { ss.textContent = 'Masukkan email kamu dulu!'; ss.classList.add('err'); $('#subscribe-email').focus(); return; }
      ss.classList.remove('err'); ss.textContent = 'Membuka aplikasi email...';
      var subject = encodeURIComponent('Subscribe Newsletter'), bodyt = encodeURIComponent('Tulis Pesan Anda. . ');
      window.location.href = 'mailto:neoxspro@gmail.com?subject=' + subject + '&body=' + bodyt;
    });
  };

  /* =====================================================================
     PORTOFOLIO WEB — browser window, entrance 3D rotateX terikat scroll
     ===================================================================== */
  NX.pages['pweb'] = function () {
    $$('.wp').forEach(function (wp) {
      if (RM) return;
      gsap.fromTo(wp, { rotationX: -18, y: 140, opacity: .1, transformPerspective: 1400 }, { rotationX: 0, y: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: wp, start: 'top 100%', end: 'top 45%', scrub: .6 } });
      var t = $('.wp__t', wp); t.style.opacity = 0;
      ScrollTrigger.create({ trigger: wp, start: 'top 75%', once: true, onEnter: function () { t.style.opacity = 1; NX.scramble(t, { dur: 1.1 }); } });
    });
  };

  /* =====================================================================
     PORTOFOLIO DESIGN — clip-path polygon berbeda tiap card
     ===================================================================== */
  NX.pages['pdesign'] = function () {
    if (RM) return;
    var from = ['polygon(0 100%,100% 100%,100% 100%,0 100%)', 'polygon(100% 0,100% 0,100% 100%,100% 100%)', 'polygon(0 0,0 0,0 100%,0 100%)'];
    var to = 'polygon(0 0,100% 0,100% 100%,0 100%)';
    $$('.pd').forEach(function (pd, i) {
      gsap.set(pd, { clipPath: from[i] });
      var img = $('.media img,.media', pd);
      NX.reveal(pd, mk().to(pd, { clipPath: to, duration: 1.6, ease: 'expo.inOut' }), 'top 88%');
      gsap.fromTo($('.media', pd), { scale: 1.35 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: pd, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  };

  /* =====================================================================
     PORTOFOLIO ART — pin + geser horizontal, kartu lengkung
     ===================================================================== */
  NX.pages['part'] = function () {
    horizontal($('#ars'), $('.ars__track'), $('.ars__bg'), { extra: 0 });
    if (!RM) $$('.ar').forEach(function (a, i) {
      gsap.from(a, { y: 160, opacity: 0, duration: 1.4, ease: 'expo.out', delay: .1 * i, scrollTrigger: { trigger: '#ars', start: 'top 70%' } });
    });
    var m = $('.ars__m'); if (m) { var mm = gsap.matchMedia(); NX.onCleanup(function () { mm.revert(); }); mm.add('(max-width:1000px)', function () { m.style.display = 'flex'; $('.ars__end').style.display = 'none'; return function () { m.style.display = ''; $('.ars__end').style.display = ''; }; }); }
  };

  /* =====================================================================
     DETAIL WEB — kartu sticky bertumpuk 3D
     ===================================================================== */
  NX.pages['dweb'] = function () {
    if (RM) return;
    var cards = $$('.dk');
    cards.forEach(function (c, i) {
      var inner = $('.dk__in', c), img = $('.media img', c), nxt = cards[i + 1];
      if (nxt) {
        gsap.to(inner, { scale: .88, rotationX: 7, filter: 'brightness(.35)', transformPerspective: 1500, transformOrigin: '50% 0%', ease: 'none', scrollTrigger: { trigger: nxt, start: 'top 92%', end: 'top 90px', scrub: true } });
      }
      var o = $('.dk__o', c); var kids = $$('h2,h4,p,.mono', o);
      gsap.from(kids, { y: 50, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: c, start: 'top 70%' } });
      if (img) gsap.fromTo(img, { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'top 90px', scrub: true } });
    });
  };

  /* =====================================================================
     DETAIL DESIGN — poster wall: gambar & teks bergerak beda kecepatan
     ===================================================================== */
  NX.pages['ddesign'] = function () {
    if (RM) return;
    $$('.pw').forEach(function (pw, i) {
      var m = $('.pw__m', pw), t = $('.pw__t', pw), right = pw.classList.contains('pw--r');
      gsap.set(m, { clipPath: right ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' });
      NX.reveal(pw, mk().to(m, { clipPath: 'inset(0 0% 0 0%)', duration: 1.5, ease: 'expo.inOut' }), 'top 78%');
      var img = $('img', m); if (img) gsap.fromTo(img, { scale: 1.4 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: pw, start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.fromTo(m, { y: 50 }, { y: -50, ease: 'none', scrollTrigger: { trigger: pw, start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.fromTo(t, { y: 110 }, { y: -110, ease: 'none', scrollTrigger: { trigger: pw, start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.from($$('.pw__t h4,.pw__t p,.pw__no', pw), { opacity: 0, y: 30, duration: 1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: pw, start: 'top 65%' } });
    });
  };

  /* =====================================================================
     DETAIL ART — grid multi-kecepatan + lightbox kinetik
     ===================================================================== */
  NX.pages['dart'] = function () {
    var cards = $$('.ag');
    if (!RM) {
      var spd = [20, 110, 50, 150];
      cards.forEach(function (c, i) {
        var col = i % 4;
        gsap.fromTo(c, { y: spd[col] }, { y: -spd[col] * .6, ease: 'none', scrollTrigger: { trigger: '.ags', start: 'top bottom', end: 'bottom top', scrub: .8 } });
        gsap.from(c, { opacity: 0, scale: .82, rotation: i % 2 ? 5 : -5, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 94%' } });
      });
    }
    var lb = $('#lb'), box = $('.lb__img', lb), h3 = $('.lb__cap h3', lb), h4 = $('.lb__cap h4', lb), p = $('.lb__cap p', lb), last = null;
    function open(c) {
      last = c; box.innerHTML = '';
      var m = $('.media', c).cloneNode(true); m.style.height = '100%'; box.appendChild(m);
      h3.textContent = $('h2', c).textContent; h4.textContent = $('h4', c).textContent; p.textContent = $('p', c).textContent;
      lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false'); NX.lenis && NX.lenis.stop(); document.body.style.overflow = 'hidden';
      if (!RM) {
        gsap.fromTo(lb, { opacity: 0 }, { opacity: 1, duration: .4 });
        gsap.fromTo(box, { clipPath: 'inset(100% 0 0 0)', scale: 1.1 }, { clipPath: 'inset(0% 0 0 0)', scale: 1, duration: 1.1, ease: 'expo.inOut' });
        var s = NX.split(h3, 'chars'); gsap.fromTo(s.chars, { yPercent: 120 }, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: .03, delay: .4 });
        gsap.fromTo([h4, p], { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .9, stagger: .1, delay: .6, ease: 'expo.out' });
      } else lb.style.opacity = 1;
      $('.lb__x', lb).focus();
    }
    function close() {
      var done = function () { lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true'); lb.style.opacity = ''; delete h3._nx; NX.lenis && NX.lenis.start(); document.body.style.overflow = ''; last && last.focus(); };
      RM ? done() : gsap.to(lb, { opacity: 0, duration: .35, onComplete: done });
    }
    cards.forEach(function (c) {
      c.addEventListener('click', function () { open(c); });
      c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(c); } });
    });
    $('.lb__x', lb).addEventListener('click', close);
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    NX.listen(window, 'keydown', function (e) { if (e.key === 'Escape' && lb.classList.contains('is-open')) close(); });
  };

