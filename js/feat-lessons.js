// Eklenti: sayfa sonunda "Derslerde seni neler bekliyor?" tahmin kartları (SolarPES ders kitapçıklarından merak uyandıran sorular).
// Kartlar kitapçık etkinliklerini (bütçe oyunu, kanıt kartları, karar formları) tekrarlamaz; yalnızca konuya kapı aralar.
// Kaldırmak için: features.js içinde lessons: false (ya da bu dosyayı sil).
const S = {
  tr: {
    leNav: 'Dersler',
    leTitle: 'Derslerde seni neler bekliyor?',
    leLead: 'SolarPES derslerinin her birinden bir merak sorusu. Tahminini seç, kart dönsün ve dersin sırrını açsın. Yedi kartın hepsini çevirirsen bir çıkartma kazanırsın!',
    leYes: 'Evet', leNo: 'Hayır', leRight: 'Tahminin doğru!', leWrong: 'Tahmin güzeldi ama…',
    leInClass: 'Derste', leBack: 'Kartı çevir', leTry: 'Evde dene',
    leCount: 'kart çevrildi', leSticker: 'Ders kâşifi', stLe: 'Dersler',
  },
  en: {
    leNav: 'Lessons',
    leTitle: 'What’s waiting for you in class?',
    leLead: 'One curious question from each SolarPES lesson. Pick your guess, flip the card and uncover the lesson’s secret. Flip all seven to win a sticker!',
    leYes: 'Yes', leNo: 'No', leRight: 'Good guess!', leWrong: 'Nice try, but…',
    leInClass: 'In class', leBack: 'Flip back', leTry: 'Try it in the house',
    leCount: 'cards flipped', leSticker: 'Lesson explorer', stLe: 'Lessons',
  },
};
// go: { mode } ya da { topic } ya da { mode: 'day', season, weather }
const CARDS = [
  { n: 1, color: 'yellow', a: false, go: { topic: 'pv' },
    tr: { title: 'Güneşkent İçin Doğru Yatırım', tag: 'Bir panel, birçok fayda!', q: 'Bir güneş paneli yalnızca elektrik üretmeye mi yarar?',
      back: 'Hayır! Panel faturayı düşürür, havayı kirletmeden enerji verir, hatta altına gölge bile yapar. Bunlara “eş-fayda” denir.',
      cls: 'Güneşkent için en akıllıca yatırımı birlikte arayacaksınız.' },
    en: { title: 'The Right Investment for Güneşkent', tag: 'One panel, many benefits!', q: 'Is a solar panel only good for making electricity?',
      back: 'No! A panel lowers the bill, gives energy without polluting the air, and even casts shade. These are called “co-benefits”.',
      cls: 'Together you will look for the smartest investment for Güneşkent.' } },
  { n: 2, color: 'orange', a: false, go: { mode: 'day', season: 'winter', weather: 'cloud' },
    tr: { title: 'Fotovoltaik: Sihirli Değnek mi?', tag: 'Güneş dedektifi iş başında!', q: 'Çatıdaki paneller evin bütün elektriğini her gün tek başına karşılayabilir mi?',
      back: 'Hayır. Gece, kışın ve bulutlu günlerde üretim düşer; bu evde bile kapalı bir kış gününde elektriğin çoğu şebekeden gelir.',
      cls: 'Panelin neyi çözüp neyi çözemediğini iklim eylem masasında tartışacaksınız.' },
    en: { title: 'Photovoltaics: a Magic Wand?', tag: 'The sun detective is on the case!', q: 'Can the roof panels cover all of the house’s electricity every single day?',
      back: 'No. Output drops at night, in winter and on cloudy days; even in this house most electricity comes from the grid on an overcast winter day.',
      cls: 'At the climate action table you will discuss what panels can and cannot solve.' } },
  { n: 3, color: 'sky', a: false, go: { topic: 'wall' },
    tr: { title: 'Buzun Altında Yaşam', tag: 'Kanıtla düşün!', q: 'Bir göl buzla kaplanınca altındaki canlılar donar mı?',
      back: 'Hayır. Buz, gölü bir yorgan gibi örter; dipteki su yaklaşık 4 °C’de kalır ve canlılar yaşamaya devam eder. Peki kışlar ısınırsa?',
      cls: 'Göllerin buz örtüsündeki değişimi kanıtlarla inceleyeceksin.' },
    en: { title: 'Life Under the Ice', tag: 'Think with evidence!', q: 'When a lake freezes over, do the creatures underneath freeze too?',
      back: 'No. The ice covers the lake like a blanket; the water at the bottom stays at about 4 °C and life goes on. But what if winters get warmer?',
      cls: 'You will study changes in lake ice using evidence.' } },
  { n: 4, color: 'lime', a: false, go: { topic: 'trees' },
    tr: { title: 'İklim Değişikliği ve Biyoçeşitlilik', tag: 'Doğadaki ilişkileri araştır!', q: 'Bir canlı türü azalırsa yalnızca o tür mü etkilenir?',
      back: 'Hayır. Doğada her şey bağlantılı: bir tür azalınca onu yiyenler de, onun beslendikleri de etkilenir.',
      cls: 'İklim değişikliğinin bu bağlantıları nasıl sarstığının izini süreceksin.' },
    en: { title: 'Climate Change and Biodiversity', tag: 'Explore the links in nature!', q: 'If one species declines, is only that species affected?',
      back: 'No. Everything in nature is linked: when one species declines, the animals that eat it and the things it eats are affected too.',
      cls: 'You will trace how climate change shakes these links.' } },
  { n: 5, color: 'teal', a: true, go: { mode: 'day', season: 'equinox', weather: 'part' },
    tr: { title: 'Mogan’ın Geleceği', tag: 'Veriler bize ne söylüyor?', q: 'Bir gölün geleceğini tahmin etmek için yıllar boyunca ölçülmüş verilere bakmak işe yarar mı?',
      back: 'Evet! Sıcaklık, yağış ve su seviyesi grafikleri bir gölün hikâyesini anlatır. Grafik okumak bir süper güçtür.',
      cls: 'Gölbaşı’nda veri analisti olup Mogan Gölü’nün verilerini yorumlayacaksın.' },
    en: { title: 'The Future of Lake Mogan', tag: 'What does the data tell us?', q: 'Does looking at data measured over many years help to predict a lake’s future?',
      back: 'Yes! Charts of temperature, rainfall and water level tell a lake’s story. Reading charts is a superpower.',
      cls: 'You will become a data analyst in Gölbaşı and read Lake Mogan’s data.' } },
  { n: 6, color: 'pink', a: true, go: { mode: 'hunt' },
    tr: { title: 'İklim Dostu Okul İçin Isınma Planımız', tag: 'Brr! Okulumuz üşüyor', q: 'Termostatı 1 °C düşürmek enerji tasarrufu sağlar mı?',
      back: 'Evet. Her derece, ısınma enerjisinin kabaca %6’sını kurtarır. Isı kaçaklarını kapatmak da bir o kadar önemlidir.',
      cls: 'Okulun için 21 °C’yi hedefleyen bir ısınma planı hazırlayacaksın.' },
    en: { title: 'Our Heating Plan for a Climate-Friendly School', tag: 'Brr! Our school is cold', q: 'Does turning the thermostat down by 1 °C save energy?',
      back: 'Yes. Each degree saves roughly 6% of the heating energy. Plugging heat leaks matters just as much.',
      cls: 'You will make a heating plan for your school that aims for 21 °C.' } },
  { n: 7, color: 'navy', a: false, go: { topic: 'heatpump' },
    tr: { title: 'Fikirler Çarpışıyor!', tag: 'İki takım, bir okul', q: 'Bir okulu ısıtmanın tek bir doğru yolu mu vardır?',
      back: 'Hayır. Sağlık, iklim ve maliyet bazen farklı yönleri gösterir; iyi bir karar hepsini tartar.',
      cls: 'İki takım fikirlerini kanıtlarla savunacak, sonunda ortak bir yol arayacaksınız.' },
    en: { title: 'Ideas Collide!', tag: 'Two teams, one school', q: 'Is there only one right way to heat a school?',
      back: 'No. Health, climate and cost sometimes point in different directions; a good decision weighs them all.',
      cls: 'Two teams will defend their ideas with evidence, then look for a shared way forward.' } },
];
const KEY = 'solarpes-kids-lessons';
const CSS = `
.lessons { padding: 30px 0 90px; }
.lcards { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 18px; }
.lcard { perspective: 1200px; min-height: 330px; }
/* iki yüz aynı ızgara hücresinde üst üste: kart, uzun olan yüzün boyunu alır, arka yüz kesilmez */
.lcard .in { position: relative; display: grid; height: 100%; min-height: 330px; transition: transform .7s cubic-bezier(.3, 1.3, .5, 1); transform-style: preserve-3d; }
.lcard.flip .in { transform: rotateY(180deg); }
.lcard .face { position: relative; grid-area: 1 / 1; backface-visibility: hidden; border-radius: var(--r); background: var(--card); box-shadow: var(--shadow);
  display: flex; flex-direction: column; overflow: hidden; }
.lcard .back { transform: rotateY(180deg); }
.lcard .hd { background: var(--c); color: var(--ct); padding: 14px 18px; display: flex; gap: 12px; align-items: center; }
.lcard .hd .num { background: #fff; color: var(--ink); width: 38px; height: 38px; font-size: 18px; }
.lcard .hd b { font-size: 16px; line-height: 1.2; font-weight: 900; }
.lcard .hd small { display: block; font-size: 13px; font-weight: 700; opacity: .9; }
.lcard .bd { padding: 16px 18px 18px; display: flex; flex-direction: column; gap: 12px; flex: 1; }
.lcard .q { font-weight: 800; font-size: 17px; line-height: 1.35; flex: 1; }
.lcard .ans { display: flex; gap: 10px; }
.lcard .ans button { flex: 1; border: 0; border-radius: 14px; padding: 10px; font-weight: 800; background: #f1ece0; box-shadow: 0 3px 0 #d6cdb8; }
.lcard .ans button:hover { background: var(--yellow); }
.lcard .verdict { font-weight: 900; font-size: 15px; }
.lcard .verdict.ok { color: #3f6c14; }
.lcard .verdict.no { color: #c2185b; }
.lcard .bd p { font-size: 15px; }
.lcard .cls { background: var(--cs); border-radius: 12px; padding: 9px 12px; font-size: 14px !important; }
.lcard .cls b { display: block; font-size: 12px; text-transform: uppercase; letter-spacing: .06em; }
.lcard .lfoot { display: flex; gap: 8px; justify-content: space-between; margin-top: auto; }
.lcard .lfoot button { white-space: nowrap; font-size: 14px; padding: 8px 12px; }
.lprog { font-weight: 800; }
.lprog b { font-size: 26px; color: var(--orange); }
@media (prefers-reduced-motion: reduce) { .lcard .in { transition: none; } }
`;

export default function init(api) {
  const { t, $, icon } = api;
  api.addStrings(S);
  document.head.insertAdjacentHTML('beforeend', `<style data-feat="lessons">${CSS}</style>`);
  api.addSticker({ id: 'x-lessons', icon: 'book', color: 'navy', name: () => t('leSticker'), kind: () => t('stLe') });
  let st = loadSt();
  function loadSt() { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } }
  const saveSt = () => localStorage.setItem(KEY, JSON.stringify(st));

  const sec = document.createElement('section');
  sec.className = 'lessons wrap';
  sec.id = 'dersler';
  $('album').after(sec);
  // kartlar görünür olunca sırayla hafifçe döner: "beni çevir" der gibi
  new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && api.cue?.(sec.querySelector('.lcards'), 'cue', 3200)), { threshold: 0.35 }).observe(sec);
  const nav = document.createElement('a');
  nav.href = '#dersler'; nav.dataset.i18n = 'leNav'; nav.textContent = t('leNav');
  document.querySelector('.nav')?.appendChild(nav);

  function render() {
    const L = api.lang, n = CARDS.filter((c) => st[c.n] != null).length;
    sec.innerHTML = `<div class="sec-head"><h2>${t('leTitle')}</h2><p>${t('leLead')}</p>
      <p class="lprog"><b id="leN">${n}</b> / ${CARDS.length} ${t('leCount')}</p></div>
      <div class="lcards">${CARDS.map((c) => {
        const x = c[L], g = st[c.n], flipped = g != null;
        return `<article class="lcard c-${c.color} ${flipped ? 'flip' : ''}" data-n="${c.n}"><div class="in">
          <div class="face front" ${flipped ? 'aria-hidden="true" inert' : ''}><div class="hd"><span class="num">${c.n}</span><div><b>${x.title}</b><small>${x.tag}</small></div></div>
            <div class="bd"><p class="q">${x.q}</p><div class="ans"><button type="button" data-g="1">${t('leYes')}</button><button type="button" data-g="0">${t('leNo')}</button></div></div></div>
          <div class="face back" ${flipped ? '' : 'aria-hidden="true" inert'}><div class="hd"><span class="num">${c.n}</span><div><b>${x.title}</b><small>${x.tag}</small></div></div>
            <div class="bd"><span class="vslot">${verdict(c)}</span>
              <p>${x.back}</p><p class="cls"><b>${t('leInClass')}</b>${x.cls}</p>
              <div class="lfoot"><button class="btn-soft" type="button" data-back>↺ ${t('leBack')}</button>
                <button class="btn-soft" type="button" data-try>${t('leTry')} →</button></div></div></div>
        </div></article>`;
      }).join('')}</div>`;
    sec.querySelectorAll('.lcard').forEach((el) => {
      const c = CARDS.find((x) => x.n === +el.dataset.n);
      el.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => {
        st[c.n] = +b.dataset.g; saveSt();
        el.querySelector('.vslot').innerHTML = verdict(c);
        flip(el, true);
        el.querySelector('[data-back]').focus({ preventScroll: true });
        if (CARDS.every((x) => st[x.n] != null)) api.award('x-lessons');
      }));
      el.querySelector('[data-back]').onclick = () => { delete st[c.n]; saveSt(); flip(el, false); el.querySelector('[data-g]').focus({ preventScroll: true }); };
      el.querySelector('[data-try]').onclick = () => {
        document.getElementById('kesfet').scrollIntoView({ behavior: 'smooth' });
        if (c.go.topic) api.openTopic(c.go.topic);
        else if (c.go.mode === 'day') { api.setMode('day'); api.setSeason(c.go.season, c.go.weather); }
        else api.setMode(c.go.mode);
      };
    });
  }
  function verdict(c) {
    const g = st[c.n];
    if (g == null) return '';
    const ok = (g === 1) === c.a;
    return `<span class="verdict ${ok ? 'ok' : 'no'}">${ok ? t('leRight') : t('leWrong')}</span>`;
  }
  function flip(el, on) {
    el.classList.toggle('flip', on);
    const [fr, bk] = el.querySelectorAll('.face');
    for (const [f, hide] of [[fr, on], [bk, !on]]) { f.toggleAttribute('inert', hide); hide ? f.setAttribute('aria-hidden', 'true') : f.removeAttribute('aria-hidden'); }
    $('leN').textContent = CARDS.filter((x) => st[x.n] != null).length;
  }
  render();
  api.hook('lang', render);
  api.hook('reset', () => { st = {}; saveSt(); render(); });
}
