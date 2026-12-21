/* Runs inside the garden view. The app sends the garden's state; this draws it
   with the approved preview's own drawing code (preview-garden.js). */
const START = new Date(); START.setHours(0, 0, 0, 0);
const $ = (id) => document.getElementById(id);
const S = {
  full: 0, land: 0, plan: 'free', country: 'AU', screen: 'garden', day: 0, daysUsed: 0, rain: 0, lastGrat: 0,
  weather: 'auto', time: 'now', season: 'auto', stage: 'auto', theme: 'light',
  fam: [{ name: 'Flutterbie', born: 0, g: 0, wing: 0 }], flowers: [], today: { mood: null, tags: [], grat: 0 },
};
const post = (m) => window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify(m));

function render() {
  const stg = stageNow(), w = weatherNow(), rest = resting();
  S.fam.forEach((m) => ensureGen(m.g));
  const flown = S.fam.filter((m) => stageOf(m) === 'flown' || (m === focus() && stg === 'flown'));
  const free = flown.map((m, i) => `<div class="free" style="left:0%;animation-delay:-${i * 5}s;animation-duration:${16 + i * 3}s${i % 2 ? ';animation-direction:reverse' : ''}">${butterfly(m.wing, false, true)}</div>`).join('');
  const fly = stg === 'flown' ? ''
    : rest ? `<div class="fly" id="fly" style="width:74px;height:74px">${gMascot(stg, true)}<svg viewBox="0 0 30 30" style="position:absolute;right:-14px;top:-18px;width:30px;height:30px"><text x="4" y="22" font-size="16" font-weight="700" fill="#6d5a86" class="zz" font-family="sans-serif">z</text></svg></div>`
    : `<div class="fly ${w !== 'sun' ? 'slow' : ''}" id="fly">${gMascot(stg, false, w === 'sun' && !night() && stg !== 'butterfly')}${(w !== 'sun' && !night() && stg !== 'chrysalis') ? '<svg viewBox="0 0 20 20" style="position:absolute;right:-4px;bottom:6px;width:16px;height:16px"><path d="M10 2 Q16 11 10 17 Q4 11 10 2Z" fill="#8fc7ff"/></svg>' : ''}</div>`;
  const can = `<div class="can" title="Rain bank"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M4 10h11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" fill="#8fc7ff"/><path d="M15 12l5-4" stroke="#6fa8d8" stroke-width="2.4" stroke-linecap="round"/><path d="M6 10V7a3 3 0 0 1 6 0" stroke="#6fa8d8" stroke-width="2" fill="none"/></svg>${'●'.repeat(S.rain)}${'○'.repeat(5 - S.rain)}</div>`;
  $('root').innerHTML = `<div class="garden" id="garden">${gardenSVG()}${free}${fly}${can}</div>`;
  placeFly();
  const msg = rest ? "Your garden's resting. It'll perk up when you're ready."
    : stg === 'flown' ? `${nameOf(focus())} has taken flight and is exploring your garden.`
    : stg === 'chrysalis' ? `${nameOf(focus())} is snug in ${her()} chrysalis, dreaming of wings.`
    : night() ? (pro() ? `${S.today.grat || 0} good ${S.today.grat === 1 ? 'thing' : 'things'} today, ${S.today.grat === 1 ? 'one firefly' : 'a firefly for each'}.` : 'The night garden and fireflies come with Pro.')
    : w === 'sun' ? (stg === 'butterfly' ? `${nameOf(focus())} is resting on a stem, warming ${her()} wings in the sun.` : `${nameOf(focus())} is inching from flower to flower.`)
    : w === 'storm' ? `A stormy day. ${nameOf(focus())} is tucked up safe under ${her()} leaf. Storms pass, and the rain helps your garden grow.`
    : w === 'rain' ? `Soft rain today. ${nameOf(focus())} is sipping a raindrop under ${her()} leaf.`
    : `A cosy, cloudy day. ${nameOf(focus())} is sheltering under ${her()} leaf.`;
  post({ type: 'status', msg, night: night(), season: seasonNow() });
}

window.flutterbieSet = (state) => { Object.assign(S, state); render(); };
document.addEventListener('click', (e) => {
  const f = e.target.closest && e.target.closest('.flw');
  if (f) post({ type: 'flower', id: f.getAttribute('data-id') });
});
setInterval(() => { if (S.time === 'now') render(); }, 5 * 60 * 1000);
post({ type: 'ready' });
