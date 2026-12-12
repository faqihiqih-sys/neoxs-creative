import { useState } from 'react';

/* Gambar dengan fallback: jika file gambar belum ada, card tetap tampil (gradient + tulisan NEOXS). */
export default function Media({ src, alt = '', className = '', parallax, inner }) {
  const [err, setErr] = useState(false);
  return (
    <div className={`media ${className}${err ? ' no-img' : ''}`}>
      {!err && (
        <img
          src={src} alt={alt} loading="lazy" decoding="async"
          data-parallax={parallax} data-inner-parallax={inner ? '' : undefined}
          onError={() => setErr(true)}
        />
      )}
    </div>
  );
}
