// Eklenti: "Kendi gününü kur" meydan okumaları (Bir gün paneli).
// Kaldırmak için: features.js içinde challenges: false (ya da bu dosyayı sil).
const S = {
  tr: {
    chTitle: 'Kendi gününü kur',
    chLead: 'Bir meydan okuma seç. Mevsim ve hava ayarlanır; cihazları öyle yerleştir ki şebekeden olabildiğince az elektrik al. 2 güneş toplarsan çıkartma senin!',
    chStart: 'Başla', chStop: 'Bitir', chActive: 'Şu an oynanıyor',
    chGrid: 'Şebekeden', chBase: 'alışılmış plan', chBest: 'en iyi plan',
    chWrongSet: 'Bu meydan okuma için mevsim ve hava değişmemeli. “Başla”ya yeniden bas.',
    chAllOn: 'Bütün cihazlar açık olmalı.',
    chCarBy: 'Araba saat 17:00’ye kadar dolmuş olmalı.',
    chWin: 'Harika plan! Çıkartmayı kazandın.',
    c1: 'Yaz şampiyonu', c1d: 'Güneşli bir yaz günü. Dört cihazın hepsi çalışacak.',
    c2: 'Okul servisi', c2d: 'Parçalı bulutlu bir bahar günü. Araba saat 17:00’de yola çıkacak, o saate kadar dolmalı.',
    c3: 'Kış kahramanı', c3d: 'Açık ama soğuk bir kış günü. Güneş alçakta ve erken batıyor; ısı pompası çok çalışıyor. Her kilovatsaat önemli!',
    stCh: 'Meydan okuma',
  },
  en: {
    chTitle: 'Build your own day',
    chLead: 'Pick a challenge. The season and weather are set for you; place the appliances so the house takes as little as possible from the grid. Collect 2 suns to win the sticker!',
    chStart: 'Start', chStop: 'Finish', chActive: 'Playing now',
    chGrid: 'From the grid', chBase: 'usual plan', chBest: 'best plan',
    chWrongSet: 'Keep the season and weather for this challenge. Press “Start” again.',
    chAllOn: 'All appliances must be on.',
    chCarBy: 'The car must be full by 17:00.',
    chWin: 'Great plan! You won the sticker.',
    c1: 'Summer champion', c1d: 'A sunny summer day. All four appliances will run.',
    c2: 'School run', c2d: 'A partly cloudy spring day. The car leaves at 17:00, so it must be full by then.',
    c3: 'Winter hero', c3d: 'A clear but cold winter day. The sun is low and sets early, and the heat pump works hard. Every kilowatt-hour counts!',
    stCh: 'Challenge',
  },
};
const CH = [
  { key: 'c1', season: 'summer', weather: 'sun', allOn: true, icon: 'sun', color: 'yellow' },
  { key: 'c2', season: 'equinox', weather: 'part', carBy: 17, icon: 'car', color: 'teal' },
  { key: 'c3', season: 'winter', weather: 'sun', allOn: true, icon: 'trophy', color: 'sky' },
];
const CSS = `
.chal { display: grid; gap: 8px; }
.chal .cc { border-radius: 16px; background: #f8f4ea; padding: 10px 12px; display: grid; grid-template-columns: 40px 1fr auto; gap: 4px 10px; align-items: center; }
.chal .cc.on { background: #fff6dc; box-shadow: inset 0 0 0 2px var(--yellow); }
.chal .cc .st { width: 40px; height: 40px; grid-row: span 2; }
.chal .cc.lock .st { filter: grayscale(1); opacity: .35; }
.chal .cc b { font-size: 15px; }
.chal .cc p { font-size: 13px !important; color: var(--ink2); grid-column: 2 / 4; line-height: 1.35; }
.chal .cc .go { border: 0; border-radius: 999px; padding: 6px 14px; font-weight: 800; font-size: 13px; background: var(--ink); color: #fff; grid-row: 1; grid-column: 3; }
.chal .cc.on .go { background: #f1ece0; color: var(--ink); }
.chal .live { grid-column: 1 / -1; display: grid; gap: 6px; margin-top: 4px; }
.chal .suns { display: flex; gap: 4px; }
.chal .suns i { width: 26px; height: 26px; border-radius: 50%; background: #e7dfcd; display: grid; place-items: center; transition: background .3s, transform .3s; }
.chal .suns i.on { background: var(--yellow); transform: scale(1.08); }
.chal .suns svg { width: 18px; height: 18px; }
.chal .nums { font-size: 13px; font-weight: 700; color: var(--ink2); }
.chal .nums b { color: var(--ink); font-size: 15px; }
.chal .warn { font-size: 13px; font-weight: 800; color: #c2185b; }
.chal .ok { font-size: 13px; font-weight: 800; color: #3f6c14; }
`;

export default function init(api) {
  const { t, $, icon, sticker, DEVICES, DEV_DEFAULT, day } = api;
  api.addStrings(S);
  document.head.insertAdjacentHTML('beforeend', `<style data-feat="challenges">${CSS}</style>`);
  for (const c of CH) api.addSticker({ id: 'x-ch-' + c.key, icon: c.icon, color: c.color, name: () => t(c.key), kind: () => t('stCh') });
  api.stickerGo?.('x-ch-*', async (id, { toStage, wait }) => { api.dayTab('plan'); await toStage('day'); await wait(200); return $('chal')?.querySelector('[data-c="' + id.slice(5) + '"]') || $('chal'); });

  let active = null;
  const best = {};
  const base = (c) => api.simRun({ season: c.season, weather: c.weather, dev: DEV_DEFAULT, off: {} }).tot.imp;
  // En iyi plan: cihaz başlangıçlarını sırayla iyileştir (koordinat iniş), yarım saat adımla.
  function bestOf(c) {
    if (best[c.key] != null) return best[c.key];
    const dev = { ...DEV_DEFAULT };
    const lim = (d) => (d.key === 'car' && c.carBy ? c.carBy - d.dur : 24 - d.dur);
    for (const d of DEVICES) dev[d.key] = Math.min(dev[d.key], lim(d));
    let cur = api.simRun({ season: c.season, weather: c.weather, dev, off: {} }).tot.imp;
    for (let pass = 0; pass < 3; pass++) {
      for (const d of DEVICES) {
        for (let h = 0; h <= lim(d) + 1e-6; h += 0.5) {
          const v = api.simRun({ season: c.season, weather: c.weather, dev: { ...dev, [d.key]: h }, off: {} }).tot.imp;
          if (v < cur - 1e-6) { cur = v; dev[d.key] = h; }
        }
      }
    }
    return (best[c.key] = cur);
  }
  function check(c, sm) {
    if (day.season !== c.season || day.weather !== c.weather) return { err: t('chWrongSet') };
    if (c.allOn && DEVICES.some((d) => day.off[d.key])) return { err: t('chAllOn') };
    if (c.carBy && (day.off.car || day.dev.car + 2.5 > c.carBy + 1e-6)) return { err: t('chCarBy') };
    const b = base(c), bb = bestOf(c), imp = sm.tot.imp;
    const r = b - bb > 0.3 ? (b - imp) / (b - bb) : 0;   // planla iyileşme yoksa çıkartma da yok
    const suns = r >= 0.85 ? 3 : r >= 0.5 ? 2 : r >= 0.2 ? 1 : 0;
    return { suns, imp, b, bb };
  }
  const html = () => `<div><h4>${t('chTitle')}</h4><p class="lbl-sm" style="margin-bottom:8px">${t('chLead')}</p><div class="chal" id="chal">${cards()}</div></div>`;
  function cards() {
    return CH.map((c) => {
      const won = api.has('x-ch-' + c.key), on = active === c.key;
      return `<div class="cc ${on ? 'on' : ''} ${won ? '' : 'lock'}" data-c="${c.key}">${sticker(c.icon, c.color)}
        <b>${t(c.key)}</b><button type="button" class="go" data-go="${c.key}">${on ? t('chStop') : t('chStart')}</button>
        <p>${t(c.key + 'd')}</p>${on ? `<div class="live" id="chLive"></div>` : ''}</div>`;
    }).join('');
  }
  function bind() {
    const box = $('chal');
    if (!box) return;
    box.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => {
      const c = CH.find((x) => x.key === b.dataset.go);
      if (active === c.key) { active = null; box.innerHTML = cards(); bind(); return; }
      active = c.key;
      day.dev = { ...DEV_DEFAULT };
      day.off = {};
      box.innerHTML = cards(); bind();
      api.setSeason(c.season, c.weather);
    }));
  }
  function update(s, sm) {
    const live = $('chLive');
    if (!live || !active) return;
    const c = CH.find((x) => x.key === active), r = check(c, sm);
    const sunsHTML = (n) => `<div class="suns">${[0, 1, 2].map((i) => `<i class="${i < n ? 'on' : ''}">${icon('sun')}</i>`).join('')}</div>`;
    if (r.err) { live.innerHTML = sunsHTML(0) + `<span class="warn">${r.err}</span>`; return; }
    const kwh = t('kwh');
    live.innerHTML = sunsHTML(r.suns) +
      `<span class="nums">${t('chGrid')}: <b>${api.fmt(r.imp)} ${kwh}</b> · ${t('chBase')} ${api.fmt(r.b)} · ${t('chBest')} ${api.fmt(r.bb)}</span>` +
      (r.suns >= 2 ? `<span class="ok">${t('chWin')}</span>` : '');
    if (r.suns >= 2 && !api.has('x-ch-' + c.key)) {
      api.award('x-ch-' + c.key);
      const card = $('chal')?.querySelector(`[data-c="${c.key}"]`);
      card?.classList.remove('lock');
    }
  }
  api.hook('dayPanel', html);
  api.hook('dayBind', bind);
  api.hook('dayUpdate', update);
}
