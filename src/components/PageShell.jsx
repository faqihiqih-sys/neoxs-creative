import { useLayoutEffect } from 'react';
import Footer from './Footer';
import NX from '../lib/nx.js';
import '../lib/pages.js';

/* Membungkus tiap halaman: set <title>, jalankan animasi halaman, dan bersihkan saat pindah route. */
export default function PageShell({ name, title, desc, children }) {
  useLayoutEffect(() => {
    document.title = title;
    let m = document.querySelector('meta[name="description"]');
    if (!m) { m = document.createElement('meta'); m.name = 'description'; document.head.appendChild(m); }
    m.content = desc;
    return NX.mountPage(name);
  }, [name, title, desc]);

  return (
    <div className="page">
      {children}
      <Footer />
    </div>
  );
}
