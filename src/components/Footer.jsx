import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  const bigRef = useRef(null);
  const animRef = useRef({
    raf: 0,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    tx: 0,
    ty: 0,
    active: false,
  });

  useEffect(() => {
    const state = animRef.current;
    return () => {
      if (state.raf) cancelAnimationFrame(state.raf);
    };
  }, []);

  const startLoop = () => {
    const s = animRef.current;
    if (s.raf) return;

    const tick = () => {
      const el = bigRef.current;
      if (!el) {
        s.raf = 0;
        return;
      }

      if (s.active) {
        s.x += (s.tx - s.x) * 0.16;
        s.y += (s.ty - s.y) * 0.16;
      } else {
        s.vx = (s.vx + (0 - s.x) * 0.14) * 0.75;
        s.vy = (s.vy + (0 - s.y) * 0.14) * 0.75;
        s.x += s.vx;
        s.y += s.vy;
      }

      el.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0)`;

      const settled =
        !s.active &&
        Math.abs(s.x) < 0.05 &&
        Math.abs(s.y) < 0.05 &&
        Math.abs(s.vx) < 0.05 &&
        Math.abs(s.vy) < 0.05;

      if (settled) {
        s.x = 0;
        s.y = 0;
        s.vx = 0;
        s.vy = 0;
        el.style.transform = '';
        s.raf = 0;
        return;
      }

      s.raf = requestAnimationFrame(tick);
    };

    s.raf = requestAnimationFrame(tick);
  };

  const updateTouchTarget = (e) => {
    const el = bigRef.current;
    const touch = e.touches?.[0];
    if (!el || !touch) return;

    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    const s = animRef.current;
    s.active = true;
    s.vx = 0;
    s.vy = 0;
    s.tx = Math.max(-26, Math.min(26, (touch.clientX - cx) * 0.24));
    s.ty = Math.max(-20, Math.min(20, (touch.clientY - cy) * 0.32));

    el.classList.add('is-touch');
    startLoop();
  };

  const handleTouchEnd = () => {
    const el = bigRef.current;
    const s = animRef.current;
    s.active = false;
    s.tx = 0;
    s.ty = 0;
    if (el) el.classList.remove('is-touch');
    startLoop();
  };

  return (
    <footer className="foot">
      <div
        className="foot__cta"
        onTouchStart={updateTouchTarget}
        onTouchMove={updateTouchTarget}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
      >
        <p className="mono">( LANJUT KE OBROLAN )</p>
        <Link
          ref={bigRef}
          className="foot__big mag"
          data-cursor="open"
          aria-label="Hubungi kami"
          to="/contact"
        >
          <span data-split="chars" data-fx="chars-rise">LET'S</span>{' '}
          <span data-split="chars" data-fx="chars-rise" className="outline">TALK</span>
        </Link>
      </div>

      <div className="marquee mq--thin" data-speed="55" aria-hidden="true">
        <div className="mq__in">
          <div className="mq__g">
            <span className="mq__i">YOUR VISION, OUR CREATION</span>
            <i className="star" aria-hidden="true"></i>
            <span className="mq__i">ELEVATE YOUR BRAND</span>
            <i className="star" aria-hidden="true"></i>
            <span className="mq__i">CRAFTING DIGITAL IDENTITY</span>
            <i className="star" aria-hidden="true"></i>
            <span className="mq__i">WHERE DESIGN MEETS CODE</span>
            <i className="star" aria-hidden="true"></i>
          </div>
          <div className="mq__g">
            <span className="mq__i">YOUR VISION, OUR CREATION</span>
            <i className="star" aria-hidden="true"></i>
            <span className="mq__i">ELEVATE YOUR BRAND</span>
            <i className="star" aria-hidden="true"></i>
            <span className="mq__i">CRAFTING DIGITAL IDENTITY</span>
            <i className="star" aria-hidden="true"></i>
            <span className="mq__i">WHERE DESIGN MEETS CODE</span>
            <i className="star" aria-hidden="true"></i>
          </div>
        </div>
      </div>

      <div className="foot__deck">
        <div className="foot__brand">
          <p className="mono foot__h">STUDIO — JAKARTA UTARA</p>
          <div className="foot__word" aria-hidden="true">
            <span>N</span>
            <span>E</span>
            <span>O</span>
            <span>X</span>
            <span>S</span>
          </div>
          <div>
            <p className="mono foot__h">SOSIAL</p>
            <div className="socials">
              <a href="#" aria-label="Behance">
                <svg className="ic" aria-hidden="true"><use href="#i-behance" /></svg>
              </a>
              <a
                href="https://www.instagram.com/neoxs_creative?igsh=ZWhwdXRwOGZlY3Jy"
                target="_blank"
                rel="noopener"
                aria-label="Instagram"
              >
                <svg className="ic" aria-hidden="true"><use href="#i-instagram" /></svg>
              </a>
              <a
                href="https://wa.me/6289512359231"
                target="_blank"
                rel="noopener"
                aria-label="WhatsApp"
              >
                <svg className="ic" aria-hidden="true"><use href="#i-whatsapp" /></svg>
              </a>
            </div>
          </div>
        </div>

        <div className="foot__side">
          <div className="foot__box">
            <p className="mono foot__h">NAVIGASI</p>
            <nav className="foot__nav">
              <Link data-roll to="/">HOME</Link>
              <Link data-roll to="/about">ABOUT US</Link>
              <Link data-roll to="/category">CATEGORY</Link>
              <Link data-roll to="/services">SERVICES</Link>
              <Link data-roll to="/contact">CONTACT</Link>
            </nav>
          </div>

          <div className="foot__box">
            <p className="mono foot__h">KONTAK</p>
            <p className="foot__c">
              <svg className="ic" aria-hidden="true"><use href="#i-pin" /></svg> Jakarta Utara, DKI Jakarta — Indonesia
            </p>
            <p className="foot__c">
              <svg className="ic" aria-hidden="true"><use href="#i-mail" /></svg>{' '}
              <a href="mailto:neoxsco@gmail.com">neoxsco@gmail.com</a>
            </p>
            <p className="foot__c">
              <svg className="ic" aria-hidden="true"><use href="#i-whatsapp" /></svg>{' '}
              <a href="https://wa.me/6289512359231" target="_blank" rel="noopener">+62 895-1235-9231</a>
            </p>
          </div>
        </div>
      </div>

      <div className="foot__base">
        <p className="mono">© 2025 <strong>NEOXS CREATIVE</strong> | All Rights Reserved</p>
        <a href="#top" className="to-top mono" data-top>
          TOP <svg className="ic" aria-hidden="true"><use href="#i-up" /></svg>
        </a>
      </div>
    </footer>
  );
}