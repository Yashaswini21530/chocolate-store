import { useState } from 'react';
const FALLBACK = "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'><rect width='400' height='400' fill='#F3E3C3'/><text x='200' y='230' font-size='140' text-anchor='middle'>🍫</text></svg>`);
export default function ProductImage({ src, alt, className = '' }) {
  const [err, setErr] = useState(false);
  return <img src={err || !src ? FALLBACK : src} alt={alt} loading="lazy" onError={() => setErr(true)} className={className} />;
}
