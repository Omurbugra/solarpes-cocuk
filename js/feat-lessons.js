// Eklenti: "Ders yolu": SolarPES ders kitapçıklarından 30 soruluk oyun tahtası.
// Solda kıvrımlı bir yol ve 30 durak (her dersin bölgesi kendi renginde ve süsleriyle), sağda tek tek sorular.
// Doğru cevapta piyon bir durak ilerler; yanlış cevapta ipucu gelir, tekrar denenir. Her bölge bitince bir çıkartma.
// Sorular js/quiz-data.js içinde. Kaldırmak için: features.js içinde lessons: false (ya da bu dosyayı sil).
import { REGIONS, QUESTIONS } from './quiz-data.js';

const S = {
  tr: {
    leTitle: 'Ders yolu',
    leLead: 'Yol boyunca 30 soruyu çöz, 7 çıkartma kazan!',
    leQ: 'Soru', leYes: 'Evet', leNo: 'Hayır',
    leRight: 'Doğru!', leWrong: 'Bir daha düşün…', leHint: 'İpucu',
    leNext: 'İleri', leNow: 'Sıradaki soruya dön', leReview: 'Bu soruyu çözdün',
    leRegion: 'Bölge tamam! Çıkartman albümde.', leStart: 'BAŞLA', leEnd: 'BİTİŞ',
    leDoneT: 'Yolu bitirdin!', leDone: '30 sorunun hepsini çözdün. Artık SolarPES derslerine hazırsın.',
    leAgain: 'Baştan oyna', leAgainAsk: 'Ders yolu baştan başlasın mı? (Çıkartmaların kalır.)',
    leCount: 'soru çözüldü', stLe: 'Ders yolu',
  },
  en: {
    leTitle: 'Lesson trail',
    leLead: 'Solve 30 questions along the trail and collect 7 stickers!',
    leQ: 'Question', leYes: 'Yes', leNo: 'No',
    leRight: 'Right!', leWrong: 'Think again…', leHint: 'Hint',
    leNext: 'Next', leNow: 'Back to the current question', leReview: 'You solved this one',
    leRegion: 'Region complete! Your sticker is in the album.', leStart: 'START', leEnd: 'FINISH',
    leDoneT: 'You finished the trail!', leDone: 'You solved all 30 questions. Now you are ready for the SolarPES lessons.',
    leAgain: 'Play again', leAgainAsk: 'Start the lesson trail again? (Your stickers stay.)',
    leCount: 'questions solved', stLe: 'Lesson trail',
  },
};

// Adalar ve duraklar aynı koordinat sistemini kullanır.
const colors = ['#ffb82e','#ff873e','#53b6ec','#88c93e','#19ad99','#ff7999','#7761cc'];
const tree = '<path stroke="#95532d" stroke-width="6" d="M0 0v-21"/><path fill="#168573" d="M-17-9L0-49 17-9Z"/><path fill="#43bb71" d="M-15-21L0-56 15-21Z"/><path fill="#97df56" d="M-11-34L0-58 11-34Z"/>';
const home = '<path fill="#fff7d0" d="M-23 0v-32L0-50 23-32V0Z"/><path fill="#e8a45b" d="M23 0v-32l27-5v30Z"/><path fill="#f57240" d="M-30-29L-2-55l31-4 27 24-27 6L0-47Z"/><path fill="#a73e37" d="M0-48l29 19 27-6-24 1Z"/><path fill="#2c6089" d="M-16-25h10v11h-10zm20 5h11V0H4zm26-6 12-2v11l-12 2Z"/>';
const panel = '<path stroke="#507190" stroke-width="6" d="M0 0v-20"/><g transform="skewX(-18)" stroke="#d4f6ff"><rect x="-38" y="-39" width="58" height="29" rx="2" fill="#265396" stroke-width="3"/><path d="M-24-39v29m15-29v29M6-39v29M-38-25h58"/></g>';
const peak = '<path fill="#66bfe8" d="M-52 0L0-70 49 0Z"/><path fill="#388ec8" d="M0-70L49 0H9Z"/><path fill="white" d="M-28-32L0-70 28-30 8-40 0-27-10-43Z"/>';
const flower = '<path stroke="#22845b" stroke-width="4" d="M0 0v-22"/><path fill="#fff" d="M0-31a8 8 0 1 1 9 10 8 8 0 1 1-9 9 8 8 0 1 1-9-9 8 8 0 1 1 9-10"/><circle cy="-21" r="7" fill="#ff9d26"/>';
const trophy = '<path fill="none" stroke="#e78e24" stroke-width="7" d="M-22-56H-38Q-36-31-12-30M22-56H38Q36-31 12-30"/><path fill="#ffbf18" d="M-26-64H26Q26-26 5-22V-10H18V0H-18V-10H-5V-22Q-26-26-26-64"/><path fill="#fff9b6" d="M0-60L5-51 16-50 8-42 10-32 0-37-10-32-8-42-16-50-5-51Z"/>';
const draw = (s,x,y,k=1) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
const scenery = [
  draw(tree,-45,0,.75)+draw(home,-22,-6,.76)+draw(home,21,0)+draw(tree,70,0,.8),
  draw(panel,-40,-5,.9)+draw(panel,14,0)+draw(tree,57,0,.76),
  draw(peak,29,0,.8)+draw(peak,-18,1)+draw(peak,-52,3,.52),
  draw(tree,-49,0,.87)+draw(tree,-20,-3,1.2)+draw(tree,13,0)+draw(flower,43,0)+draw(flower,-4,4,.67),
  '<ellipse fill="#22afd4" cy="-10" rx="70" ry="15"/><path fill="white" d="M-6-18v-43l-30 43Zm4 0v-34l25 34Z"/><path fill="#ef6343" d="M-42-16H29L17-6H-30Z"/>'+draw(tree,47,-9,.85),
  draw(home,-37,0,.77)+draw(home,24,0,.77)+draw(home,-6,2)+'<circle cx="-6" cy="-32" r="8" fill="white" stroke="#253a60" stroke-width="2"/><path stroke="#253a60" stroke-width="2" d="M-6-38v6h5"/>',
  draw(tree,-53,0,.7)+trophy+draw(tree,54,0,.85)
];
// Kıyılar birbirinden bağımsız, duraklar tek bir kesintisiz eğri üzerinde.
const points = [
  [65,558],[143,520],[226,540],[307,575],[397,563],
  [472,521],[545,487],[620,528],[731,563],
  [821,545],[890,484],[864,398],[783,365],
  [697,384],[610,363],[509,321],[426,345],
  [339,375],[251,355],[157,338],[77,293],
  [96,202],[181,172],[268,196],[355,201],[436,151],
  [513,104],[602,120],[684,163],[776,151]
];
const shores = [
  'M23 510 Q40 461 116 465 C181 472 184 417 267 441 S363 508 435 460 Q496 421 553 436 C595 439 666 479 654 540 Q643 601 563 587 C480 565 482 622 388 625 Q311 637 253 607 C170 560 147 625 76 611 Q9 602 23 510Z',
  'M580 328 C602 281 659 321 714 276 Q808 214 889 287 Q949 329 923 400 C909 442 965 494 896 551 Q855 602 749 608 C688 611 692 534 730 494 Q777 434 663 429 Q549 423 580 328Z',
  'M21 252 Q18 171 103 151 C160 140 151 60 247 56 S362 144 445 70 Q516 5 622 51 C692 76 705 27 798 43 Q942 49 926 139 C912 215 808 180 748 207 Q668 239 592 188 C536 151 485 176 472 222 Q469 243 520 270 Q562 314 500 363 Q447 389 379 404 Q313 420 249 391 C163 360 27 405 21 252Z'
];

// Her parçanın kübik Bézier eğrisini piyon da izler.
const curves = points.slice(1).map((end,i)=>{
  const start=points[i], prev=points[i-1] || start, next=points[i+2] || end;
  const c1=start.map((v,j)=>v+(end[j]-prev[j])/6);
  const c2=end.map((v,j)=>v-(next[j]-start[j])/6);
  return {
    path:`M${start}C${c1} ${c2} ${end}`,
    at(t){
      const u=1-t;
      return start.map((v,j)=>u**3*v+3*u*u*t*c1[j]+3*u*t*t*c2[j]+t**3*end[j]);
    }
  };
});
const KEY = 'solarpes-kids-path';
const CSS = `
.lessons.wrap { width:min(1680px, 100% - 4vw); padding: 76px 0 20px; }
.lessons .sec-head {max-width:none;grid-template-columns:1fr auto;align-items:center;gap:5px 20px}
.lessons .sec-head p:not(.lprog){grid-column:1}
.lessons .lprog {grid-area:1/2/3/3;font-weight:800;background:white;padding:12px 20px;border-radius:20px;box-shadow:var(--shadow)}
.lprog b {font-size:22px;color:#078172}
.lprog i {display:block;background:#e6eff0;border-radius:8px;height:10px;margin-top:7px;overflow:hidden}
.lprog i span {display:block;height:100%;background:#12ab93}
.trail {display:grid;grid-template-columns:1.72fr minmax(355px,1fr);gap:24px;align-items:start}
.board {background:linear-gradient(#81dcf5,#49cbdc 55%,#40b2e2);border-radius:32px;border:6px solid white;overflow:hidden;box-shadow:var(--shadow)}
.board svg {display:block;width:100%;height:auto}
.board .stop[tabindex] {cursor:pointer}
.board .stop:focus-visible .dot,.board .view .dot {stroke:#1d2752}
.board .ring {fill:none;stroke-width:4;animation:stopRing 1.8s ease-out infinite}
@keyframes stopRing {from{r:21px;opacity:.95}to{r:33px;opacity:0}}
.qslot {position:sticky;top:12px;min-width:0}

.qcard { position: sticky; top: 20px; border-radius: var(--r); background: var(--card); box-shadow: var(--shadow); overflow: hidden; }
.qcard .qhd { background: var(--c); color: var(--ct); padding: 16px 20px; display: flex; gap: 14px; align-items: center; }
.qcard .qhd .num { background: #fff; color: var(--ink); width: 44px; height: 44px; font-size: 19px; flex: none; }
.qcard .qhd small { display: block; font-size: 13px; font-weight: 800; opacity: .9; text-transform: uppercase; letter-spacing: .05em; }
.qcard .qhd b { font-size: 17px; line-height: 1.2; font-weight: 900; }
.qcard .qhd svg { width: 30px; height: 30px; margin-left: auto; flex: none; }
.qcard .qbd { padding: 20px 22px 22px; display: grid; gap: 16px; }
.qcard .qq { font-weight: 800; font-size: 20px; line-height: 1.35; }
.qcard .qopts { display: grid; gap: 10px; }
.qcard .qopts.yn { grid-template-columns: 1fr 1fr; }
.qcard .qopts button { border: 0; border-radius: 16px; padding: 13px 16px; font-weight: 800; font-size: 16px; text-align: left; background: #f1ece0; box-shadow: 0 3px 0 #d6cdb8; color: var(--ink); }
.qcard .qopts.yn button { text-align: center; }
.qcard .qopts button:hover { background: var(--yellow); }
.qcard .qopts button.no { background: #f6f3ec; color: #a8a090; box-shadow: none; text-decoration: line-through; pointer-events: none; animation: nudge .45s; }
.qcard .qopts button.ok { background: var(--lime); color: var(--ink); box-shadow: 0 3px 0 #6a9a2c; pointer-events: none; }
.qcard .qopts.solved button:not(.ok) { opacity: .45; pointer-events: none; }
.qcard .fb { border-radius: 16px; padding: 12px 16px; font-size: 15.5px; line-height: 1.45; }
.qcard .fb b { display: block; font-size: 15px; font-weight: 900; margin-bottom: 2px; }
.qcard .fb.ok { background: #e6f4d2; animation: fbIn .35s ease-out; }
@keyframes fbIn { from { translate: 0 10px; opacity: 0; } }
.qcard .fb.ok b { color: #3f6c14; }
.qcard .fb.no { background: #ffe8ee; }
.qcard .fb.no b { color: #c2185b; }
.qcard .fb.rg { background: #fff3c4; font-weight: 800; display: flex; gap: 10px; align-items: center; }
.qcard .fb.rg svg { width: 46px; height: 46px; flex: none; }
.qcard .qnav { display: flex; gap: 10px; justify-content: space-between; align-items: center; flex-wrap: wrap; }
.qcard .qnav .btn { margin-left: auto; }
.qcard .done-ic { width: 92px; height: 92px; margin: 0 auto; }
.qcard.fin .qbd { text-align: center; justify-items: center; }
.qopts.cue button { animation: tap .9s ease-out backwards; }
.qopts.cue button:nth-child(2) { animation-delay: .15s; } .qopts.cue button:nth-child(3) { animation-delay: .3s; }
.qcard {border:5px solid white;border-radius:28px}
.qcard .qhd {padding:18px;position:relative;isolation:isolate;min-height:124px;overflow:hidden;border-radius:22px;background:linear-gradient(135deg,color-mix(in srgb,var(--c) 50%,white),var(--c));color:var(--ink)}
.qcard.c-navy .qhd {color:white}
.qcard .qhd b {font-size:20px;display:block;margin-top:6px}
.qcard .qhd svg {width:32%;height:auto;align-self:end}
.qcard .qhd:before {content:"";position:absolute;right:-25px;bottom:-42px;width:46%;height:86px;border-radius:50%;background:#ffffff73;z-index:-1}
.qcard .qq {font-size:clamp(20px,2vw,25px);letter-spacing:-.02em}
.qcard .qbd {padding:22px 18px;gap:18px}
.qcard .qopts {gap:14px}
.qcard .qopts button {display:flex;align-items:center;gap:10px;padding:12px;background:#f8faff;box-shadow:0 4px #ced9ec;border:2px solid #dbe3f2;transition:transform .15s}
.qcard .qopts button span {display:grid;place-items:center;width:32px;height:32px;flex:none;border-radius:11px;background:#e4ebfc}
.qcard .yn button {justify-content:center;font-size:19px}
.qcard .yn button:first-child span {background:#bcf2da;color:#006752}
.qcard .yn button:last-child span {background:#ffd7df;color:#aa254b}
.qcard .qopts button:enabled:hover {background:#fff4cc;border-color:#ffbc30;transform:translateY(-2px)}
.qcard .qopts button:enabled:active {transform:translateY(3px)}
.qcard .qnav button {width:100%}
.islandMeter {display:flex;gap:6px;align-items:center;font-size:14px;font-weight:800;color:var(--ink2)}
.islandMeter i {height:9px;flex:1;background:#e9edf5;border-radius:10px}
.islandMeter i.hit {background:#13aa8e}
.islandMeter i.next {background:var(--c)}
@media(max-width:900px){
 .trail {grid-template-columns:1fr;gap:16px}
 .qslot {position:static}
 .lessons .sec-head {display:flex;flex-wrap:wrap;justify-content:space-between}
 .lessons .sec-head p:not(.lprog){order:3;font-size:16px}
 .lessons .lprog {font-size:13px;padding:6px 10px}
 .lessons .lprog b {font-size:16px}
 .board {width:100%;margin:auto;border-width:3px}
 .qcard .qhd {min-height:88px;padding:14px}
 .qcard .qhd svg {max-width:105px}
 .qcard .qbd {padding:16px 12px}
}
@media(prefers-reduced-motion:reduce){.board .ring{animation:none}}

`;

export default function init(api) {
  const { t, $, icon, sticker } = api;
  api.addStrings(S);
  document.head.insertAdjacentHTML('beforeend', `<style data-feat="lessons">${CSS}</style>`);
  for (const rg of REGIONS) api.addSticker({ id: 'x-ders-' + rg.key, icon: rg.icon, color: rg.color, name: () => rg[api.lang].st, kind: () => t('stLe') });
  api.stickerGo?.('x-ders-*', async () => sec.querySelector('.board') || sec);

  const N = QUESTIONS.length;
  let st = load();
  function load() { try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); return { n: Math.max(0, Math.min(N, o.n | 0)) }; } catch { return { n: 0 }; } }
  const save = () => localStorage.setItem(KEY, JSON.stringify({ n: st.n }));
  let view = st.n;            // kartta gösterilen soru
  let wrong = new Set();      // bu soruda elenen şıklar
  let just = null;            // az önce doğru cevaplanan soru: { i, region }
  let pawnL = Math.min(view,N-1);

  const sec = document.createElement('section');
  sec.className = 'lessons wrap';
  sec.id = 'dersler';
  $('album').before(sec);
  new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && api.cue?.(sec.querySelector('.qopts:not(.solved)'), 'cue', 2000)), { threshold: 0.3 }).observe(sec);

  /* ---------- tahta ---------- */
  function boardSvg() {
    const seas = shores.map((d,i)=>`
      <path d="${d}" transform="translate(0 9)" fill="#228bad" stroke="#adf6f7" stroke-width="16"/>
      <path d="${d}" transform="translate(0 7)" fill="#d08748" stroke="#f9bb67" stroke-width="10"/>
      <path d="${d}" fill="url(#terrain${i})" stroke="#fff1b7" stroke-width="10"/>`).join('');
    const landmarks = [[208,494,1.04],[541,448,.92],[798,329,1.25],[328,321,1.1],[135,277,.79],[258,144,1.2],[850,131,1.08]]
      .map(([x,y,s],i)=>draw(scenery[i],x,y,s)).join('');
    const plants = [[80,506,.56],[356,518,.72],[436,496,.52],[580,565,.55],[801,478,.8],[835,471,.48],[638,348,.53],[434,297,.71],[203,316,.52],[190,127,.51],[530,158,.49],[756,108,.69]]
      .map(([x,y,k],i)=>draw(i%3?tree:flower,x,y,k)).join('');
    const links = curves.map(({path},i)=>{
      if(i===7 || i===14) return `<path d="${path}" stroke="#874a30" stroke-width="27"/><path d="${path}" stroke="#ffcc83" stroke-width="31" stroke-dasharray="9 3"/>`;
      return `<path d="${path}" stroke="#d39e56" stroke-width="23" opacity=".65"/><path d="${path}" stroke="#fff0bc" stroke-width="19"/><path d="${path}" stroke="${i<st.n?'#10967e':'#ca974f'}" stroke-width="5" stroke-dasharray="7 7"/>`;
    }).join('');
    const stops = points.map(([x,y],i)=>{
      const done=i<st.n, cur=i===Math.min(view,N-1), c=colors[QUESTIONS[i].r];
      return `<g transform="translate(${x} ${y})" class="stop ${done?'done':cur?'cur':''} ${view===i?'view':''}" data-i="${i}" ${i<=st.n?'role="button" tabindex="0"':''} aria-label="${t('leQ')} ${i+1}">
        <circle cy="4" r="24" fill="#263858" opacity=".4"/>
        ${cur?'<circle class="ring" r="26" stroke="#ff7427"/>':''}
        <circle class="dot" r="23" fill="${done?'#087f70':cur?'#ffdc44':'white'}" stroke="${done?'white':c}" stroke-width="4"/>
        <text y="7" style="fill:${done?'white':'#21335e'}" font-size="22">${done&&!cur?'✓':i+1}</text></g>`;
    }).join('');
    return `<svg viewBox="0 0 960 650" text-anchor="middle" font-weight="900" fill="#1d2752" aria-label="${t('leTitle')}">
      <defs><pattern id="waterLines" width="108" height="77" patternUnits="userSpaceOnUse"><path d="M8 25q6 5 12 0t12 0M63 59h17m5 0h5" stroke="white" opacity=".45" stroke-width="3" fill="none" stroke-linecap="round"/></pattern></defs>
      <defs>
        <radialGradient id="trailSun" cx=".32" cy=".22" r=".8">
          <stop stop-color="#fff7a8"/><stop offset=".55" stop-color="#ffde39"/><stop offset="1" stop-color="#ffa62a"/>
        </radialGradient>
        ${[['#ffe282','#acdf61'],['#ddfbfe','#7edfc6'],['#a6e578','#62cf91']].map(([a,b],i)=>`<linearGradient id="terrain${i}" x2=".3" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('')}
      </defs>
      <rect width="960" height="650" fill="url(#waterLines)"/>
      ${draw('<circle r="47" fill="#fff9e7" stroke="#269bb8" stroke-width="4"/><circle r="39" fill="none" stroke="#dbc69c" stroke-dasharray="2 5" stroke-width="5"/><path fill="#35a8b7" d="M-35 0L0-9 35 0 0 9Z"/><g><path fill="#fc6353" d="M0-23L12 0H-12Z"/><path d="M0 37L12 0H-12Z"/><circle r="5" fill="white"/></g><text y="-26" font-size="14" stroke="#fff9e7" stroke-width="4" paint-order="stroke">'+(api.lang==="tr"?"K":"N")+'</text>',68,71,.89)}
      ${draw('<path fill="white" d="M-7-8v-71l-43 71Z"/><path fill="#ffcf49" d="M0-8v-52L36-8Z"/><path fill="#e95748" d="M-57-5H48L29 14H-39Z"/><path stroke="white" stroke-width="4" d="M-57 19h98M-24 27h40"/>',590,257,.77)}
      ${seas}${plants}${landmarks}<g fill="none">${links}</g>${stops}
      <g id="pawn" pointer-events="none">
        <ellipse class="sh" cy="-18" rx="13" ry="3" fill="#1d2752" opacity=".2"/>
        <g class="body" aria-hidden="true">
          <g transform="translate(0 -42)" stroke-linecap="round">
            ${Array.from({length:10},(_,k)=>`<path transform="rotate(${k*36})" d="M0 -22v-4" stroke="#fff" stroke-width="9"/><path transform="rotate(${k*36})" d="M0 -22v-4" stroke="#ff9624" stroke-width="5"/>`).join('')}
            <circle r="19" fill="url(#trailSun)" stroke="white" stroke-width="2.5"/>
            <path d="M-16-5H16M-14-5Q-14 5-8 4Q-3 4-2-5M2-5Q3 4 8 4Q14 5 14-5" stroke="#1d2752" stroke-width="2.5"/>
            <path d="M-11-2l2-1M5-2l2-1" stroke="#88dfff" stroke-width="2"/>
            <path d="M-5 8Q0 13 6 7" stroke="#663412" stroke-width="2.4" fill="none"/>
          </g>
        </g>
      </g>
    </svg>`;
  }
  function placePawn(l, lift = 0) {
    const g = sec.querySelector('#pawn');
    if (!g) return;
    const [x, y] = Number.isInteger(l) ? points[l] : curves[Math.floor(l)].at(l%1);
    g.querySelector('.body').setAttribute('transform', `translate(0 ${(-lift).toFixed(1)}) scale(1.06)`);
    g.querySelector('.sh').setAttribute('transform', `scale(${(1 - lift / 60).toFixed(2)})`);
    g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
  }
  let hopRaf = 0;
  function hop(from, to) {
    cancelAnimationFrame(hopRaf);
    if (api.calm?.() ?? matchMedia('(prefers-reduced-motion: reduce)').matches) { pawnL = to; placePawn(to); return; }
    const t0 = performance.now(), dur = 430;
    const stepF = (now) => {
      const k = Math.min(1, (now - t0) / dur), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      pawnL = from + (to - from) * e;
      placePawn(pawnL, Math.sin(Math.PI * k) * 26);
      if (k < 1) hopRaf = requestAnimationFrame(stepF); else pawnL = to;
    };
    hopRaf = requestAnimationFrame(stepF);
  }

  /* ---------- soru kartı ---------- */
  function cardHtml() {
    const L = api.lang;
    if (view >= N) {
      return `<div class="qcard fin c-yellow"><div class="qhd"><span class="num">★</span><div><small>${N} / ${N}</small><b>${t('leDoneT')}</b></div></div>
        <div class="qbd"><div class="done-ic">${sticker('trophy', 'yellow')}</div><p class="qq">${t('leDone')}</p>
          <button class="btn-soft" type="button" data-again>↺ ${t('leAgain')}</button></div></div>`;
    }
    const q = QUESTIONS[view], x = q[L], rg = REGIONS[q.r], solved = view < st.n;
    const opts = q.type === 'yn' ? [t('leYes'), t('leNo')] : x.o;
    const fb = solved
      ? `<div class="fb ok"><b>${view === just?.i ? t('leRight') : t('leReview')}</b>${x.why}</div>`
      : wrong.size ? `<div class="fb no"><b>${t('leWrong')}</b>${t('leHint')}: ${x.hint}</div>` : '';
    const regionDone = just && just.i === view && just.region;
    const nav = solved
      ? `<div class="qnav"><button class="btn" type="button" data-next>${view === st.n - 1 ? t('leNext') : t('leNow')} →</button></div>`
      : '';
    return `<div class="qcard c-${rg.color}"><div class="qhd"><div><small>${t('leQ')} ${view+1} / ${N}</small> <b>${rg[L].name}</b></div><svg viewBox="-80 -74 160 84" aria-hidden="true">${scenery[q.r]}</svg></div>
<div class="qbd"><div class="islandMeter">${QUESTIONS.map((z,j)=>z.r===q.r?`<i class="${j<st.n?'hit':j===st.n?'next':''}"></i>`:'').join('')}</div><p class="qq">${x.q}</p>
<div class="qopts ${q.type}${solved ? ' solved' : ''}">${opts.map((o, k) => `<button type="button" data-k="${k}" class="${solved && k === q.a ? 'ok' : wrong.has(k) ? 'no' : ''}" ${solved||wrong.has(k)?'disabled':''}><span aria-hidden="true">${q.type==='yn'?['✓','×'][k]:'ABC'[k]}</span>${o}</button>`).join('')}</div>
        <div aria-live="polite">${fb}${regionDone ? `<div class="fb rg" style="margin-top:10px">${sticker(rg.icon, rg.color)}<span>${t('leRegion')}</span></div>` : ''}</div>
        ${nav}</div></div>`;
  }
  function answer(k) {
    const q = QUESTIONS[view];
    if (view !== st.n) return;
    if (k !== q.a) { wrong.add(k); renderCard(); return; }
    const i = st.n;
    st.n++; save(); wrong = new Set();
    const last = !QUESTIONS.slice(i + 1).some((x) => x.r === q.r);
    just = { i, region: last };
    if (last) api.award('x-ders-' + REGIONS[q.r].key);
    render();

    sec.querySelector('[data-next]')?.focus({ preventScroll: true });
  }

  /* ---------- çizim ---------- */
  function renderCard() {
    const box = sec.querySelector('.qslot');
    box.innerHTML = cardHtml();
    box.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => answer(+b.dataset.k)));
    box.querySelector('[data-next]')?.addEventListener('click', () => { view = st.n; just = null; render(); sec.querySelector('.qopts button')?.focus({ preventScroll: true }); });
    box.querySelector('[data-again]')?.addEventListener('click', () => { if (confirm(t('leAgainAsk'))) restart(); });
  }
  function render() {
    sec.innerHTML = `<div class="sec-head"><h2>${t('leTitle')}</h2><p>${t('leLead')}</p>
      <p class="lprog"><b>${st.n}</b> / ${N} ${t('leCount')}<i><span style="width:${100*st.n/N}%"></span></i></p></div>
      <div class="trail"><div class="board">${boardSvg()}</div><div class="qslot"></div></div>`;
    renderCard();
    cancelAnimationFrame(hopRaf);
    const target = Math.min(view,N-1);
    if (target === pawnL + 1) {
      placePawn(pawnL);
      hop(pawnL,target);
    } else {
      pawnL = target;
      placePawn(target);
    }
    sec.querySelectorAll('.stop[tabindex]').forEach((g) => {
      const go = () => { view = +g.dataset.i; just = null; wrong = new Set(); render(); };
      g.addEventListener('click', go);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
  }
  function restart() { cancelAnimationFrame(hopRaf); st = { n: 0 }; save(); view = 0; just = null; wrong = new Set(); pawnL = 0; render(); }

  render();
  api.hook('lang', render);
  api.hook('reset', restart);
  // Yönetici paneli için: yolu n. soruya taşı (0 = baştan, N = hepsi çözüldü).
  const goTo = (n) => { cancelAnimationFrame(hopRaf); st = { n: Math.max(0, Math.min(N, n | 0)) }; save(); view = st.n; just = null; wrong = new Set(); pawnL = Math.min(view, N - 1); render(); };
  api.lessonsGo = goTo;
  api.lessonsN = () => [st.n, N];
  api.hook('win', () => goTo(N));
}

