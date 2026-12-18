// Eklenti: albüm tamamlanınca isimli "Enerji Dedektifi" sertifikası (tek sayfalık A4 PDF olarak indirilir).
// Kaldırmak için: features.js içinde certificate: false (ya da bu dosyayı sil).
const S = {
  tr: {
    ceLockT: 'Sertifikan seni bekliyor',
    ceLock: 'Albümdeki bütün çıkartmaları topla, adını yazdığın “Enerji Dedektifi” sertifikasını aç.',
    ceLeft: 'çıkartma kaldı',
    ceOpenT: 'Albüm tamam!',
    ceOpen: 'Bütün çıkartmaları topladın. Adını yaz, sertifikanı al.',
    ceName: 'Adın', ceGo: 'Sertifikamı göster',
    ceHead: 'Enerji Dedektifi Sertifikası',
    ceTo: 'Bu sertifika şu enerji dedektifine verilir:',
    ceB_topics: 'evdeki enerji noktalarını keşfetti', ceB_day: 'bir günün enerjisini planladı', ceB_hunt: 'ısı kaçaklarını buldu',
    ceB_shadow: 'gölgelerin sırrını çözdü', ceB_lessons: 'Ders yolunu bitirdi', ceB_and: 've', ceB_end: 'albümündeki bütün çıkartmaları topladı.',
    ceCount: 'çıkartma', ceColor: 'Sertifika rengi',
    cePrint: 'İndir (PDF)', ceClose: 'Kapat', ceMaking: 'Hazırlanıyor…', ceFail: 'Sertifika indirilemedi, lütfen tekrar dene.', ceFile: 'sertifika',
    ceFoot: 'SolarPES',
    ceCols: ['Sarı', 'Turuncu', 'Kırmızı', 'Pembe', 'Mor', 'Lacivert', 'Mavi', 'Turkuaz', 'Yeşil', 'Altın'],
  },
  en: {
    ceLockT: 'Your certificate is waiting',
    ceLock: 'Collect every sticker in the album to unlock your own “Energy Detective” certificate.',
    ceLeft: 'stickers to go',
    ceOpenT: 'Album complete!',
    ceOpen: 'You collected every sticker. Type your name and get your certificate.',
    ceName: 'Your name', ceGo: 'Show my certificate',
    ceHead: 'Energy Detective Certificate',
    ceTo: 'This certificate is awarded to the energy detective',
    ceB_topics: 'explored the energy spots of the house', ceB_day: 'planned a day of energy', ceB_hunt: 'found the heat leaks',
    ceB_shadow: 'cracked the secret of shadows', ceB_lessons: 'finished the Lesson trail', ceB_and: 'and', ceB_end: 'collected every sticker in the album.',
    ceCount: 'stickers', ceColor: 'Certificate colour',
    cePrint: 'Download (PDF)', ceClose: 'Close', ceMaking: 'Preparing…', ceFail: 'The certificate could not be downloaded, please try again.', ceFile: 'certificate',
    ceFoot: 'SolarPES',
    ceCols: ['Yellow', 'Orange', 'Red', 'Pink', 'Purple', 'Navy', 'Blue', 'Teal', 'Green', 'Gold'],
  },
};
const NAME_KEY = 'solarpes-kids-name', COLOR_KEY = 'solarpes-kids-certcolor';
// 10 renk: f = kalın çerçeve, a = kesik çizgi ve isim rengi
const THEMES = [
  { f: '#ffc83d', a: '#ff8a3d' }, { f: '#ff8a3d', a: '#d9541c' }, { f: '#ef4b4b', a: '#b8282b' }, { f: '#ff6f91', a: '#d23c66' },
  { f: '#9b6bd6', a: '#6b3fb3' }, { f: '#26317a', a: '#3b4bc4' }, { f: '#5bb8f0', a: '#1d7fc2' }, { f: '#16a596', a: '#0c7a6e' },
  { f: '#8cc63f', a: '#4c8c18' }, { f: '#d4a73c', a: '#8f6a14' },
];
const CSS = `
.cert-box { margin-top: 28px; border-radius: 26px; padding: 22px 26px; display: grid; grid-template-columns: 72px 1fr auto; gap: 6px 20px; align-items: center;
  background: #fff; box-shadow: var(--shadow); border: 3px dashed #e2d6bf; }
.cert-box.open { border: 0; background: linear-gradient(120deg, #fff3c4, #ffe1cc); }
.cert-box .ico { width: 72px; height: 72px; grid-row: span 2; border-radius: 20px; display: grid; place-items: center; background: #f1ece0; }
.cert-box.open .ico { background: var(--yellow); }
.cert-box .ico svg { width: 42px; height: 42px; }
.cert-box h3 { font-size: 22px; font-weight: 900; }
.cert-box p { color: var(--ink2); }
.cert-box .act { grid-row: span 2; display: flex; gap: 10px; align-items: center; flex-wrap: wrap; justify-content: flex-end; }
.cert-box input { font: inherit; font-weight: 700; border: 2px solid var(--ink); border-radius: 999px; padding: 10px 16px; width: 210px; background: #fff; }
.cert-box .left { font-weight: 900; font-size: 28px; color: var(--orange); }
.cert-ov { position: fixed; inset: 0; z-index: 70; background: rgba(13, 18, 45, .6); display: grid; place-content: center; justify-items: center; gap: 16px; padding: 70px 20px 20px; animation: toastIn .3s; }
.cert { width: min(1100px, calc(100vw - 40px), calc((100vh - 170px) * 1.414)); aspect-ratio: 1.414; border-radius: 12px; overflow: hidden; background: #fff;
  box-shadow: 0 30px 60px -20px rgba(0, 0, 0, .55); display: grid; place-items: center; color: var(--ink2); font-weight: 800; }
.cert canvas { width: 100%; height: 100%; display: block; }
.cert-btns { position: fixed; top: 16px; right: 20px; display: flex; gap: 8px; z-index: 1; }
.cert-cols { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; padding: 10px 14px; border-radius: 999px; background: #fff; box-shadow: var(--shadow); }
.cert-cols button { width: 34px; height: 34px; border-radius: 50%; border: 3px solid #fff; background: var(--c); box-shadow: 0 0 0 2px var(--c2); padding: 0; transition: transform .15s; }
.cert-cols button:hover { transform: scale(1.12); }
.cert-cols button[aria-pressed="true"] { box-shadow: 0 0 0 3px var(--ink); transform: scale(1.12); }
@media (max-width: 700px) { .cert-box { grid-template-columns: 56px 1fr; } .cert-box .ico { width: 56px; height: 56px; grid-row: auto; } .cert-box p { grid-column: 1 / -1; } .cert-box .act { grid-column: 1 / -1; grid-row: auto; justify-content: flex-start; }
  .cert-cols { border-radius: 22px; gap: 8px; } .cert-cols button { width: 30px; height: 30px; } }
`;

export default function init(api) {
  const { t, $, icon, sticker } = api;
  api.addStrings(S);
  document.head.insertAdjacentHTML('beforeend', `<style data-feat="certificate">${CSS}</style>`);
  const box = document.createElement('div');
  box.className = 'cert-box';
  $('stickers').after(box);
  let items = [];

  function render(list = items) {
    items = list;
    const on = items.filter((x) => x.on).length, all = on === items.length && items.length > 0;
    box.classList.toggle('open', all);
    box.innerHTML = all
      ? `<span class="ico">${icon('trophy')}</span><h3>${t('ceOpenT')}</h3><div class="act">
          <input id="ceName" type="text" maxlength="40" autocomplete="off" placeholder="${t('ceName')}" aria-label="${t('ceName')}" value="${esc(localStorage.getItem(NAME_KEY) || '')}">
          <button class="btn" type="button" id="ceGo">${t('ceGo')}</button></div><p>${t('ceOpen')}</p>`
      : `<span class="ico">${icon('trophy', '#a89f8c')}</span><h3>${t('ceLockT')}</h3><div class="act"><span class="left">${items.length - on}</span><b>${t('ceLeft')}</b></div><p>${t('ceLock')}</p>`;
    if (all) {
      const inp = $('ceName');
      inp.oninput = () => localStorage.setItem(NAME_KEY, inp.value.trim());
      inp.onkeydown = (e) => { if (e.key === 'Enter') show(); };
      $('ceGo').onclick = show;
    }
  }
  const themeIx = () => { const n = +localStorage.getItem(COLOR_KEY); return n >= 0 && n < THEMES.length ? n : 0; };
  function show() {
    const name = ($('ceName')?.value || '').trim() || '…';
    const date = new Date().toLocaleDateString(api.lang === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    const names = t('ceCols');
    let ix = themeIx();
    const ov = document.createElement('div');
    ov.className = 'cert-ov';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', t('ceHead'));
    ov.innerHTML = `<div class="cert-btns"><button class="btn" type="button" data-p>${t('cePrint')}</button>
        <button class="btn-soft" type="button" data-x>${t('ceClose')}</button></div>
      <div class="cert" role="img" aria-label="${esc(`${t('ceHead')}: ${name}. ${body()} ${date}`)}">${t('ceMaking')}</div>
      <div class="cert-cols" role="group" aria-label="${t('ceColor')}">${THEMES.map((th, k) =>
        `<button type="button" data-c="${k}" style="--c:${th.f};--c2:${th.a}" aria-label="${names[k]}" title="${names[k]}" aria-pressed="${k === ix}"></button>`).join('')}</div>`;
    document.body.appendChild(ov);
    // ekrandaki önizleme, PDF'e giden aynı çizim: ikisi hep birebir aynı
    const certEl = ov.querySelector('.cert');
    let ready, seq = 0;
    const paint = () => {
      const my = ++seq;
      ready = drawCert(name === '…' ? '' : name, date, THEMES[ix]);
      ready.then((cv) => { if (my !== seq) return; certEl.textContent = ''; certEl.appendChild(cv); });
    };
    paint();
    ov.querySelectorAll('[data-c]').forEach((b) => {
      b.onclick = () => {
        ix = +b.dataset.c; localStorage.setItem(COLOR_KEY, ix);
        ov.querySelectorAll('[data-c]').forEach((x) => x.setAttribute('aria-pressed', x === b));
        paint();
      };
    });
    const close = () => { ov.remove(); document.removeEventListener('keydown', esc_); $('ceGo')?.focus(); };
    const esc_ = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc_);
    ov.querySelector('[data-x]').onclick = close;
    const dl = ov.querySelector('[data-p]');
    dl.onclick = async () => {
      if (dl.disabled) return;
      dl.disabled = true; dl.textContent = t('ceMaking');
      try { await download(name, date, await ready); } catch (e) { console.error(e); alert(t('ceFail')); }
      dl.disabled = false; dl.textContent = t('cePrint');
    };
    ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
    dl.focus();
  }
  /* --- çizim: sertifika bir tuvale çizilir; ekranda o tuval görünür, indirirken tek sayfalık A4 yatay PDF olur --- */
  const W = 2480, H = 1754;   // A4 yatay, ~212 dpi
  const img = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  const svgImg = (svg) => img('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" ')));
  let logoP = null;
  const picCache = new Map();   // çıkartma resimleri: renk değiştirirken yeniden yüklenmesin
  const pic = (ic) => { const k = ic.join('|'); if (!picCache.has(k)) picCache.set(k, svgImg(sticker(...ic)).catch(() => null)); return picCache.get(k); };
  // roundRect her tarayıcıda yok (eski Safari): yay ile çiz
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function wrap(ctx, text, maxW) {
    const out = []; let line = '';
    for (const w of text.split(' ')) { const tr = line ? line + ' ' + w : w; if (ctx.measureText(tr).width > maxW && line) { out.push(line); line = w; } else line = tr; }
    if (line) out.push(line);
    return out;
  }
  // sertifika metni: açık olan oyunlara göre kurulur (bir eklenti kapalıysa ondan söz edilmez)
  function body() {
    const F = api.FEATURES || {};
    const parts = ['topics', 'day', 'hunt', F.shadow !== false && 'shadow', F.lessons !== false && 'lessons'].filter(Boolean).map((k) => t('ceB_' + k));
    return `${parts.join(', ')} ${t('ceB_and')} ${t('ceB_end')}`;
  }
  // kalın renkli çerçeve + içte kesik çizgi, ortalı logo, başlık ve isim
  async function drawCert(name, date, th = THEMES[0]) {
    const css = (v, d) => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || d;
    const ink = css('--ink', '#1d2752'), ink2 = css('--ink2', '#48507a');
    const F = (w, s) => `${w} ${s}px Figtree, system-ui, sans-serif`;
    try { await Promise.all([document.fonts.load(F(900, 80)), document.fonts.load(F(600, 40)), document.fonts.load(F(800, 30))]); } catch { /* yedek yazı tipi */ }
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H);
    const m = 70, b = 44;
    c.fillStyle = '#fffdf6'; rr(c, m, m, W - 2 * m, H - 2 * m, 50); c.fill();
    c.strokeStyle = th.f; c.lineWidth = b; rr(c, m + b / 2, m + b / 2, W - 2 * m - b, H - 2 * m - b, 36); c.stroke();
    c.strokeStyle = th.a; c.lineWidth = 8; c.setLineDash([28, 18]);
    rr(c, m + b + 36, m + b + 36, W - 2 * (m + b + 36), H - 2 * (m + b + 36), 20); c.stroke(); c.setLineDash([]);
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    const cx = W / 2;
    // logo + üst yazı + başlık
    logoP ||= img('assets/img/logo.png').catch(() => null);
    const logo = await logoP;
    if (logo) c.drawImage(logo, cx - 70, 235, 140, 142);
    c.fillStyle = ink2; c.font = F(800, 40); c.fillText(t('ceFoot').toUpperCase(), cx, 445);
    c.fillStyle = ink; c.font = F(900, 96); c.fillText(t('ceHead'), cx, 575);
    c.fillStyle = ink2; c.font = F(600, 42); c.fillText(t('ceTo'), cx, 675);
    // isim: sığmazsa küçülür
    let ns = 140; c.font = F(900, ns);
    while (c.measureText(name).width > W - 760 && ns > 60) { ns -= 6; c.font = F(900, ns); }
    c.fillStyle = th.a; c.fillText(name, cx, 835);
    const uw = Math.max(W * 0.42, c.measureText(name).width + 120);
    c.fillStyle = ink; c.fillRect(cx - uw / 2, 872, uw, 7);
    // metin
    c.fillStyle = ink2; c.font = F(600, 42);
    const lines = wrap(c, body(), 1640);
    lines.forEach((ln, k) => c.fillText(ln, cx, 975 + k * 60));
    let y = 975 + (lines.length - 1) * 60 + 90;
    // kazanılanlar: "10 Konu · 6 Görev · …"
    const groups = [];
    for (const x of items) { const g = groups.find((q) => q.kind === x.kind); g ? g.n++ : groups.push({ kind: x.kind, n: 1 }); }
    c.fillStyle = ink; c.font = F(800, 34); c.fillText(groups.map((g) => `${g.n} ${g.kind}`).join('   ·   '), cx, y);
    y += 45;
    // çıkartmalar: en çok iki sıra
    const st = 84, gap = 12, per = Math.min(Math.max(1, Math.ceil(items.length / 2)), 18), rows = Math.ceil(items.length / per);
    const pics = await Promise.all(items.map((x) => pic(x.ic)));
    pics.forEach((p, k) => {
      if (!p) return;
      const r = Math.floor(k / per), inRow = r === rows - 1 ? items.length - r * per : per;
      const x0 = cx - (inRow * st + (inRow - 1) * gap) / 2;
      c.drawImage(p, x0 + (k - r * per) * (st + gap), y + r * (st + gap), st, st);
    });
    y += rows * (st + gap) + 80;
    c.fillStyle = ink2; c.font = F(800, 38);
    c.fillText(`${date}   ·   ${items.filter((x) => x.on).length} ${t('ceCount')}`, cx, Math.min(y, H - m - b - 90));
    return cv;
  }
  // tek JPEG görüntülü en küçük PDF (A4 yatay: 842 × 595 pt)
  function pdfFromJpeg(jpg, w, h) {
    const enc = new TextEncoder(), parts = [], offs = [];
    let len = 0;
    const put = (x) => { const u = typeof x === 'string' ? enc.encode(x) : x; parts.push(u); len += u.length; };
    const obj = (n, body) => { offs[n] = len; put(`${n} 0 obj\n`); body(); put('\nendobj\n'); };
    put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    const draw = 'q 842 0 0 595 0 0 cm /Im0 Do Q';
    obj(1, () => put('<< /Type /Catalog /Pages 2 0 R >>'));
    obj(2, () => put('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'));
    obj(3, () => put('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>'));
    obj(4, () => { put(`<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`); put(jpg); put('\nendstream'); });
    obj(5, () => put(`<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`));
    const xref = len;
    put('xref\n0 6\n0000000000 65535 f \n' + [1, 2, 3, 4, 5].map((n) => String(offs[n]).padStart(10, '0') + ' 00000 n \n').join(''));
    put(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(parts, { type: 'application/pdf' });
  }
  async function download(name, date, drawn) {
    const cv = drawn || await drawCert(name === '…' ? '' : name, date, THEMES[themeIx()]);
    const jpg = await new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.92)).then((bl) => bl.arrayBuffer()).then((ab) => new Uint8Array(ab));
    const blob = pdfFromJpeg(jpg, W, H);
    const safe = (name === '…' ? '' : name).replace(/ı/g, 'i').replace(/İ/g, 'I').normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-').toLowerCase();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${t('ceFile')}${safe ? '-' + safe : ''}.pdf`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  api.certDownload = download;
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  api.hook('album', render);
  render(api.albumItems());
}
