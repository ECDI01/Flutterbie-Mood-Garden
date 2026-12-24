/* Runs inside the garden view. The app sends the garden's state; this draws it
   with the approved preview's own drawing code (preview-garden.js). */
const START = new Date(); START.setHours(0, 0, 0, 0);
const $ = (id) => document.getElementById(id);
const S = {
  padTop: 0, full: 0, land: 0, plan: 'free', country: 'AU', screen: 'garden', day: 0, daysUsed: 0, rain: 0, lastGrat: 0,
  weather: 'auto', time: 'now', season: 'auto', stage: 'auto', theme: 'light',
  fam: [{ name: 'Flutterbie', born: 0, g: 0, wing: 0 }], flowers: [], friends: [], acts: [], rits: [], today: { mood: null, tags: [], grat: 0 },
};
const post = (m) => window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify(m));

function render() {
  const stg = stageNow(), w = weatherNow(), rest = resting();
  S.fam.forEach((m) => ensureGen(m.g));
  const flown = S.fam.filter((m) => stageOf(m) === 'flown' || (m === focus() && stg === 'flown'));
  const free = flown.map((m, i) => `<div class="free" data-bfly="${S.fam.indexOf(m)}" style="pointer-events:auto;left:0%;animation-delay:-${i * 5}s;animation-duration:${16 + i * 3}s${i % 2 ? ';animation-direction:reverse' : ''}">${butterfly(m.wing, false, true)}</div>`).join('');
  const fly = stg === 'flown' ? ''
    : rest ? `<div class="fly" id="fly" data-bfly="${S.fam.length - 1}" style="pointer-events:auto;width:74px;height:74px">${stg === 'butterfly' ? perchHTML(true) : gMascot(stg, true)}<svg viewBox="0 0 30 30" style="position:absolute;right:-14px;top:-18px;width:30px;height:30px"><text x="4" y="22" font-size="16" font-weight="700" fill="#6d5a86" class="zz" font-family="sans-serif">z</text></svg></div>`
    : `<div class="fly ${w !== 'sun' ? 'slow' : ''}" id="fly" data-bfly="${S.fam.length - 1}" style="pointer-events:auto">${stg === 'butterfly' ? perchHTML(night()) : gMascot(stg, false, w === 'sun' && !night())}</div>`;
  const can = `<div class="can" title="Rain bank"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M4 10h11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" fill="#8fc7ff"/><path d="M15 12l5-4" stroke="#6fa8d8" stroke-width="2.4" stroke-linecap="round"/><path d="M6 10V7a3 3 0 0 1 6 0" stroke="#6fa8d8" stroke-width="2" fill="none"/></svg>${'●'.repeat(S.rain)}${'○'.repeat(5 - S.rain)}</div>`;
  const msg = rest ? "Your garden's resting. It'll perk up when you're ready."
    : stg === 'flown' ? `${nameOf(focus())} has taken flight and is exploring your garden.`
    : stg === 'chrysalis' ? `${nameOf(focus())} is snug in ${her()} chrysalis, dreaming of wings.`
    : night() ? (pro() ? `${S.today.grat || 0} good ${S.today.grat === 1 ? 'thing' : 'things'} today, ${S.today.grat === 1 ? 'one firefly' : 'a firefly for each'}.` : 'The night garden and fireflies come with Pro.')
    : w === 'sun' ? (stg === 'butterfly' ? `${nameOf(focus())} is resting on a stem, warming ${her()} wings in the sun.` : `${nameOf(focus())} is inching from flower to flower.`)
    : w === 'storm' ? `A stormy day. ${nameOf(focus())} is tucked up safe under ${her()} leaf. Storms pass, and the rain helps your garden grow.`
    : w === 'rain' && stg === 'butterfly' ? `Soft rain today. ${nameOf(focus())} is resting on a flower stem, sipping raindrops.`
    : w === 'cloud' && stg === 'butterfly' ? `A cosy, cloudy day. ${nameOf(focus())} is resting on a flower stem, waiting for the sun.`
    : w === 'rain' ? (stg === 'caterpillar' ? `Soft rain today. ${nameOf(focus())} is inching through the wet grass, sipping raindrops.` : `Soft rain today. ${nameOf(focus())} is sipping a raindrop under ${her()} leaf.`)
    : stg === 'caterpillar' ? `A cosy, cloudy day. ${nameOf(focus())} is slowly inching around the garden.` : `A cosy, cloudy day. ${nameOf(focus())} is sheltering under ${her()} leaf.`;
  const gbox = `<div class="garden" id="garden" style="aspect-ratio:${gw()}/420">${gardenSVG()}${free}${dewHTML()}${ladiesHTML()}${beesHTML()}${fly}${(S.full && !S.land) || S.shot ? '' : can}${S.full || S.shot ? '' : '<div class="gbtns"><button class="gbtn" data-gshare aria-label="Share a picture of your garden"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg></button><button class="gbtn" data-gfull aria-label="Full screen garden"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div>'}</div>`;
  if (S.full) {
    const sc = skyCol(), dk = night() || weatherNow() === 'storm';
    $('root').innerHTML = `<div class="gfull" style="background:${sc}">${S.land ? '' : `<div class="gsky">${gardenSVG({ sky: 1, h: 380 })}${orbHTML()}</div>`}<div class="gtop" style="top:${(S.padTop || 0) + 12}px${S.land ? ';left:150px;right:20px' : ''}"><div style="flex:1;min-width:0"><div class="gmsg" style="color:${dk ? '#eef2ff' : '#2a3a31'}">${msg}</div>${S.land ? '' : can.replace('class="can"', 'class="can" style="position:static;display:inline-flex;margin-top:12px"')}</div><button class="gbtn" data-gland aria-label="Rotate" style="margin-right:8px"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="3" width="10" height="18" rx="2" transform="rotate(${S.land ? 0 : 90} 12 12)"/><path d="M3 8a9 9 0 0 1 5-5M21 16a9 9 0 0 1-5 5"/></svg></button><button class="gbtn" data-gexit aria-label="Close full screen"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>${gbox}</div>`;
  } else {
    // Hero garden: any extra height above the drawing is filled with the same flat sky colour.
    document.body.style.background = skyCol();
    $('root').innerHTML = `<div style="height:100%;display:flex;flex-direction:column;justify-content:flex-end">${gbox}</div>`;
  }
  placeMascot();
  post({ type: 'status', msg, night: night(), dark: night() || weatherNow() === 'storm', season: seasonNow() });
}

// The resting butterfly: side-on with wings folded, head up, clinging to a stem.
// Once every 6 seconds it opens its wings for 1 second (Casey, 21 Dec). Still when asleep.
function perchHTML(sleep) {
  const w = focus().wing, W = WINGS[w] || WINGS[0];
  const side = butterflySide(w, sleep).replace('class="shk"', '').replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  // The wing on the far side slowly tilts back towards the tail and returns (Casey, 23 Dec). Still when asleep.
  const back = `<g class="${sleep ? '' : 'bw6'}"><path d="M46 62 C28 52 20 72 30 82 C38 90 49 77 50 64Z" fill="${W.b}"/><path d="M47 61 C34 32 44 6 66 8 C82 10 78 34 61 59Z" fill="${W.a}"/><path d="M46 62 C28 52 20 72 30 82 C38 90 49 77 50 64Z M47 61 C34 32 44 6 66 8 C82 10 78 34 61 59Z" fill="#3a2f4a" opacity=".16"/></g>`;
  return `<div class="perch"><svg viewBox="0 0 100 100" style="overflow:visible"><g transform="rotate(-90 50 50) translate(2 -4)">${back}${side}</g></svg></div>`;
}

// Where the focus caterpillar / chrysalis / butterfly sits (Casey's rules, 21 Dec):
// caterpillars always stay on the ground and crawl around the garden (asleep on the ground at night);
// a chrysalis is small and hangs from a tree branch, wiggling for 1 second every 5 seconds.
function placeMascot() {
  clearInterval(flyTimer); clearTimeout(flyTimer);
  const el = $('fly'); if (!el) return;
  const stg = stageNow(), GW = gw();
  const set = (x, y) => { el.style.left = x / GW * 100 + '%'; el.style.top = y / 420 * 100 + '%'; };
  if (stg === 'flown') return;
  if (stg === 'chrysalis') {
    // Hang under the canopy of the middle tree on the back hill (same spots as treesSVG).
    const [xn, sc] = GW > 390 ? [0.6, 0.9] : [0.66, 0.8];
    const x = xn * GW, b = hillY(xn) + 7, cy = b - 34 * sc, r = 21 * sc;
    el.classList.add('chrys'); el.style.transition = 'none';
    el.style.width = '26px'; el.style.height = '31px'; el.style.margin = '0 0 0 -13px';
    set(x + r * 0.75, cy + r * 0.45);
    return;
  }
  if (stg === 'butterfly') {
    // Cling head-up to the stem of the tallest flower (the stem sits at 3/4 across the drawing).
    const fl = S.flowers.filter((f) => pro() || !isMemory(f)).slice(-40);
    el.style.transition = 'none';
    if (weatherNow() === 'storm' && !night()) { set(52, 300); return; } // safe under the big leaf
    if (!fl.length) { set(GW > 390 ? GW * 0.55 : 250, 330); return; }
    // Tallest flower that isn't squeezed against the edge of the garden.
    let bi = -1; fl.forEach((f, i) => { const x0 = flowerPos(i)[0]; if (x0 > 70 && x0 < GW - 30 && (bi < 0 || f.s > fl[bi].s)) bi = i; });
    if (bi < 0) bi = 0;
    const [x, y] = flowerPos(bi), h = H(fl[bi].s);
    const size = 58;
    el.style.width = el.style.height = size + 'px';
    el.style.margin = `${-size / 2}px 0 0 ${-size * 0.75}px`;
    set(x, y - h * 0.5);
    return;
  }
  // Caterpillar: on the ground, always.
  el.classList.add('cat');
  let [cx, cy] = S._cat || [200, 372];
  el.style.transition = 'none'; set(cx, cy);
  if (resting() || night()) return; // tucked up asleep on the ground
  if (weatherNow() === 'storm') { set(40, 300); return; } // safe under the big leaf until the storm passes
  const fl = S.flowers.filter((f) => pro() || !isMemory(f)).slice(-40);
  const pts = fl.map((f, i) => { const p = flowerPos(i); return [p[0], p[1], f]; });
  const slow = weatherNow() === 'sun' ? 22 : 14; // a little slower on grey days
  const step = () => {
    if (!document.body.contains(el)) return;
    const nx = 30 + Math.random() * (GW - 60), ny = 338 + Math.random() * 58;
    const t = Math.max(3, Math.hypot(nx - cx, ny - cy) / slow);
    el.classList.toggle('left', nx < cx);
    el.style.transition = `left ${t}s linear, top ${t}s linear`; set(nx, ny); cx = nx; cy = ny; S._cat = [nx, ny];
    const near = pts.reduce((b2, p) => (!b2 || Math.abs(p[0] - nx) < Math.abs(b2[0] - nx) ? p : b2), null);
    if (near) setTimeout(() => boost(near[2]), t * 1000 - 1800);
    flyTimer = setTimeout(step, t * 1000 + 900);
  };
  flyTimer = setTimeout(step, 300);
}

window.flutterbieSet = (state) => { Object.assign(S, state); render(); };
document.addEventListener('click', (e) => {
  const btn = e.target.closest && e.target.closest('[data-gfull],[data-gland],[data-gexit],[data-gshare]');
  if (btn) return post({ type: btn.hasAttribute('data-gshare') ? 'share' : btn.hasAttribute('data-gfull') ? 'full' : btn.hasAttribute('data-gland') ? 'land' : 'exit' });
  const bee = e.target.closest && e.target.closest('[data-bee],[data-lady]');
  if (bee) {
    // First tap shows the name; a second tap opens the details (as in the preview).
    if (!bee.classList.contains('named')) { document.querySelectorAll('.named').forEach((x) => x.classList.remove('named')); bee.classList.add('named'); return; }
    return post(bee.hasAttribute('data-bee') ? { type: 'bee', id: bee.getAttribute('data-bee') } : { type: 'lady', id: bee.getAttribute('data-lady') });
  }
  const b = e.target.closest && e.target.closest('[data-bfly]');
  if (b) return post({ type: 'bfly', i: Number(b.getAttribute('data-bfly')) });
  const f = e.target.closest && e.target.closest('.flw');
  if (f) post({ type: 'flower', id: f.getAttribute('data-id') });
});
setInterval(() => { if (S.time === 'now') render(); }, 5 * 60 * 1000);
post({ type: 'ready' });
