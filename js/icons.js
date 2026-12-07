// Basit çizgi ikonları (24×24) ve çıkartma rozetleri.
const P = {
  panel: '<path d="M3 17 6 7h12l3 10z"/><path d="M4.5 12h15M10 7l-1 10M14 7l1 10"/><path d="M12 17v4M8 21h8"/>',
  car: '<path d="M3 16v-3l2-5h10l4 5h2v3z"/><circle cx="7" cy="16.5" r="2"/><circle cx="16" cy="16.5" r="2"/><path d="M6.5 11.5h11"/>',
  battery: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 2h6M12.5 8.5 10 13h4l-2.5 4.5"/>',
  fan: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="12" cy="12" r="5.5"/><path d="M12 12c0-3 2-4 3-3.5M12 12c-3 0-4 2-3.5 3M12 12c0 3-2 4-3 3.5M12 12c3 0 4-2 3.5-3"/>',
  shade: '<path d="M3 6h18l-2 3H5z"/><rect x="6" y="11" width="12" height="9" rx="1"/><path d="M12 11v9M6 15.5h12"/>',
  window: '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M12 3v18M5 12h14"/><path d="M8 6.5l2 2"/>',
  wall: '<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 9.3h18M3 14.6h18M9 4v5.3M15 4v5.3M6 9.3v5.3M12 9.3v5.3M18 9.3v5.3M9 14.6V20M15 14.6V20"/>',
  roof: '<path d="M2 12 12 4l10 8"/><path d="M5 10v10h14V10"/><path d="M8 14c1.3-1 2.7 1 4 0s2.7 1 4 0"/>',
  pole: '<path d="M8 3v18M4 6h8M4 6v2M12 6v2M8 21h0"/><path d="M12 7c3 0 5 2 9 2"/><path d="M16 21h5v-6h-5z"/>',
  tree: '<circle cx="12" cy="9" r="6"/><path d="M12 15v6M9 21h6M12 12l-2.5-2M12 13l2.5-2.5"/>',
  sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  house: '<path d="M3 11 12 4l9 7"/><path d="M5.5 9.5V20h13V9.5"/><rect x="10" y="14" width="4" height="6"/>',
  grid: '<path d="M12 2 7 22M12 2l5 20M8 8h8M6.5 13h11M9.8 8 14.5 13M14.2 8 9.5 13"/>',
  plug: '<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0z"/><path d="M12 17v4"/>',
  thermo: '<path d="M10 4a2 2 0 0 1 4 0v10.3a4 4 0 1 1-4 0z"/><path d="M12 9v8"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  cabinet: '<rect x="6" y="4" width="12" height="15" rx="1.5"/><path d="M4 19h16M12 4v15M9 9.5h1M14 9.5h1"/><path d="M12.8 12.5 11 15h2l-1.8 2.5"/><path d="M8 22h8"/>',
  wash: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 7.5h16M7 5.3h2"/><circle cx="12" cy="14" r="4.3"/><path d="M9.3 14.5c1 .9 2 .9 2.8 0s1.8-.9 2.6 0"/>',
  dish: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 7h16M15 5h2"/><path d="M7 18v-6M10 18v-7M13 18v-6"/><circle cx="16.5" cy="14.5" r="2.2"/>',
  oven: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 8h18M6.5 6h1M10 6h1"/><rect x="6" y="11" width="12" height="6" rx="1"/>',
  book: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v13"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4v3h-4z"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
};
export function icon(name, stroke = 'currentColor', w = 1.9) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || P.star}</svg>`;
}
const COL = { yellow: '#ffc83d', orange: '#ff8a3d', teal: '#16a596', pink: '#ff6f91', lime: '#8cc63f', navy: '#26317a', sky: '#5bb8f0' };
// Çıkartma: dalgalı kenarlı renkli rozet, beyaz halka, ortada ikon.
export function sticker(name, color) {
  const c = COL[color] || color;
  let d = '';
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2, r = i % 2 ? 46 : 49;
    d += (i ? 'L' : 'M') + (50 + r * Math.cos(a)).toFixed(1) + ' ' + (50 + r * Math.sin(a)).toFixed(1);
  }
  const dark = ['yellow', 'lime', 'sky'].includes(color) ? '#1d2752' : '#fff';
  return `<svg class="st" viewBox="0 0 100 100" aria-hidden="true">
    <path d="${d}Z" fill="#fff" filter="drop-shadow(0 3px 3px rgba(0,0,0,.18))"/>
    <circle cx="50" cy="50" r="40" fill="${c}"/>
    <circle cx="50" cy="50" r="34" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2" stroke-dasharray="3 5"/>
    <g transform="translate(26 26) scale(2)" color="${dark}">${icon(name, 'currentColor', 2).replace('<svg ', '<svg width="24" height="24" ')}</g>
  </svg>`;
}
