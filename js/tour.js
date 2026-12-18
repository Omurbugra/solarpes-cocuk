// Rehberli tur motoru: siteye özel hiçbir şey bilmez, başka bir sayfaya olduğu gibi kopyalanabilir.
//
//   import { startTour } from './tour.js';
//   startTour([
//     { title: 'Merhaba', text: 'Bu bir karşılama balonu.' },                       // hedefsiz: ortada balon
//     { el: '#menu', title: 'Menü', text: '…', place: 'bottom' },                    // bir öğeyi aydınlat
//     { el: () => document.querySelector('.pin'), text: '…', wait: 'click' },      // "sen dene": tıklanınca ilerler
//     { el: '#panel', text: '…', before: async () => { /* sekme aç, bekle */ } },
//   ], { labels: { next: 'İleri', back: 'Geri', done: 'Bitir', close: 'Kapat', tryIt: 'Sen dene!' }, onEnd() {} });
//
// Adım alanları: el (seçici | öğe döndüren fonksiyon), title, text (metin ya da fonksiyon), place ('auto'|'top'|'bottom'|'left'|'right'),
// before (async, adımdan önce), wait ('click'), delay (tıklamadan sonra bekleme, ms), pad, radius, skip (true dönerse adım atlanır).
// Görünüm CSS değişkenleriyle değişir: --tour-accent, --tour-ink, --tour-card, --tour-dim, --tour-font.

const CSS = `
.tour-root { position: fixed; inset: 0; z-index: 80; pointer-events: none; font-family: var(--tour-font, inherit); }
.tour-block { position: fixed; pointer-events: auto; background: transparent; }
.tour-hole { position: fixed; border-radius: 16px; box-shadow: 0 0 0 200vmax var(--tour-dim, rgba(29, 39, 82, .55)); pointer-events: none;
  transition: top .45s cubic-bezier(.3, 1.2, .4, 1), left .45s cubic-bezier(.3, 1.2, .4, 1), width .45s cubic-bezier(.3, 1.2, .4, 1), height .45s cubic-bezier(.3, 1.2, .4, 1), border-radius .3s; }
.tour-hole.tour-try-on::after { content: ''; position: absolute; inset: -6px; border-radius: inherit; border: 4px solid var(--tour-accent, #ffc83d); animation: tourRing 1.3s ease-out infinite; }
@keyframes tourRing { 0% { opacity: 1; transform: scale(.92); } 100% { opacity: 0; transform: scale(1.18); } }
.tour-tip { position: fixed; width: min(340px, calc(100vw - 24px)); background: var(--tour-card, #fff); color: var(--tour-ink, #1d2752); border-radius: 22px;
  box-shadow: 0 18px 40px -12px rgba(0, 0, 0, .45); pointer-events: auto; padding: 16px 18px 14px; transition: top .45s cubic-bezier(.3, 1.2, .4, 1), left .45s cubic-bezier(.3, 1.2, .4, 1); }
.tour-tip.tour-pop { animation: tourPop .45s cubic-bezier(.2, 1.5, .5, 1); }
@keyframes tourPop { from { opacity: 0; scale: .85; } }
.tour-tip .tour-arrow { position: absolute; width: 18px; height: 18px; background: inherit; rotate: 45deg; border-radius: 3px; }
.tour-tip .tour-head { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; padding-right: 30px; }
.tour-tip .tour-sun { width: 42px; height: 42px; flex: none; animation: tourBob 2.4s ease-in-out infinite; }
@keyframes tourBob { 50% { translate: 0 -3px; rotate: 8deg; } }
.tour-tip h3 { margin: 0; font-size: 20px; font-weight: 900; line-height: 1.15; }
.tour-tip p { margin: 0; font-size: 16px; line-height: 1.45; }
.tour-tip .tour-try { display: inline-block; margin-top: 8px; background: var(--tour-accent, #ffc83d); color: var(--tour-ink, #1d2752); font-weight: 800; font-size: 14px; border-radius: 999px; padding: 3px 12px; animation: tourBob 1.2s ease-in-out infinite; }
.tour-tip .tour-foot { display: flex; align-items: center; gap: 8px; margin-top: 12px; }
.tour-tip .tour-dots { display: flex; gap: 4px; margin-right: auto; flex-wrap: wrap; }
.tour-tip .tour-dots i { width: 7px; height: 7px; border-radius: 50%; background: rgba(0, 0, 0, .14); }
.tour-tip .tour-dots i.on { background: var(--tour-accent, #ffc83d); width: 18px; border-radius: 4px; }
.tour-tip button { font: inherit; cursor: pointer; border: 0; border-radius: 999px; font-weight: 800; font-size: 15px; padding: 9px 16px; min-height: 40px; }
.tour-tip .tour-back { background: rgba(0, 0, 0, .07); color: inherit; }
.tour-tip .tour-next { background: var(--tour-ink, #1d2752); color: #fff; }
.tour-tip .tour-x { position: absolute; top: 10px; right: 10px; width: 36px; height: 36px; padding: 0; background: rgba(0, 0, 0, .06); color: inherit; font-size: 20px; line-height: 1; }
.tour-tip.tour-docked { border-radius: 22px 22px 0 0; width: 100vw; left: 0 !important; transition: none; padding-bottom: max(14px, env(safe-area-inset-bottom)); }
.tour-tip.tour-docked.tour-up { border-radius: 0 0 22px 22px; }
@media (prefers-reduced-motion: reduce) { .tour-hole, .tour-tip { transition: none; } .tour-tip.tour-pop, .tour-tip .tour-sun, .tour-tip .tour-try, .tour-hole.tour-try-on::after { animation: none; } }
`;

const SUN = `<svg class="tour-sun" viewBox="0 0 64 64" aria-hidden="true"><g stroke="#ffb020" stroke-width="4" stroke-linecap="round">
<path d="M32 4v7M32 53v7M4 32h7M53 32h7M12 12l5 5M47 47l5 5M52 12l-5 5M17 47l-5 5"/></g>
<circle cx="32" cy="32" r="17" fill="#ffc83d"/><path d="M19 29h11l-1 5a5 5 0 0 1-9 0zM34 29h11l-1 5a5 5 0 0 1-9 0zM30 30h4" fill="#1d2752" stroke="#1d2752" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M26 40q6 5 12 0" fill="none" stroke="#1d2752" stroke-width="2.5" stroke-linecap="round"/></svg>`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const resolve = (x) => (typeof x === 'function' ? x() : x);
let current = null;

export function startTour(steps, opts = {}) {
  current?.stop(false);
  if (!document.querySelector('style[data-tour]')) document.head.insertAdjacentHTML('beforeend', `<style data-tour>${CSS}</style>`);
  const L = { next: 'Next', back: 'Back', done: 'Done', close: 'Close', tryIt: 'Try it!', ...opts.labels };
  const root = document.createElement('div');
  root.className = 'tour-root';
  root.innerHTML = '<div class="tour-hole"></div>' + '<div class="tour-block"></div>'.repeat(4) +
    `<div class="tour-tip" role="dialog" aria-modal="true" aria-live="polite" tabindex="-1"><i class="tour-arrow"></i><div class="tour-body"></div></div>`;
  document.body.appendChild(root);
  const hole = root.querySelector('.tour-hole'), tip = root.querySelector('.tour-tip'), body = root.querySelector('.tour-body'), arrow = root.querySelector('.tour-arrow');
  const blocks = [...root.querySelectorAll('.tour-block')];
  const prevFocus = document.activeElement;
  let i = -1, target = null, step = null, raf = 0, alive = true, token = 0, unclick = null, clips = [];
  // hedefi saran kaydırma kutuları (panel içi listeler gibi)
  function scrollers(el) {
    const out = [];
    for (let a = el.parentElement; a && a !== document.body && a !== document.documentElement; a = a.parentElement) {
      const o = getComputedStyle(a).overflowY;
      if ((o === 'auto' || o === 'scroll' || o === 'hidden') && a.scrollHeight > a.clientHeight + 2) out.push(a);
    }
    return out;
  }
  // önce iç kutuları kaydır: öğe kutunun içinde görünür olsun (sayfa kendisi kaydırılmaz)
  function revealInside(el, smooth) {
    for (const s of scrollers(el)) {
      if (getComputedStyle(s).overflowY === 'hidden') continue;
      const r = el.getBoundingClientRect(), c = s.getBoundingClientRect();
      if (r.top >= c.top + 4 && r.bottom <= c.bottom - 4) continue;
      const dy = r.height > c.height - 16 ? r.top - c.top - 8 : r.top - c.top - (c.height - r.height) / 2;
      s.scrollTo({ top: s.scrollTop + dy, behavior: smooth ? 'smooth' : 'auto' });
    }
  }

  const list = () => steps.filter((s) => !resolve(s.skip));
  function find(s) {
    const el = typeof s.el === 'function' ? s.el() : s.el ? document.querySelector(s.el) : null;
    return el && el.getClientRects().length ? el : null;
  }

  function rectOf() {
    const vw = innerWidth, vh = innerHeight;
    if (!target) return { x: vw / 2, y: vh / 2, w: 0, h: 0 };
    const r = target.getBoundingClientRect(), p = step.pad ?? 8;
    // ekrandan ya da kaydırma kutusundan taşan öğeyi görünen kısmına kırp
    let cx0 = 4, cy0 = 4, cx1 = vw - 4, cy1 = vh - 4;
    for (const s of clips) { const c = s.getBoundingClientRect(); cx0 = Math.max(cx0, c.left); cy0 = Math.max(cy0, c.top); cx1 = Math.min(cx1, c.right); cy1 = Math.min(cy1, c.bottom); }
    const x0 = Math.max(cx0, r.left - p), y0 = Math.max(cy0, r.top - p), x1 = Math.min(cx1, r.right + p), y1 = Math.min(cy1, r.bottom + p);
    return { x: x0, y: y0, w: Math.max(0, x1 - x0), h: Math.max(0, y1 - y0) };
  }

  function layout() {
    const vw = innerWidth, vh = innerHeight, R = rectOf();
    Object.assign(hole.style, { left: R.x + 'px', top: R.y + 'px', width: R.w + 'px', height: R.h + 'px', borderRadius: (step?.radius ?? 16) + 'px' });
    // hedefin dışındaki tıklamaları yut (hedefin kendisi kullanılabilir kalır)
    const B = [[0, 0, vw, R.y], [0, R.y + R.h, vw, vh - R.y - R.h], [0, R.y, R.x, R.h], [R.x + R.w, R.y, vw - R.x - R.w, R.h]];
    blocks.forEach((b, k) => Object.assign(b.style, { left: B[k][0] + 'px', top: B[k][1] + 'px', width: Math.max(0, B[k][2]) + 'px', height: Math.max(0, B[k][3]) + 'px' }));

    const tw = tip.offsetWidth, th = tip.offsetHeight, gap = 16, m = 12;
    const narrow = vw < 640;
    const room = { bottom: vh - (R.y + R.h) - gap, top: R.y - gap, right: vw - (R.x + R.w) - gap, left: R.x - gap };
    const fits = { bottom: room.bottom >= th + m, top: room.top >= th + m, right: room.right >= tw + m && !narrow, left: room.left >= tw + m && !narrow };
    let side = step?.place && step.place !== 'auto' && fits[step.place] ? step.place : null;
    if (!side && target) side = ['bottom', 'top', 'right', 'left'].sort((a, b) => room[b] - room[a]).find((s) => fits[s]) || null;
    if (!target) side = 'center';
    tip.classList.toggle('tour-docked', !side);
    tip.classList.remove('tour-up');
    let x, y;
    if (!side) {
      // yer yok: ekranın altına (hedef alttaysa üstüne) yaslan
      const upper = R.y + R.h / 2 > vh / 2;
      tip.classList.toggle('tour-up', upper);
      x = 0; y = upper ? 0 : vh - tip.offsetHeight;
      arrow.style.display = 'none';
    } else if (side === 'center') {
      x = (vw - tw) / 2; y = (vh - th) / 2;
      arrow.style.display = 'none';
    } else {
      const cx = R.x + R.w / 2, cy = R.y + R.h / 2;
      if (side === 'bottom' || side === 'top') { x = cx - tw / 2; y = side === 'bottom' ? R.y + R.h + gap : R.y - gap - th; }
      else { y = cy - th / 2; x = side === 'right' ? R.x + R.w + gap : R.x - gap - tw; }
      x = Math.max(m, Math.min(vw - tw - m, x)); y = Math.max(m, Math.min(vh - th - m, y));
      arrow.style.display = '';
      const ax = Math.max(18, Math.min(tw - 36, cx - x - 9)), ay = Math.max(18, Math.min(th - 36, cy - y - 9));
      Object.assign(arrow.style, side === 'bottom' ? { left: ax + 'px', top: '-8px' } : side === 'top' ? { left: ax + 'px', top: th - 10 + 'px' }
        : side === 'right' ? { left: '-8px', top: ay + 'px' } : { left: tw - 10 + 'px', top: ay + 'px' });
    }
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  }
  function loop() { if (!alive) return; layout(); raf = requestAnimationFrame(loop); }

  async function go(n) {
    const all = list();
    if (n < 0) return;
    if (n >= all.length) return stop(true);
    const my = ++token;
    unclick?.(); unclick = null;
    i = n; step = all[n];
    tip.style.visibility = 'hidden';
    try { await step.before?.(); } catch (e) { console.warn('tur adımı:', e); }
    if (my !== token || !alive) return;
    // hedef geç görünebilir (sekme değişimi, yükleme): kısa süre bekle
    target = find(step);
    for (let k = 0; !target && step.el && k < 20; k++) { await sleep(100); if (my !== token) return; target = find(step); }
    clips = [];
    if (target) {
      // açılış animasyonundaki öğe için ölçmeden önce kısa bekle; çoğu görünüyorsa sayfayı kaydırma
      await sleep(250);
      if (my !== token) return;
      clips = scrollers(target);
      if (clips.some((s) => getComputedStyle(s).overflowY !== 'hidden')) {
        revealInside(target, !calm());
        await sleep(calm() ? 50 : 450);
        if (my !== token) return;
      }
      const r = target.getBoundingClientRect();
      const seen = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / Math.max(1, Math.min(r.height, innerHeight));
      if (seen < 0.8) {
        target.scrollIntoView({ block: r.height > innerHeight * 0.7 ? 'start' : 'center', inline: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
        await sleep(calm() ? 50 : 550);
        if (my !== token) return;
      }
    }
    const last = n === all.length - 1, title = resolve(step.title), text = resolve(step.text);
    body.innerHTML = `<div class="tour-head">${SUN}${title ? `<h3>${title}</h3>` : ''}</div><p>${text}</p>` +
      (step.wait === 'click' && target ? `<span class="tour-try">${L.tryIt}</span>` : '') +
      `<div class="tour-foot"><span class="tour-dots" aria-label="${n + 1} / ${all.length}">${all.map((_, k) => `<i class="${k === n ? 'on' : ''}"></i>`).join('')}</span>` +
      (n > 0 ? `<button type="button" class="tour-back">${L.back}</button>` : '') +
      `<button type="button" class="tour-next">${last ? L.done : L.next}</button></div><button type="button" class="tour-x" aria-label="${L.close}">×</button>`;
    tip.setAttribute('aria-label', title || text);
    body.querySelector('.tour-next').onclick = () => go(i + 1);
    body.querySelector('.tour-back')?.addEventListener('click', () => go(i - 1));
    body.querySelector('.tour-x').onclick = () => stop(false);
    hole.classList.toggle('tour-try-on', step.wait === 'click' && !!target);
    if (step.wait === 'click' && target) {
      const el = target, h = () => { unclick?.(); unclick = null; setTimeout(() => { if (my === token) go(i + 1); }, step.delay ?? 700); };
      el.addEventListener('click', h, true);
      unclick = () => el.removeEventListener('click', h, true);
    }
    layout();
    tip.style.visibility = '';
    tip.classList.remove('tour-pop'); void tip.offsetWidth; tip.classList.add('tour-pop');
    tip.focus({ preventScroll: true });
  }

  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); stop(false); }
    else if (e.key === 'ArrowRight' && !e.target.closest?.('input, [role=slider]')) go(i + 1);
    else if (e.key === 'ArrowLeft' && !e.target.closest?.('input, [role=slider]')) go(i - 1);
  }
  function stop(finished) {
    if (!alive) return;
    alive = false; token++;
    cancelAnimationFrame(raf); unclick?.();
    document.removeEventListener('keydown', onKey, true);
    root.remove();
    if (current === ctl) current = null;
    prevFocus?.focus?.({ preventScroll: true });
    opts.onEnd?.(finished);
  }
  document.addEventListener('keydown', onKey, true);
  const ctl = { stop, next: () => go(i + 1), back: () => go(i - 1), get index() { return i; } };
  current = ctl;
  loop();
  go(0);
  return ctl;
}
