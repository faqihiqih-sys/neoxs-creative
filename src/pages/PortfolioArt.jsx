import { memo } from 'react';
import { Link } from 'react-router-dom';
import PageShell from '../components/PageShell';
import Media from '../components/Media';

function PortfolioArt() {
  return (
    <PageShell name="part" title='Portofolio Digital Art — NEOXS CREATIVE' desc='Portofolio digital art Neoxs: digital painting, character design, dan concept art.'>
      <section className="hero-p hero-p--art"><p className="mono hero-p__k" data-fx="fade">( ✎ 03 )</p><h1 className="hero-p__t" data-split="chars" data-fx="chars-blurwave">PORTOFOLIO<br />DIGITAL ART</h1><p className="hero-p__sub" data-fx="lines">Karya seni digital kreatif dari tim NEOXS CREATIVE.</p><div className="hero-p__scroll mono" aria-hidden="true"><span>SCROLL</span><i></i></div></section><section className="ars" id="ars"><div className="ars__bg" aria-hidden="true"><span>DIGITAL ART</span></div><div className="ars__head"><h2 className="h-lg" data-split="words" data-fx="chars-rise">Projek Digital Art Kami</h2></div><div className="ars__track"><article className="ar" style={{'--r': '-3deg'}}><Media src="/img/art/design3.png" alt="Digital Painting" /><div className="ar__o"><span className="mono">01</span><h3>Digital Painting</h3><p>Ilustrasi realistik dengan detail artistik, cocok untuk komisi personal &amp; brand.</p></div></article><article className="ar" style={{'--r': '2.5deg'}}><Media src="/img/art/design10.png" alt="Character Design" /><div className="ar__o"><span className="mono">02</span><h3>Character Design</h3><p>Desain karakter unik untuk game, komik, atau branding maskot.</p></div></article><article className="ar" style={{'--r': '-2deg'}}><Media src="/img/art/sket7.png" alt="Concept Art" /><div className="ar__o"><span className="mono">03</span><h3>Concept Art</h3><p>Visual konsep kreatif untuk proyek film, animasi, atau presentasi produk.</p></div></article><div className="ars__end"><Link className="orb mag" data-cursor="open" to="/portofolio/detail-art"><span>LIHAT<br />DETAIL</span></Link></div></div><p className="reel__hint mono" aria-hidden="true">SCROLL → GESER KE KANAN</p></section><section className="ars__m"><Link className="btn btn--gold btn--xl mag" to="/portofolio/detail-art">Lihat Detail <svg className="ic" aria-hidden="true"><use href="#i-arrow" /></svg></Link></section>
    </PageShell>
  );
}
export default memo(PortfolioArt);
