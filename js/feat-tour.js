// Eklenti: rehberli tur. Üstte "Tur" düğmesi; ilk ziyarette küçük bir "Turu başlatalım mı?" balonu.
// Tur motoru js/tour.js içinde ve siteden bağımsız; buradaki adımlar yalnızca bu sayfaya özel.
import { startTour } from './tour.js';

const SEEN = 'solarpes-kids-tour';   // teklif bir kez gösterilir (Başlat ya da Sonra)
const INTRO = 'solarpes-kids-intro'; // oyun tanıtımları: { day: 1, hunt: 1, shadow: 1 }

const S = {
  tr: {
    tourBtn: 'Tur', tourAria: 'Siteyi gezdiren turu başlat',
    tour_offer: 'İlk kez mi geldin? Sana evi gezdireyim!', tour_offerGo: 'Turu başlat', tour_offerLater: 'Sonra',
    tour_next: 'İleri', tour_back: 'Geri', tour_done: 'Bitir', tour_close: 'Turu kapat', tour_tryIt: 'Sen dene!',
    tour_t1: 'Merhaba, ben Güneş!', tour_x1: 'Bu ev enerjisini benden alıyor. Gel, evi ve oyunları birlikte gezelim. İstediğin an × ile çıkabilirsin.',
    tour_t2: 'Evi döndür', tour_x2: 'Evi parmağınla ya da fareyle sürükleyerek döndür. Bu düğmelerle yakınlaşır, uzaklaşır ve başa dönersin.',
    tour_t3: 'Sarı noktalar', tour_x3: 'Her sarı nokta evin bir parçası. Hadi, güneş paneline dokun!',
    tour_t4: 'Bilgi ve soru', tour_x4: 'Her noktada kısa bir bilgi ve bir “doğru mu, yanlış mı?” sorusu var. Doğru bilirsen çıkartma kazanırsın. Keşfettiğin noktalar yeşile döner.',
    tour_t5: 'Dört oyun', tour_x5: 'Bu düğmelerle oyunlar arasında geçersin. Şimdi hepsine kısaca bakalım.',
    tour_t6: 'Bir gün', tour_x6: 'Güneş doğar, paneller elektrik üretir. ▶ ile günü oynat ya da saati kaydırarak değiştir. Görevleri tamamla!',
    tour_t7: 'Isı kaçağı avı', tour_x7: 'Termal kamera açıldı! Sıcak renkler evin ısı kaçırdığı yerler. Kaçakları bulup nasıl önleneceğini öğren.',
    tour_t8: 'Gölge dedektifi', tour_x8: 'Güneşi kaydır, gölgelerin nasıl uzayıp kısaldığını izle. Panellere en çok güneş ne zaman geliyor?',
    tour_t9: 'Ders yolu', tour_x9: 'Adaların arasındaki yolda 30 soru var. Doğru bildikçe güneş bir durak ilerler, her ders bitince çıkartma kazanırsın.',
    tour_t10: 'Sorular', tour_x10: 'Soruyu burada cevapla. Yanlış bilirsen ipucu gelir, tekrar dene!',
    tour_t11: 'Çıkartma albümü', tour_x11: 'Kazandığın bütün çıkartmalar burada toplanır. Hepsini toplayınca adına bir sertifika çıkar!',
    tour_t12: 'Hepsi bu kadar!', tour_x12: 'Dili buradan değiştirebilir, turu “Tur” düğmesiyle yeniden başlatabilirsin. İyi keşifler!',
    tour_go: 'Hadi başla!',
    // oyunlara ilk girişte kısa tanıtım
    tour_d1t: 'Günün saati', tour_d1: 'Bu çubuk bir günün 24 saati. Sürükle ya da ▶’ye bas: güneş evin üstünde yol alır. Sarı tepe, panellerin ürettiği elektrik.',
    tour_d2t: 'Mevsim ve hava', tour_d2: 'Yaz mı kış mı, güneşli mi bulutlu mu? Seç ve grafiğin nasıl değiştiğine bak.',
    tour_d3t: 'Şimdi', tour_d3: 'Ev elektriği şu an nereden alıyor? Panellerden mi, bataryadan mı, şebekeden mi? Bu çubuk gösteriyor.',
    tour_d4t: 'Enerjinin yolu', tour_d4: 'Oklar elektriğin panellerden eve, bataryaya ve arabaya nasıl aktığını gösterir. Saati değiştirince oklar da değişir.',
    tour_d5t: 'Planla', tour_d5: 'Bunlar evin cihazları. Bloğu sürükleyip cihazın hangi saatte çalışacağını seç. Simgeye dokunursan cihaz kapanır.',
    tour_d6t: 'Güneşten gelen pay', tour_d6: 'Cihazları güneşli saatlere koyarsan bu çubuk dolar: evin elektriğinin daha çoğu güneşten gelir.',
    tour_d7t: 'Meydan okumalar', tour_d7: 'Bir meydan okuma başlat ve cihazları akıllıca yerleştir. 2 güneş toplarsan çıkartma senin!',
    tour_d8t: 'Görevler', tour_d8: 'Bu görevleri yaptıkça kendiliğinden işaretlenir. Her biri albümüne bir çıkartma ekler.',
    tour_h1t: 'Termal kamera', tour_h1: 'Şimdi kış gecesi. Bu renkler sıcaklığı gösterir: mor-mavi soğuk, sarı-beyaz sıcak.',
    tour_h2t: 'Kaçak sayacı', tour_h2: '6 ısı kaçağı saklanıyor. Her bulduğunda bir nokta yanar.',
    tour_h3t: 'Avlanma zamanı', tour_h3: 'Evi döndür ve en parlak yerlere dokun. Bulduğun kaçağın nedenini ve nasıl önleneceğini burada okursun.',
    tour_s1t: 'Saat', tour_s1: 'Güneşi kaydır. Gölgeler sabah ve akşam uzun, öğlen kısa olur.',
    tour_s2t: 'Mevsim', tour_s2: 'Kışın güneş alçakta kalır, gölgeler uzar. Yazın tepeye çıkar.',
    tour_s3t: 'Paneller', tour_s3: 'Güneye ve doğuya bakan panellere şu an ne kadar güneş geldiğini burada görürsün.',
    tour_s4t: 'Görevler', tour_s4: '“Göster”e bas, kamera ipucuna gitsin. Saati ve mevsimi doğru ayarla, çıkartmayı kap!',
  },
  en: {
    tourBtn: 'Tour', tourAria: 'Start the guided tour',
    tour_offer: 'First time here? Let me show you around!', tour_offerGo: 'Start the tour', tour_offerLater: 'Later',
    tour_next: 'Next', tour_back: 'Back', tour_done: 'Finish', tour_close: 'Close the tour', tour_tryIt: 'Try it!',
    tour_t1: 'Hi, I’m Sunny!', tour_x1: 'This house gets its energy from me. Let’s explore the house and the games together. Tap × any time to leave.',
    tour_t2: 'Turn the house', tour_x2: 'Drag with your finger or mouse to turn the house. These buttons zoom in, zoom out and go back to the start.',
    tour_t3: 'Yellow dots', tour_x3: 'Each yellow dot is a part of the house. Go on, tap the solar panels!',
    tour_t4: 'Facts and a question', tour_x4: 'Every dot has a short fact and a “true or false?” question. Get it right to win a sticker. Dots you explored turn green.',
    tour_t5: 'Four games', tour_x5: 'Use these buttons to switch between the games. Let’s take a quick look at each.',
    tour_t6: 'A day', tour_x6: 'The sun rises and the panels make electricity. Press ▶ to play the day or slide the time. Complete the missions!',
    tour_t7: 'Heat leak hunt', tour_x7: 'The thermal camera is on! Warm colours show where the house loses heat. Find the leaks and learn how to stop them.',
    tour_t8: 'Shadow detective', tour_x8: 'Slide the sun and watch the shadows grow and shrink. When do the panels get the most sun?',
    tour_t9: 'Lesson trail', tour_x9: 'The trail between the islands has 30 questions. Each right answer moves the sun one stop, and every finished lesson gives a sticker.',
    tour_t10: 'Questions', tour_x10: 'Answer the question here. If you get it wrong you get a hint, so try again!',
    tour_t11: 'Sticker album', tour_x11: 'All the stickers you win are collected here. Collect them all to get a certificate with your name!',
    tour_t12: 'That’s it!', tour_x12: 'Switch the language here, and restart the tour any time with the “Tour” button. Happy exploring!',
    tour_go: 'Let’s go!',
    tour_d1t: 'Time of day', tour_d1: 'This bar is the 24 hours of one day. Drag it or press ▶: the sun moves over the house. The yellow hill is the electricity the panels make.',
    tour_d2t: 'Season and weather', tour_d2: 'Summer or winter, sunny or cloudy? Pick one and watch the chart change.',
    tour_d3t: 'Right now', tour_d3: 'Where is the house getting its electricity right now? From the panels, the battery or the grid? This bar shows you.',
    tour_d4t: 'The energy path', tour_d4: 'The arrows show how electricity flows from the panels to the house, the battery and the car. Change the time and the arrows change too.',
    tour_d5t: 'Plan', tour_d5: 'These are the appliances in the house. Drag a block to choose when it runs. Tap the icon to switch it off.',
    tour_d6t: 'Share from the sun', tour_d6: 'Put the appliances in the sunny hours and this bar fills up: more of the house’s electricity comes from the sun.',
    tour_d7t: 'Challenges', tour_d7: 'Start a challenge and place the appliances cleverly. Collect 2 suns and the sticker is yours!',
    tour_d8t: 'Missions', tour_d8: 'These missions tick themselves off as you do them. Each one adds a sticker to your album.',
    tour_h1t: 'Thermal camera', tour_h1: 'It’s a winter night now. These colours show temperature: purple-blue is cold, yellow-white is warm.',
    tour_h2t: 'Leak counter', tour_h2: '6 heat leaks are hiding. A dot lights up for each one you find.',
    tour_h3t: 'Time to hunt', tour_h3: 'Turn the house and tap the brightest spots. You can read why each leak happens and how to stop it right here.',
    tour_s1t: 'Time', tour_s1: 'Slide the sun. Shadows are long in the morning and evening and short at noon.',
    tour_s2t: 'Season', tour_s2: 'In winter the sun stays low and shadows grow long. In summer it climbs high.',
    tour_s3t: 'Panels', tour_s3: 'See how much sun the south- and east-facing panels are getting right now.',
    tour_s4t: 'Tasks', tour_s4: 'Press “Show” and the camera goes to the clue. Set the right time and season and grab the sticker!',
  },
};

const CSS = `
.tourbtn { display: inline-flex; align-items: center; gap: 6px; border: 0; border-radius: 999px; background: var(--yellow); color: var(--ink); font-weight: 800; font-size: 14px; padding: 7px 14px 7px 8px; box-shadow: 0 3px 0 #d9a21c; }
.tourbtn svg { width: 22px; height: 22px; }
.tourbtn:hover { background: #ffd666; }
.tour-offer { position: fixed; z-index: 70; width: min(300px, calc(100vw - 24px)); background: #fff; color: var(--ink); border-radius: 20px; padding: 14px 16px; box-shadow: var(--shadow), 0 0 0 3px var(--yellow);
  animation: tourOffer .5s cubic-bezier(.2, 1.5, .5, 1); }
.tour-offer::before { content: ''; position: absolute; top: -8px; left: var(--ax, 40px); width: 16px; height: 16px; background: #fff; rotate: 45deg; border-radius: 3px; box-shadow: -3px -3px 0 0 var(--yellow); }
.tour-offer p { font-weight: 800; font-size: 16px; margin-bottom: 10px; }
.tour-offer .row { display: flex; gap: 8px; }
.tour-offer button { border: 0; border-radius: 999px; font-weight: 800; padding: 9px 16px; font-size: 15px; }
.tour-offer .go { background: var(--ink); color: #fff; }
.tour-offer .later { background: #f1ece0; }
@keyframes tourOffer { from { opacity: 0; translate: 0 -10px; scale: .9; } }
.tour-root { --tour-font: 'Figtree', system-ui, sans-serif; --tour-accent: var(--yellow); --tour-ink: var(--ink); }
`;
const SUN_IC = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5" fill="#fff" stroke="#1d2752" stroke-width="1.8"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8" stroke="#1d2752" stroke-width="1.8" stroke-linecap="round"/></svg>`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default function init(api) {
  const { t, $, FEATURES } = api;
  api.addStrings(S);
  document.head.insertAdjacentHTML('beforeend', `<style data-feat="tour">${CSS}</style>`);

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'tourbtn';
  btn.id = 'tourBtn';
  const label = () => { btn.innerHTML = SUN_IC + `<span>${t('tourBtn')}</span>`; btn.setAttribute('aria-label', t('tourAria')); };
  label();
  $('langBtn').before(btn);

  const ready = async () => { for (let k = 0; k < 100 && !api.stage.classList.contains('ready'); k++) await sleep(100); };
  const mode = (m) => async () => { if (api.mode !== m) { api.setMode(m); await sleep(750); } };
  const toHouse = async () => { if (api.mode !== 'house') api.setMode('house'); api.closeTopic(); };

  let ctl = null;
  async function run() {
    offerEl?.remove(); offerEl = null;
    localStorage.setItem(SEEN, '1');
    await ready();
    const steps = [
      { title: () => t('tour_t1'), text: () => t('tour_x1'), before: async () => { await toHouse(); scrollTo({ top: 0, behavior: 'smooth' }); await sleep(300); } },
      { el: '.zoom', title: () => t('tour_t2'), text: () => t('tour_x2'), place: 'right', before: async () => { api.swingCam(250); } },
      { el: () => [...document.querySelectorAll('#pins .pin')].find((p) => p.style.visibility !== 'hidden' && p.style.display !== 'none'),
        title: () => t('tour_t3'), text: () => t('tour_x3'), wait: 'click', delay: 1100, radius: 99, pad: 10, before: toHouse },
      { el: () => $('panel').querySelector('.quiz') || $('panel'), title: () => t('tour_t4'), text: () => t('tour_x4'),
        before: async () => { if (api.mode !== 'house' || !$('panel').querySelector('.quiz')) { api.openTopic(api.TOPICS[0].key); await sleep(900); } } },
      { el: '.tabs', title: () => t('tour_t5'), text: () => t('tour_x5'), before: async () => { await toHouse(); scrollTo({ top: 0, behavior: 'smooth' }); await sleep(400); } },
      { el: () => $('dock') || $('panel'), title: () => t('tour_t6'), text: () => t('tour_x6'), before: mode('day') },
      { el: '#panel', title: () => t('tour_t7'), text: () => t('tour_x7'), before: mode('hunt') },
      { el: () => $('shSlider')?.closest('.pbody > *') || $('panel'), title: () => t('tour_t8'), text: () => t('tour_x8'), before: mode('shadow'), skip: () => !FEATURES.shadow },
      { el: '#dersler .board', title: () => t('tour_t9'), text: () => t('tour_x9'), before: mode('house'), skip: () => !FEATURES.lessons },
      { el: '#dersler .qslot', title: () => t('tour_t10'), text: () => t('tour_x10'), skip: () => !FEATURES.lessons },
      { el: '#album .sec-head', place: 'bottom', title: () => t('tour_t11'), text: () => t('tour_x11') },
      { el: '.scene-brand', title: () => t('tour_t12'), text: () => t('tour_x12'), before: async () => { scrollTo({ top: 0, behavior: 'smooth' }); await sleep(450); } },
    ];
    ctl = startTour(steps, {
      labels: { next: t('tour_next'), back: t('tour_back'), done: t('tour_done'), close: t('tour_close'), tryIt: t('tour_tryIt') },
      onEnd: () => { ctl = null; if (api.mode !== 'house') api.setMode('house'); else { api.closeTopic(); api.setView(api.HOME); } },
    });
  }
  api.tourStart = run;

  // ilk ziyaret teklifi
  let offerEl = null;
  function offer() {
    if (offerEl || ctl || location.hash === '#admin' || localStorage.getItem(SEEN)) return;
    offerEl = document.createElement('div');
    offerEl.className = 'tour-offer';
    offerEl.setAttribute('role', 'dialog');
    offerEl.innerHTML = `<p>${t('tour_offer')}</p><div class="row"><button type="button" class="go">${t('tour_offerGo')}</button><button type="button" class="later">${t('tour_offerLater')}</button></div>`;
    document.body.appendChild(offerEl);
    const place = () => {
      if (!offerEl) return;
      const r = btn.getBoundingClientRect(), w = offerEl.offsetWidth;
      const x = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w + 40));
      offerEl.style.left = x + 'px';
      offerEl.style.top = r.bottom + 14 + 'px';
      offerEl.style.setProperty('--ax', Math.max(14, Math.min(w - 30, r.left + r.width / 2 - x - 8)) + 'px');
      offerEl.style.visibility = r.bottom < 0 ? 'hidden' : '';
    };
    place();
    const onMove = () => place();
    addEventListener('resize', onMove); addEventListener('scroll', onMove, { passive: true });
    const done = () => { removeEventListener('resize', onMove); removeEventListener('scroll', onMove); offerEl?.remove(); offerEl = null; localStorage.setItem(SEEN, '1'); };
    offerEl.querySelector('.later').onclick = done;
    offerEl.querySelector('.go').onclick = () => { done(); run(); };
  }
  api.tourResetOffer = () => { localStorage.removeItem(SEEN); localStorage.removeItem(INTRO); offer(); };
  ready().then(() => setTimeout(offer, 1800));

  // Oyunlara (Bir gün, Isı kaçağı avı, Gölge dedektifi) ilk girişte kısa tanıtım: paneli adım adım,
  // gerekirse kartı değiştirip aşağı kaydırarak gösterir. Her oyun bir kez; admin panelinden sıfırlanır.
  const el = (sel) => () => document.querySelector(sel);
  const dayTab = (k) => async () => { api.dayTab(k); await sleep(450); };
  const INTROS = {
    day: [
      { el: '#dock .scrub', place: 'top', n: 'd1' },
      { el: '#dock .dr', place: 'top', n: 'd2' },
      { el: el('.dcard[data-card="now"] .src'), n: 'd3', before: dayTab('now') },
      { el: el('.dcard[data-card="now"] .flowbox'), n: 'd4' },
      { el: el('.dcard[data-card="plan"] .plan .dev'), n: 'd5', before: dayTab('plan') },
      { el: el('.dcard[data-card="plan"] .share'), n: 'd6' },
      { el: '#chal', n: 'd7', skip: () => !FEATURES.challenges },
      { el: el('.dcard[data-card="goals"] .missions'), n: 'd8', before: dayTab('goals') },
    ],
    hunt: [
      { el: '#irLegend', n: 'h1' },
      { el: '#panel .counter', n: 'h2' },
      { el: '#panel', n: 'h3' },
    ],
    shadow: [
      { el: () => $('shSlider')?.parentElement, n: 's1' },
      { el: () => document.querySelector('[data-ss]')?.closest('.seg'), n: 's2' },
      { el: '.sh-pv', n: 's3' },
      { el: '.sh-tasks', n: 's4' },
    ],
  };
  const introSeen = () => { try { return JSON.parse(localStorage.getItem(INTRO) || '{}'); } catch { return {}; } };
  let introT = 0;
  function playIntro(m) {
    if (!INTROS[m] || ctl) return;
    clearTimeout(introT);
    localStorage.setItem(INTRO, JSON.stringify({ ...introSeen(), [m]: 1 }));
    offerEl?.remove(); offerEl = null;
    const steps = INTROS[m].map((s) => ({ ...s, title: () => t(`tour_${s.n}t`), text: () => t(`tour_${s.n}`) }));
    ctl = startTour(steps, {
      labels: { next: t('tour_next'), back: t('tour_back'), done: t('tour_go'), close: t('tour_close'), tryIt: t('tour_tryIt') },
      onEnd: () => { ctl = null; if (m === 'day' && api.mode === 'day') api.dayTab('now'); },
    });
  }
  function intro(m) {
    clearTimeout(introT);
    if (!INTROS[m] || ctl || api.navigating || location.hash === '#admin' || introSeen()[m]) return;
    introT = setTimeout(() => { if (api.mode === m && !ctl) playIntro(m); }, 1100);
  }
  api.hook('mode', intro);
  // Tur tuşu: oyun sayfasındaysan o oyunun tanıtımını yeniden oynatır, Keşfet'te tam turu başlatır.
  btn.onclick = () => {
    if (ctl) return;
    if (INTROS[api.mode]) { offerEl?.remove(); offerEl = null; localStorage.setItem(SEEN, '1'); playIntro(api.mode); }
    else run();
  };

  api.hook('lang', () => {
    label();
    if (offerEl) { offerEl.querySelector('p').textContent = t('tour_offer'); offerEl.querySelector('.go').textContent = t('tour_offerGo'); offerEl.querySelector('.later').textContent = t('tour_offerLater'); }
  });
}
