// Eklenti: 4. sekme "Gölge dedektifi". Güneşi kaydır, gölgeleri incele, görevleri bitir.
// Kaldırmak için: features.js içinde shadow: false (ya da bu dosyayı sil).
const S = {
  tr: {
    shTab: 'Gölge dedektifi', shNav: 'Gölgeler',
    shLead: 'Güneşi saat ve mevsimle hareket ettir, evin gölgelerini incele. Bir görevde “Göster”e bas: kamera ipucunun olduğu yere gider. Sonra saati ve mevsimi doğru ayarlayarak görevi bitir.',
    shSun: 'Güneş', shHigh: 'yükseklik', shFrom: 'geliş yönü', shStick: '1 m’lik sopanın gölgesi', shBelow: 'Güneş ufkun altında: gölge yok.',
    shPanels: 'Panel başına üretim (kWp başına)', shSouth: 'Güney çatısı', shEast: 'Doğu (garaj)',
    shTasks: 'Gölge görevleri', shShow: 'Göster',
    dirs: ['kuzey', 'kuzeydoğu', 'doğu', 'güneydoğu', 'güney', 'güneybatı', 'batı', 'kuzeybatı'],
    g1: 'Yaz öğlesinde güney pencerelerine bak: saçak camı gölgeliyor mu?', g1ok: 'Evet! Tepedeki yaz güneşini saçak keser, ev serin kalır.',
    g2: 'Aynı pencerelere kış öğlesinde bak.', g2ok: 'Alçak kış güneşi saçağın altından girer ve evi bedavaya ısıtır.',
    g3: 'Sopanın gölgesini boyunun 6 katından uzun yap.', g3ok: 'Güneş ufka yaklaştıkça gölgeler uzar.',
    g4: 'Doğudaki garaj panellerinin güneydekilerden daha verimli çalıştığı saati bul.', g4ok: 'Sabah güneşi doğudan gelir; doğuya bakan paneller onu daha dik yakalar.',
    g5: 'Yaz akşamüstü batıdaki ağaçların gölgesini evin üstünde gör.', g5ok: 'Ağaçlar alçak akşam güneşini keser, ev serinler.',
    stSh: 'Gölge',
    n1: 'Saçak gölgesi', n2: 'Kış güneşi', n3: 'Uzun gölge', n4: 'Sabah panelleri', n5: 'Ağaç gölgesi',
  },
  en: {
    shTab: 'Shadow detective', shNav: 'Shadows',
    shLead: 'Move the sun with the time and the season, and study the shadows of the house. Press “Show” on a task: the camera goes to the clue. Then set the right time and season to finish it.',
    shSun: 'Sun', shHigh: 'height', shFrom: 'coming from', shStick: 'Shadow of a 1 m stick', shBelow: 'The sun is below the horizon: no shadows.',
    shPanels: 'Output per panel (per kWp)', shSouth: 'South roof', shEast: 'East (garage)',
    shTasks: 'Shadow tasks', shShow: 'Show',
    dirs: ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'],
    g1: 'Look at the south windows at summer noon: does the overhang shade the glass?', g1ok: 'Yes! The overhang blocks the high summer sun and the house stays cool.',
    g2: 'Look at the same windows at winter noon.', g2ok: 'The low winter sun slips under the overhang and warms the house for free.',
    g3: 'Make the stick’s shadow more than 6 times its height.', g3ok: 'The closer the sun is to the horizon, the longer the shadows.',
    g4: 'Find a time when the east garage panels work better than the south ones.', g4ok: 'The morning sun comes from the east, so east-facing panels catch it more squarely.',
    g5: 'On a summer afternoon, see the shadow of the west trees on the house.', g5ok: 'The trees block the low evening sun and the house cools down.',
    stSh: 'Shadow',
    n1: 'Overhang shade', n2: 'Winter sun', n3: 'Long shadow', n4: 'Morning panels', n5: 'Tree shade',
  },
};
const NOON = 12.8;
const TASKS = [
  { key: 'g1', icon: 'shade', color: 'orange', season: 'summer', h: 12.8, view: { target: [-4.5, 3.2, 2], dir: [-0.35, 0.22, 1], dist: 16 },
    ok: (x) => x.season === 'summer' && Math.abs(x.h - NOON) <= 1.5 },
  { key: 'g2', icon: 'window', color: 'sky', season: 'winter', h: 12.8, view: { target: [-4.5, 3.2, 2], dir: [-0.35, 0.22, 1], dist: 16 },
    ok: (x) => x.season === 'winter' && Math.abs(x.h - NOON) <= 2 },
  { key: 'g3', icon: 'clock', color: 'navy', season: 'winter', h: 9, view: { target: [-1, 0, 1], dir: [-0.4, 0.9, 0.7], dist: 38 },
    ok: (x) => x.el > 0.5 && 1 / Math.tan(x.el * Math.PI / 180) >= 6 },
  { key: 'g4', icon: 'panel', color: 'teal', season: 'equinox', h: 9, view: { target: [7, 4.5, -1], dir: [0.9, 0.55, 0.35], dist: 20 },
    ok: (x) => x.east > 0.05 && x.east > x.south * 1.02 },
  { key: 'g5', icon: 'tree', color: 'lime', season: 'summer', h: 15, view: { target: [-7, 3, -1], dir: [-0.6, 0.6, 0.8], dist: 26 },
    ok: (x) => x.season === 'summer' && x.h >= 16.5 && x.h <= 19.5 && x.el > 2 },
];
const CSS = `
.sh-sun { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.sh-sun div { background: #fff3e6; border-radius: 14px; padding: 8px 12px; }
.sh-sun small { display: block; font-size: 12px; font-weight: 800; color: var(--ink2); }
.sh-sun b { font-size: 19px; font-weight: 900; }
.sh-sun .wide { grid-column: 1 / -1; display: flex; align-items: center; gap: 12px; }
.sh-stick { flex: 1; height: 26px; position: relative; }
.sh-stick i { position: absolute; left: 0; bottom: 4px; width: 4px; height: 20px; background: var(--ink); border-radius: 2px; }
.sh-stick s { position: absolute; left: 4px; bottom: 4px; height: 5px; border-radius: 3px; background: rgba(29, 39, 82, .35); max-width: calc(100% - 4px); transition: width .2s; }
.sh-pv { display: grid; gap: 6px; }
.sh-pv div { display: grid; grid-template-columns: 110px 1fr 54px; gap: 8px; align-items: center; font-size: 13px; font-weight: 700; }
.sh-pv .bar { height: 12px; border-radius: 6px; background: #eee6d5; overflow: hidden; }
.sh-pv .bar i { display: block; height: 100%; background: var(--yellow); transition: width .2s; }
.sh-tasks { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.sh-tasks li { display: grid; grid-template-columns: 30px 1fr auto; gap: 10px; align-items: start; padding: 10px 12px; border-radius: 14px; background: #f8f4ea; font-size: 15px; font-weight: 600; }
.sh-tasks li.sel { box-shadow: inset 0 0 0 2px var(--orange); }
.sh-tasks li.ok { background: #eaf6da; }
.sh-tasks .ck { width: 28px; height: 28px; border-radius: 50%; border: 3px solid #d9cfb9; display: grid; place-items: center; font-weight: 900; }
.sh-tasks li.ok .ck { background: var(--lime); border-color: var(--lime); }
.sh-tasks small { display: block; color: #3f6c14; font-weight: 700; }
.sh-tasks button { border: 0; border-radius: 999px; padding: 6px 12px; font-weight: 800; font-size: 13px; background: var(--ink); color: #fff; }
.sh-tasks li.flash { animation: flash .8s; }
`;

export default function init(api) {
  const { t, $, icon, sticker, THREE, D2R } = api;
  api.addStrings(S);
  document.head.insertAdjacentHTML('beforeend', `<style data-feat="shadow">${CSS}</style>`);
  for (const g of TASKS) api.addSticker({ id: 'x-sh-' + g.key, icon: g.icon, color: g.color, name: () => t('n' + g.key.slice(1)), kind: () => t('stSh') });
  api.stickerGo?.('x-sh-*', async (id, { toStage, wait }) => { await toStage('shadow'); await wait(150); return $(id.slice(2)); });

  // sekme ve gezinme bağlantısı
  const tab = document.createElement('button');
  tab.setAttribute('role', 'tab');
  tab.className = 'tab c-orange';
  tab.dataset.mode = 'shadow';
  tab.setAttribute('aria-selected', 'false');
  tab.innerHTML = `<span class="num">4</span><span data-i18n="shTab">${t('shTab')}</span>`;
  document.querySelector('.tabs .prog').before(tab);
  const nav = document.createElement('a');
  nav.href = '#kesfet'; nav.dataset.mode = 'shadow'; nav.dataset.i18n = 'shNav'; nav.textContent = t('shNav');
  document.querySelector('.nav a[href="#album"]')?.before(nav);

  const st = { h: 13, season: 'summer', sel: null };
  const SEAS = ['summer', 'equinox', 'winter'];
  function panelHTML() {
    const p = api.panel;
    p.className = 'panel';
    p.innerHTML = api.band('orange', 'shade', t('shTab'), '') + `<div class="pbody c-orange">
      <p>${t('shLead')}</p>
      <div class="clock"><b id="shClock"></b></div>
      <div><input class="slider" id="shSlider" type="range" min="4" max="21" step="0.25" aria-label="${t('shTab')}">
        <div class="ticks"><span>04</span><span>08</span><span>12</span><span>16</span><span>20</span></div></div>
      <div class="row"><div class="seg" role="group">${SEAS.map((s) => `<button type="button" data-ss="${s}">${t(s)}</button>`).join('')}</div></div>
      <div class="sh-sun">
        <div><small>${t('shSun')} · ${t('shHigh')}</small><b id="shEl"></b></div>
        <div><small>${t('shSun')} · ${t('shFrom')}</small><b id="shAz"></b></div>
        <div class="wide"><span><small>${t('shStick')}</small><b id="shLen"></b></span><span class="sh-stick"><i></i><s id="shBar"></s></span></div>
      </div>
      <div><h4>${t('shPanels')}</h4><div class="sh-pv">
        <div><span>${t('shSouth')}</span><span class="bar"><i id="shPS"></i></span><b id="shVS"></b></div>
        <div><span>${t('shEast')}</span><span class="bar"><i id="shPE"></i></span><b id="shVE"></b></div></div></div>
      <div><h4>${t('shTasks')}</h4><ul class="sh-tasks">${TASKS.map((g) => `<li id="sh-${g.key}"><span class="ck"></span>
        <span>${t(g.key)}<small></small></span><button type="button" data-g="${g.key}">${t('shShow')}</button></li>`).join('')}</ul></div>
    </div>`;
    const sl = $('shSlider');
    sl.value = st.h;
    sl.oninput = () => { st.h = +sl.value; update(); };
    p.querySelectorAll('[data-ss]').forEach((b) => (b.onclick = () => { st.season = b.dataset.ss; update(); }));
    p.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => {
      const g = TASKS.find((x) => x.key === b.dataset.g);
      st.sel = g.key;
      api.setView(g.view);
      update();
    }));
    update();
    setTimeout(() => api.demoRange?.($('shSlider'), 0.12), 700);
  }
  function update() {
    if (api.mode !== 'shadow') return;
    const s = api.applySun(st.h, st.season), elD = s.el / D2R;
    const parts = api.pvParts(st.h, st.season, 'sun');
    const south = parts[0] / api.ARRAYS[0].kwp, east = parts[1] / api.ARRAYS[1].kwp;
    $('shClock').textContent = api.hhmm(st.h);
    if (+$('shSlider').value !== st.h) $('shSlider').value = st.h;
    api.panel.querySelectorAll('[data-ss]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.ss === st.season));
    $('shEl').textContent = elD > 0 ? `${Math.round(elD)}°` : '—';
    $('shAz').textContent = elD > 0 ? S[api.lang].dirs[Math.round((((s.az / D2R) % 360) + 360) % 360 / 45) % 8] : '—';
    const len = elD > 0.3 ? 1 / Math.tan(s.el) : Infinity;
    $('shLen').textContent = elD > 0.3 ? `${api.fmt(Math.min(len, 99))} m` : t('shBelow');
    $('shBar').style.width = elD > 0.3 ? Math.min(100, len * 12) + '%' : '0';
    $('shPS').style.width = Math.min(100, south * 100) + '%';
    $('shPE').style.width = Math.min(100, east * 100) + '%';
    $('shVS').textContent = api.fmt(south) + ' kW';
    $('shVE').textContent = api.fmt(east) + ' kW';
    const x = { h: st.h, season: st.season, el: elD, south, east };
    for (const g of TASKS) {
      const id = 'x-sh-' + g.key, li = $('sh-' + g.key);
      if (st.sel === g.key && g.ok(x) && !api.has(id)) { api.award(id); li?.classList.add('flash'); }
      if (!li) continue;
      li.classList.toggle('ok', api.has(id));
      li.classList.toggle('sel', st.sel === g.key);
      li.querySelector('.ck').textContent = api.has(id) ? '✓' : '';
      li.querySelector('small').textContent = api.has(id) ? t(g.key + 'ok') : '';
    }
  }
  api.addMode('shadow', { panel: panelHTML, enter: () => { st.sel = null; } });
  api.hook('lang', () => { tab.querySelector('[data-i18n]').textContent = t('shTab'); });
}
