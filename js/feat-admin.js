// Eklenti: gizli yönetici paneli. Adresin sonuna #admin yazınca açılır (ör. …/solarpes-cocuk/#admin).
// Şifre yalnızca meraklıları caydırır: site statik olduğu için gerçek bir güvenlik değildir.
// Şifreyi değiştirmek için: yeni şifrenin SHA-256 özetini PASS_HASH'e yaz.
//   PowerShell:  $b=[Text.Encoding]::UTF8.GetBytes('yeni-sifre'); ([Security.Cryptography.SHA256]::Create().ComputeHash($b) | % { $_.ToString('x2') }) -join ''
const PASS_HASH = '657bca7e757fdc6cccb665614ccbe9b3b5d105f9b99866745c0a9bdf989a0688'; // "gunes-admin"
const OK_KEY = 'solarpes-kids-admin';   // sessionStorage: sekme kapanana kadar şifre sorma

const CSS = `
.adm-ov { position: fixed; inset: 0; z-index: 90; background: rgba(29, 39, 82, .55); display: flex; padding: 16px; overflow: auto; }
.adm { margin: auto; width: min(560px, 100%); background: var(--card); border-radius: var(--r); box-shadow: var(--shadow); overflow: hidden; }
.adm .band { position: static; }
.adm .abody { padding: 18px 22px 22px; display: grid; gap: 16px; }
.adm h4 { margin: 0 0 8px; font-size: 13px; letter-spacing: .06em; text-transform: uppercase; color: var(--ink2); }
.adm .arow { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.adm .astat { display: flex; flex-wrap: wrap; gap: 8px; }
.adm .astat span { background: #f6f1e5; border-radius: 12px; padding: 6px 12px; font-weight: 700; font-size: 15px; }
.adm .astat b { font-weight: 900; }
.adm .btn { font-size: 15px; padding: 10px 18px; }
.adm .btn.win { background: var(--lime); color: var(--ink); box-shadow: 0 4px 0 #5f8a26; }
.adm .btn.warn { background: var(--pink); box-shadow: 0 4px 0 #c2405f; }
.adm input { font: inherit; font-weight: 700; border: 2px solid var(--line); border-radius: 12px; padding: 9px 12px; min-width: 0; }
.adm input[type=number] { width: 90px; }
.adm .err { color: #c2405f; font-weight: 700; min-height: 1.5em; font-size: 15px; }
.adm .note { font-size: 14px; color: var(--ink2); }
.adm .done { color: var(--teal); font-weight: 800; font-size: 15px; min-height: 1.5em; }
`;

async function sha256(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}

export default function init(api) {
  const { band } = api;
  document.head.insertAdjacentHTML('beforeend', `<style data-feat="admin">${CSS}</style>`);
  let ov = null;

  function close() {
    ov?.remove(); ov = null;
    if (location.hash === '#admin') history.replaceState(null, '', location.pathname + location.search);
  }
  function shell(inner) {
    if (!ov) {
      ov = document.createElement('div');
      ov.className = 'adm-ov';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Yönetici paneli');
      ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
      ov.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `<div class="adm c-navy">${inner}</div>`;
    ov.querySelector('.x')?.addEventListener('click', close);
  }

  function gate() {
    shell(band('navy', 'target', 'Yönetici girişi', 'SolarPES Çocuk', true) +
      `<form class="abody" autocomplete="off"><label class="arow"><input type="password" id="admPw" placeholder="Şifre" aria-label="Şifre" style="flex:1">
        <button class="btn" type="submit">Gir</button></label><p class="err" id="admErr" aria-live="polite"></p></form>`);
    const f = ov.querySelector('form'), pw = ov.querySelector('#admPw');
    pw.focus();
    f.onsubmit = async (e) => {
      e.preventDefault();
      if ((await sha256(pw.value)) === PASS_HASH) { sessionStorage.setItem(OK_KEY, '1'); main(); }
      else { ov.querySelector('#admErr').textContent = 'Şifre yanlış.'; pw.select(); }
    };
  }

  function stats() {
    const items = api.albumItems(), on = items.filter((x) => x.on).length;
    const p = api.prog, [ln, lN] = api.lessonsN?.() || [0, 0];
    return `<span>Çıkartma <b>${on} / ${items.length}</b></span>
      <span>Nokta <b>${Object.keys(p.topics).length} / ${api.TOPICS.length}</b></span>
      <span>Görev <b>${Object.keys(p.missions).length} / ${api.MISSIONS.length}</b></span>
      <span>Kaçak <b>${Object.keys(p.leaks).length} / ${api.LEAKS.length}</b></span>
      ${lN ? `<span>Ders yolu <b>${ln} / ${lN}</b></span>` : ''}
      <span>Dil <b>${api.lang.toUpperCase()}</b></span>`;
  }

  function main() {
    const lN = api.lessonsN?.()[1];
    shell(band('navy', 'star', 'Yönetici paneli', 'Bu sekmede açık · Esc ile kapat', true) + `<div class="abody">
      <div><h4>Durum</h4><div class="astat" id="admStat">${stats()}</div></div>
      <div><h4>Çıkartmalar</h4><div class="arow">
        <button class="btn win" type="button" data-a="win">Tüm çıkartmaları kazan</button>
        <button class="btn" type="button" data-a="reset">Çıkartmaları sıfırla</button></div></div>
      ${lN ? `<div><h4>Ders yolu</h4><div class="arow"><label class="arow">Soru <input type="number" id="admQ" min="1" max="${lN}" value="${Math.min(lN, api.lessonsN()[0] + 1)}"></label>
        <button class="btn" type="button" data-a="go">Bu soruya git</button></div><p class="note">Önceki sorular çözülmüş sayılır; bölge çıkartmaları verilmez.</p></div>` : ''}
      ${api.tourStart ? `<div><h4>Tur</h4><div class="arow">
        <button class="btn" type="button" data-a="tour">Turu başlat</button>
        <button class="btn" type="button" data-a="offer">Tur teklifini ve oyun tanıtımlarını yeniden göster</button></div></div>` : ''}
      <div><h4>Görünüm</h4><div class="arow"><button class="btn" type="button" data-a="lang">Dili değiştir (TR/EN)</button></div></div>
      <div><h4>Tehlikeli</h4><div class="arow"><button class="btn warn" type="button" data-a="all">Her şeyi sıfırla</button></div>
        <p class="note">Bu tarayıcıdaki tüm ilerlemeyi, adı, dili ve tur bilgisini siler; sayfa yenilenir.</p></div>
      <p class="done" id="admDone" aria-live="polite"></p>
    </div>`);
    const say = (s) => { ov.querySelector('#admDone').textContent = s; ov.querySelector('#admStat').innerHTML = stats(); };
    const act = {
      win: () => { api.winAll(); say('Tüm çıkartmalar kazanıldı. Sertifika albümün altında.'); },
      reset: () => { api.resetAll(); say('Çıkartmalar ve ilerleme sıfırlandı.'); },
      go: () => { const n = +ov.querySelector('#admQ').value; api.lessonsGo(n - 1); say(`Ders yolu ${n}. soruda.`); },
      tour: () => { close(); api.tourStart(); },
      offer: () => { api.tourResetOffer(); close(); },
      lang: () => { api.$('langBtn').click(); say('Dil değişti.'); },
      all: () => {
        if (!confirm('Bu tarayıcıdaki tüm ilerleme silinsin mi?')) return;
        Object.keys(localStorage).filter((k) => k.startsWith('solarpes-kids-')).forEach((k) => localStorage.removeItem(k));
        sessionStorage.removeItem(OK_KEY);
        location.replace(location.pathname + location.search);
      },
    };
    ov.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => act[b.dataset.a]()));
    ov.querySelector('[data-a]').focus();
  }

  function check() {
    if (location.hash !== '#admin') return;
    sessionStorage.getItem(OK_KEY) ? main() : gate();
  }
  window.addEventListener('hashchange', check);
  setTimeout(check, 500);   // diğer eklentiler (Ders yolu, tur) yüklensin
}
