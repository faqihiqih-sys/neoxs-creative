# Neoxs Creative — React + Vite

Tampilan, tema, layout, dan animasi sama dengan versi HTML sebelumnya.

## Menjalankan
```bash
npm install
npm run dev      # development  → http://localhost:5173
npm run build    # hasil produksi di folder dist/
npm run preview  # coba hasil build
```

## Gambar
Taruh folder `img/` Anda ke dalam **`public/img/`** (path di kode tidak berubah, mis. `/img/slider/slide1.png`, `/img/logo 1.png`).
Selama gambar belum ada, card tetap tampil (gradient + tulisan NEOXS).

## Deploy
Ini SPA dengan URL bersih (`/about`, `/services`, ...), jadi hosting harus mengarahkan semua route ke `index.html`.
Sudah disiapkan: `public/_redirects` (Netlify/Cloudflare Pages), `vercel.json` (Vercel), `public/.htaccess` (Apache/cPanel).

## Struktur
- `src/components/` — Layout (bar, menu, progress, cursor-host), PageShell, Footer, Media
- `src/pages/` — 11 halaman (Home, About, Category, Services, Contact, Portfolio×3, Detail×3)
- `src/lib/nx.js` — loader, transisi halaman, cursor, menu, split-text, marquee, smooth scroll (GSAP + Lenis)
- `src/lib/pages.js` — animasi scroll & efek card khusus tiap halaman
- `src/lib/audio.js` — musik latar (tetap menyala saat pindah halaman)
- `src/styles/style.css` — seluruh tema
