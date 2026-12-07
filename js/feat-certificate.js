// Eklenti: albüm tamamlanınca isimli "Enerji Dedektifi" sertifikası (yazdırılabilir).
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
    ceBody: 'güneşli evi baştan sona keşfetti, enerjinin yolunu izledi, ısı kaçaklarını buldu ve albümündeki bütün çıkartmaları topladı.',
    ceCount: 'çıkartma',
    cePrint: 'Yazdır', ceClose: 'Kapat',
    ceFoot: 'SolarPES · Güneşli Ev',
  },
  en: {
    ceLockT: 'Your certificate is waiting',
    ceLock: 'Collect every sticker in the album to unlock your own “Energy Detective” certificate.',
    ceLeft: 'stickers to go',
    ceOpenT: 'Album complete!',
    ceOpen: 'You collected every sticker. Type your name and get your certificate.',
    ceName: 'Your name', ceGo: 'Show my certificate',
    ceHead: 'Energy Detective Certificate',
    ceBody: 'explored the sunny house from top to bottom, followed the energy, found the heat leaks and collected every sticker in the album.',
    ceCount: 'stickers',
    cePrint: 'Print', ceClose: 'Close',
    ceFoot: 'SolarPES · Sunny House',
  },
};
const NAME_KEY = 'solarpes-kids-name';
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
.cert-ov { position: fixed; inset: 0; z-index: 70; background: rgba(13, 18, 45, .6); display: grid; place-items: center; padding: 70px 20px 20px; animation: toastIn .3s; }
.cert { position: relative; width: min(820px, 100%, calc((100vh - 90px) * 1.414)); aspect-ratio: 1.414; background: #fffdf6; border-radius: 18px; padding: 5% 7%;
  display: grid; align-content: center; justify-items: center; text-align: center; gap: 2.2%;
  box-shadow: 0 30px 60px -20px rgba(0, 0, 0, .5); border: 14px solid var(--yellow); outline: 3px dashed var(--orange); outline-offset: -26px; }
.cert .kick { margin: 0; }
.cert h2 { font-size: clamp(22px, 4vw, 40px); font-weight: 900; }
.cert .nm { font-size: clamp(26px, 5.4vw, 56px); font-weight: 900; color: var(--orange); border-bottom: 3px solid var(--ink); padding: 0 24px 4px; min-width: 50%; }
.cert p { max-width: 34em; font-size: clamp(14px, 1.8vw, 18px); color: var(--ink2); }
.cert .row { display: flex; gap: 6px; justify-content: center; flex-wrap: wrap; max-width: 92%; }
.cert .row .st { width: clamp(22px, 3.4vw, 34px); height: clamp(22px, 3.4vw, 34px); }
.cert .meta { display: flex; gap: 24px; font-weight: 800; font-size: 14px; color: var(--ink2); }
.cert-btns { position: fixed; top: 16px; right: 20px; display: flex; gap: 8px; z-index: 1; }
@media print {
  @page { size: A4 landscape; margin: 10mm; }
  body > *:not(.cert-ov) { display: none !important; }
  .cert-ov { position: static; background: none; padding: 0; animation: none; }
  .cert { width: 100%; box-shadow: none; }
  .cert-btns { display: none; }
}
@media (max-width: 700px) { .cert-box { grid-template-columns: 56px 1fr; } .cert-box .ico { width: 56px; height: 56px; } .cert-box .act { grid-column: 1 / -1; grid-row: auto; justify-content: flex-start; } }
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
  function show() {
    const name = ($('ceName')?.value || '').trim() || '…';
    const date = new Date().toLocaleDateString(api.lang === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    const ov = document.createElement('div');
    ov.className = 'cert-ov';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', t('ceHead'));
    ov.innerHTML = `<div class="cert"><div class="cert-btns"><button class="btn" type="button" data-p>${t('cePrint')}</button>
        <button class="btn-soft" type="button" data-x>${t('ceClose')}</button></div>
      <p class="kick">${t('ceFoot')}</p><h2>${t('ceHead')}</h2><div class="nm">${esc(name)}</div><p>${t('ceBody')}</p>
      <div class="row">${items.map((x) => sticker(...x.ic)).join('')}</div>
      <div class="meta"><span>${date}</span><span>${items.length} ${t('ceCount')}</span></div></div>`;
    document.body.appendChild(ov);
    const close = () => { ov.remove(); document.removeEventListener('keydown', esc_); $('ceGo')?.focus(); };
    const esc_ = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc_);
    ov.querySelector('[data-x]').onclick = close;
    ov.querySelector('[data-p]').onclick = () => print();
    ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
    ov.querySelector('[data-p]').focus();
  }
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  api.hook('album', render);
  render(api.albumItems());
}
