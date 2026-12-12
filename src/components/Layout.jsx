import { useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import NX from '../lib/nx.js';
import { initAudio } from '../lib/audio.js';
import Sprite from './Sprite';

const NAV = [['/', 'HOME'], ['/about', 'ABOUT US'], ['/category', 'CATEGORY'], ['/services', 'SERVICES'], ['/contact', 'CONTACT']];
const SECTION = { '/portofolio/portfolio-web': '/category', '/portofolio/portfolio-design': '/category', '/portofolio/portfolio-art': '/category', '/portofolio/detail-web1': '/category', '/portofolio/detail-design': '/category', '/portofolio/detail-art': '/category' };
const IG = 'https://www.instagram.com/neoxs_creative?igsh=ZWhwdXRwOGZlY3Jy';
const WA = 'https://wa.me/6289512359231';
const AUDIO = '/audio/' + encodeURIComponent('Falling In Reverse - God Is A Weapon (feat. Marilyn Manson) (320 KBps).mp3');
const Ic = ({ n }) => <svg className="ic" aria-hidden="true"><use href={`#i-${n}`} /></svg>;

export default function Layout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const section = SECTION[pathname] || pathname;

  useEffect(() => { NX.navigate = navigate; initAudio(); }, [navigate]);

  return (
    <>
      <a className="skip" href="#main">Lewati ke konten</a>
      <Sprite />
      <div className="grain" aria-hidden="true" />
      <div className="pt" aria-hidden="true"><div className="pt__strips"><i /><i /><i /><i /><i /></div><div className="pt__label"><span /></div></div>

      <header className="bar" id="top">
        <Link className="bar__brand" to="/" aria-label="Neoxs Creative — Beranda"><span className="bar__mark">NEOXS</span><span className="bar__sub">CREATIVE</span></Link>
        <div className="bar__ticker" aria-hidden="true"><span id="ticker" /><i className="caret" /></div>
        <div className="bar__right">
          <button id="music-btn" className="bar__music" type="button" aria-pressed="false" aria-label="Putar musik latar"><span className="eq"><i /><i /><i /><i /></span><span className="bar__music-t">SOUND OFF</span></button>
          <button className="bar__menu" type="button" aria-expanded="false" aria-controls="menu"><span className="bar__menu-t">MENU</span><span className="bar__burger"><i /><i /></span></button>
        </div>
      </header>

      <audio id="bg-music" loop preload="none"><source src={AUDIO} type="audio/mpeg" />Browser kamu tidak mendukung audio.</audio>

      <div className="menu" id="menu" aria-hidden="true" data-lenis-prevent>
        <div className="menu__bg" />
        <div className="menu__in" data-lenis-prevent>
          <nav className="menu__nav" aria-label="Navigasi utama">
            {NAV.map(([to, t], i) => (
              <Link key={to} className="menu__link" to={to} aria-current={section === to ? 'page' : undefined}>
                <span className="menu__no">0{i + 1}</span><span className="menu__t" data-roll>{t}</span>
              </Link>
            ))}
          </nav>
          <div className="menu__side">
            <div className="menu__logo"><img src="/img/logo 1.png" alt="Logo Neoxs Creative" onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.parentNode.dataset.l = 'N'; }} /></div>
            <p className="mono menu__p">WHERE DESIGN<br />MEETS CODE.</p>
            <p className="mono menu__p"><a href="mailto:neoxsco@gmail.com">neoxsco@gmail.com</a><br /><a href={WA} target="_blank" rel="noopener">+62 895-1235-9231</a><br />Jakarta Utara, DKI Jakarta</p>
            <div className="socials">
              <a href="#" aria-label="Behance"><Ic n="behance" /></a>
              <a href={IG} target="_blank" rel="noopener" aria-label="Instagram"><Ic n="instagram" /></a>
              <a href={WA} target="_blank" rel="noopener" aria-label="WhatsApp"><Ic n="whatsapp" /></a>
            </div>
          </div>
        </div>
      </div>

      <div className="progress" aria-hidden="true"><span className="progress__n">000</span><i className="progress__bar"><b /></i><span className="progress__s">SCROLL</span></div>
      <main id="main"><Outlet /></main>
    </>
  );
}
