/* Extracted from the approved preview. Do not edit by hand. */
const MOODS=[
 {n:'Rough',c:'#8fa3c9',e:'😣'},{n:'Low',c:'#9fcbe0',e:'😕'},{n:'Okay',c:'#c9dfa6',e:'😐'},
 {n:'Good',c:'#f6a8c0',e:'🙂'},{n:'Great',c:'#ffd86b',e:'😄'}];
const CATS=[
 {k:'people',n:'People',f:'rose',fn:'Rose',pro:0},
 {k:'nature',n:'Nature',f:'wild',fn:'Wildflower',pro:0},
 {k:'joys',n:'Small joys',f:'daisy',fn:'Daisy',pro:0},
 {k:'achieve',n:'Achievements',f:'sun',fn:'Sunflower',pro:0},
 {k:'growth',n:'Learning & growth',f:'tulip',fn:'Tulip',pro:1},
 {k:'body',n:'Health & self-care',f:'lavender',fn:'Lavender',pro:1},
 {k:'home',n:'Home & comfort',f:'bluebell',fn:'Bluebell',pro:1},
 {k:'pets',n:'Pets & animals',f:'poppy',fn:'Poppy',pro:1},
 {k:'kind',n:'Kindness',f:'forget',fn:'Forget-me-not',pro:1}];
const CAT=Object.fromEntries(CATS.map(c=>[c.k,c]));
const WINGS=[
 {n:'Petal',a:'#f6a8c0',b:'#ffe08a',d:'#fff',pro:0},
 {n:'Sky',a:'#a8d8f0',b:'#cfe9ff',d:'#fff',pro:1},
 {n:'Sunset',a:'#ffb38a',b:'#ffd86b',d:'#fff4d6',pro:1},
 {n:'Moonlight',a:'#c9b8f0',b:'#a8d8f0',d:'#fffbe0',pro:1},
 {n:'Meadow',a:'#9fdcb4',b:'#ffe08a',d:'#fff',pro:1}];
const SUPPORT={
 AU:{n:'Australia',em:'000',h:'south',s:[
  ['Lifeline','13 11 14','Call any time, 24/7. Text 0477 13 11 14 or chat online.','lifeline.org.au'],
  ['Beyond Blue','1300 22 4636','Talk to a counsellor 24/7, or chat online.','beyondblue.org.au'],
  ['Kids Helpline','1800 55 1800','For young people aged 5 to 25, 24/7.','kidshelpline.com.au']]},
 NZ:{n:'New Zealand',em:'111',h:'south',s:[
  ['Need to talk? 1737','1737','Free call or text, 24/7, with a trained counsellor.','1737.org.nz'],
  ['Lifeline Aotearoa','0800 543 354','Or free text HELP (4357).','lifeline.org.nz']]},
 GB:{n:'United Kingdom',em:'999',h:'north',s:[
  ['Samaritans','116 123','Free from any phone, day or night, 365 days a year.','samaritans.org'],
  ['Shout','Text SHOUT to 85258','Free, confidential text support, 24/7.','giveusashout.org']]},
 IE:{n:'Ireland',em:'112 or 999',h:'north',s:[
  ['Samaritans','116 123','Free from any phone, day or night.','samaritans.org/ireland'],
  ['Pieta','1800 247 247','Freephone 24/7, or text HELP to 51444.','pieta.ie']]},
 US:{n:'United States',em:'911',h:'north',s:[
  ['988 Suicide & Crisis Lifeline','988','Call or text 988, or chat online, 24/7.','988lifeline.org'],
  ['Crisis Text Line','Text HOME to 741741','Free, confidential, 24/7.','crisistextline.org']]},
 CA:{n:'Canada',em:'911',h:'north',s:[
  ['9-8-8 Suicide Crisis Helpline','988','Call or text 9-8-8, 24/7.','988.ca'],
  ['Kids Help Phone','1-800-668-6868','Or text CONNECT to 686868, 24/7.','kidshelpphone.ca']]},
 XX:{n:'Somewhere else',em:'your local emergency number',h:'north',s:[
  ['Find A Helpline','findahelpline.com','A free directory of verified helplines in 175+ countries.','findahelpline.com']]}};

const GENS=[
 {c:['#ffe27a','#fff0b3','#e0b844'],h:['#fff3c4','#ffe0a3'],w:0},
 {c:['#ffa97a','#ffc4a0','#e0814f'],h:['#ffe0cc','#ffd0e0'],w:2},
 {c:['#b9a4ec','#d3c6f5','#8f78cc'],h:['#e6ddfa','#d6ecff'],w:3},
 {c:['#84bfee','#acd6f6','#5b98cc'],h:['#d6ecff','#e0f7ea'],w:1},
 {c:['#f39bb8','#f8bfd1','#cf7394'],h:['#ffe3ec','#fff3c4'],w:4}];
const LIFE=30;
const hsl=(h,sat,l)=>`hsl(${Math.round(h)%360} ${sat}% ${l}%)`;
function ensureGen(g){while(GENS.length<=g){const i=GENS.length,h=(25+i*137.508)%360,h2=(h+[120,180,240,90,150,210][i%6])%360;
 GENS.push({c:[hsl(h,70,72),hsl(h2,75,84),hsl(h,45,50)],h:[hsl(h,75,90),hsl(h2,75,88)],w:i});
 while(WINGS.length<i)WINGS.push(WINGS[0]);WINGS[i]={n:'One of a kind',a:hsl(h,70,76),b:hsl(h2,80,78),d:'#fff',pro:1,uniq:1}}}
const focus=()=>S.fam[S.fam.length-1];
const ageOf=m=>S.daysUsed-m.born;
const stageOf=m=>{const a=ageOf(m);return a>=LIFE?'flown':a>=20?'butterfly':a>=10?'chrysalis':'caterpillar'};
const nameOf=m=>m.name||'Your new caterpillar';
const nm=()=>esc(nameOf(focus()));
const isFirst=m=>S.fam.indexOf(m)===0;
const her=()=>isFirst(focus())?'her':'their';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pro=()=>S.plan==='pro';
const dateOf=d=>{const x=new Date(START);x.setDate(x.getDate()+d);return x};
function stageNow(){if(S.stage!=='auto')return S.stage;return stageOf(focus())}
function seasonNow(){
 if(S.season!=='auto')return S.season;
 const m=dateOf(S.day).getMonth();const south=SUPPORT[S.country].h==='south';
 const n=[ 'winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'][m];
 return south?{winter:'summer',summer:'winter',spring:'autumn',autumn:'spring'}[n]:n;}
const TOD=[['sunrise','Sunrise','5:52',.11],['morning','Morning','8:14',.24],['midday','Midday','12:30',.5],['afternoon','Afternoon','3:20',.74],['sunset','Sunset','6:38',.89],['evening','Evening','8:05',null]];
const realH=()=>{const d=new Date();return d.getHours()+d.getMinutes()/60};
function tod(){if(S.time!=='now')return S.time;const h=realH();return h>=5&&h<6.5?'sunrise':h>=6.5&&h<11?'morning':h>=11&&h<14?'midday':h>=14&&h<17.5?'afternoon':h>=17.5&&h<19?'sunset':'evening'}
function sunT(){if(S.time==='now')return Math.min(1,Math.max(0,(realH()-5.3)/13.7));const r=TOD.find(x=>x[0]===S.time);return r&&r[3]!=null?r[3]:.5}
function moonT(){if(S.time==='now'){const h=realH();return Math.min(1,Math.max(0,(h>=19?h-19:h+5)/10.5))}return .3}
const slot=()=>({sunrise:'morning',morning:'morning',midday:'afternoon',afternoon:'afternoon',sunset:'evening',evening:'evening'})[tod()];
const golden=()=>['sunrise','sunset'].includes(tod());
const skyCol=()=>{const w=weatherNow(),t=tod();if(night())return '#1a2148';if(w==='storm')return '#6f7887';
 if(w==='sun')return {sunrise:'#ffd8c4',morning:'#c6e8ff',midday:'#b3dfff',afternoon:'#c2e3fa',sunset:'#ffc4a6'}[t];
 if(w==='cloud')return golden()?'#ead9dc':'#d8e6f2';return golden()?'#d8d3e0':'#c8d6ea'};
const sideT=t=>1-t;
function sunXY(GW){const t=sideT(sunT()),L=GW>390;return [L?80+t*(GW-160):42+t*(GW-84),190-(L?100:122)*Math.sin(Math.PI*t)]}
function sunG(X,Y){const g=golden();return `<g class="spin"><circle cx="${X}" cy="${Y}" r="46" fill="${g?'#ffd2a0':'#ffe9a0'}" opacity=".45"/>${[...Array(10)].map((_,i)=>`<rect x="${X-2}" y="${Y-60}" width="4" height="16" rx="2" fill="${g?'#ffb86b':'#ffd86b'}" transform="rotate(${i*36} ${X} ${Y})"/>`).join('')}</g><circle cx="${X}" cy="${Y}" r="30" fill="${g?'#ffb86b':'#ffd86b'}"/><circle cx="${X-8}" cy="${Y-4}" r="2.6" fill="#8a6a10"/><circle cx="${X+8}" cy="${Y-4}" r="2.6" fill="#8a6a10"/><path d="M${X-7} ${Y+6} q7 6 14 0" stroke="#8a6a10" stroke-width="2.2" fill="none" stroke-linecap="round"/>`}
function moonPhase(){const d=dateOf(S.day);const h=S.time==='now'?realH():20;d.setHours(Math.floor(h),Math.round((h%1)*60),0,0);
 const syn=29.530588853,ref=Date.UTC(2000,0,6,18,14);return (((d.getTime()-ref)/864e5)%syn+syn)%syn/syn}
function moonG(X,Y,bg){const r=22,p=moonPhase(),k=Math.cos(2*Math.PI*p),rx=Math.abs(k)*r,wax=p<.5,top=`${X} ${Y-r}`,bot=`${X} ${Y+r}`;
 const lit=wax?`M${top} A${r} ${r} 0 0 1 ${bot} A${rx.toFixed(2)} ${r} 0 0 ${k>0?0:1} ${top}Z`:`M${top} A${r} ${r} 0 0 0 ${bot} A${rx.toFixed(2)} ${r} 0 0 ${k>0?1:0} ${top}Z`;
 const flip=SUPPORT[S.country].h==='south'?` transform="translate(${2*X} 0) scale(-1 1)"`:'';
 return `<circle cx="${X}" cy="${Y}" r="${r+9}" fill="#fff6d6" opacity="${(.04+.14*(1-k)/2).toFixed(2)}"/><circle cx="${X}" cy="${Y}" r="${r}" fill="#2c3566"/><g${flip}>${p<.03||p>.97?'':`<path d="${lit}" fill="#fff6d6"/>`}</g><circle cx="${X}" cy="${Y}" r="${r}" fill="none" stroke="#fff6d6" stroke-opacity=".18" stroke-width="1"/>${moonFace(X,Y,lit,flip,p)}`}
// Casey: the man in the moon. A sleepy, smiling face: warm lines on the lit part, soft pale lines on the shadowed part.
let moonN=0;
function moonFace(X,Y,lit,flip,p){const id='mlit'+(moonN++),face=c=>`<path d="M${X-11} ${Y-3} q4 3.4 8 0 M${X+3} ${Y-3} q4 3.4 8 0" stroke="${c}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M${X-5} ${Y+6} q5 4.5 10 0" stroke="${c}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
 const none=p<.03||p>.97,full=Math.abs(p-.5)<.03;
 return `${none?'':`<clipPath id="${id}"><path d="${lit}"${flip.replace(' transform=',' transform=')}/></clipPath>`}<g opacity=".55">${face('#8f9be0')}</g>${none?'':`<g clip-path="url(#${id})"><circle cx="${X}" cy="${Y}" r="22" fill="#fff6d6"/>${face('#a08a4e')}<circle cx="${X-12}" cy="${Y+3}" r="2.8" fill="#f6a8c0" opacity=".6"/><circle cx="${X+12}" cy="${Y+3}" r="2.8" fill="#f6a8c0" opacity=".6"/></g>`}`}
function weatherNow(){if(S.weather!=='auto')return S.weather;const m=S.today.mood;if(m==null)return 'cloud';return m>=4?'sun':m===3?'cloud':m===2?'rain':'storm'}
const night=()=>tod()==='evening';
const resting=()=>S.day-S.lastGrat>=4;

function fbFace(cx,cy,sleep){
 const eyes=sleep?`<path d="M${cx-6} ${cy} q3 3 6 0 M${cx+1} ${cy} q3 3 6 0" stroke="#2f2a3a" stroke-width="2" fill="none" stroke-linecap="round" transform="translate(-0.5,0)"/>`
  :`<circle cx="${cx-4}" cy="${cy}" r="2.6" fill="#2f2a3a"/><circle cx="${cx+4}" cy="${cy}" r="2.6" fill="#2f2a3a"/><circle cx="${cx-3.2}" cy="${cy-1}" r=".9" fill="#fff"/><circle cx="${cx+4.8}" cy="${cy-1}" r=".9" fill="#fff"/>`;
 return eyes+`<circle cx="${cx-8}" cy="${cy+4}" r="2.4" fill="#ff9fb8" opacity=".8"/><circle cx="${cx+8}" cy="${cy+4}" r="2.4" fill="#ff9fb8" opacity=".8"/><path d="M${cx-2.5} ${cy+5} q2.5 2.5 5 0" stroke="#2f2a3a" stroke-width="1.6" fill="none" stroke-linecap="round"/>`}
function butterfly(w,sleep,flying){return flying?butterflyOpen(w,sleep):butterflySide(w,sleep)}
function butterflySide(w,sleep){const W=WINGS[w]||WINGS[0];
 return `<svg viewBox="0 0 100 100" aria-label="Butterfly resting with folded wings"><g class="${sleep?'':'shk'}"><path d="M46 62 C28 52 20 72 30 82 C38 90 49 77 50 64Z" fill="${W.b}"/><circle cx="34" cy="75" r="2.8" fill="${W.d}" opacity=".8"/>
 <path d="M47 61 C34 32 44 6 66 8 C82 10 78 34 61 59Z" fill="${W.a}"/><path d="M52 56 C46 38 52 20 64 16" stroke="${W.d}" stroke-width="1.4" fill="none" opacity=".5"/><circle cx="62" cy="24" r="4.2" fill="${W.d}" opacity=".85"/><circle cx="67" cy="37" r="2.6" fill="${W.d}" opacity=".85"/></g>
 <path d="M46 67 L42 77 M54 68 L54 78 M62 67 L66 77" stroke="#6d5a86" stroke-width="2" stroke-linecap="round"/>
 <rect x="32" y="58" width="44" height="11" rx="5.5" fill="#6d5a86"/><path d="M42 59 v9 M50 59 v9 M58 59 v9" stroke="#5a4870" stroke-width="1.2" opacity=".6"/>
 <path d="M80 49 Q84 38 92 33 M76 49 Q77 38 83 30" stroke="#6d5a86" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="92" cy="33" r="3" fill="${W.a}"/><circle cx="83" cy="30" r="3" fill="${W.a}"/>
 <circle cx="80" cy="58" r="10.5" fill="#7f6b98"/>${sleep?'<path d="M81 56 q3 3 6 0" stroke="#2f2a3a" stroke-width="2" fill="none" stroke-linecap="round"/>':'<circle cx="84" cy="56" r="2.7" fill="#2f2a3a"/><circle cx="85" cy="55" r=".9" fill="#fff"/>'}<circle cx="85" cy="62.5" r="2.3" fill="#ff9fb8" opacity=".8"/><path d="M82 63.5 q2.5 2 5 0" stroke="#2f2a3a" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>`}
function butterflyPerch(w,sleep){const inner=butterflySide(w,sleep).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');
 return `<svg viewBox="0 0 100 100" style="overflow:visible" aria-label="Butterfly resting upright on a stem"><path d="M74 270 C70 200 80 140 75 70 C74 50 77 26 78 4" stroke="#4f9a58" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M75 118 C88 104 100 108 106 98 C94 94 80 100 75 112Z" fill="#6fbf73"/><path d="M76 150 C62 140 52 144 46 136 C58 132 70 138 76 144Z" fill="#6fbf73"/>${[0,72,144,216,288].map(a=>`<ellipse cx="78" cy="-7" rx="5.5" ry="7.5" fill="#f6a8c0" transform="rotate(${a} 78 1)"/>`).join('')}<circle cx="78" cy="1" r="4.5" fill="#ffd86b"/><g transform="rotate(-90 50 50) translate(2 -4)">${inner}</g></svg>`}
function gMascot(stg,sleep,flying){return (stg==='butterfly'&&!flying)?butterflyPerch(focus().wing,sleep):mascot(stg,sleep,focus(),flying)}
function butterflyOpen(w,sleep){
 const W=WINGS[w]||WINGS[0];
 const wing=`<path d="M50 46 C34 10 4 14 9 40 C12 56 36 58 50 52Z" fill="${W.a}"/><path d="M50 53 C36 56 16 68 26 84 C36 94 48 74 50 60Z" fill="${W.b}"/><circle cx="24" cy="34" r="5" fill="${W.d}" opacity=".85"/><circle cx="33" cy="24" r="3" fill="${W.d}" opacity=".85"/><circle cx="33" cy="72" r="3.5" fill="${W.d}" opacity=".8"/>`;
 return `<svg viewBox="0 0 100 100" class="${sleep?'still':''}" aria-label="Butterfly"><g class="wl">${wing}</g><g class="wr"><g transform="translate(100 0) scale(-1 1)">${wing}</g></g>
 <rect x="45" y="40" width="10" height="34" rx="5" fill="#6d5a86"/><path d="M47 28 Q42 16 36 13 M53 28 Q58 16 64 13" stroke="#6d5a86" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="36" cy="13" r="3.2" fill="${W.a}"/><circle cx="64" cy="13" r="3.2" fill="${W.a}"/><circle cx="50" cy="34" r="11" fill="#7f6b98"/>${fbFace(50,33,sleep)}</svg>`}
function caterpillar(sleep,g=0){const C=GENS[g].c;
 return `<svg viewBox="0 0 120 80" aria-label="Caterpillar"><g class="${sleep?'':'crawl'}">
 ${[22,38,54,70].map((x,i)=>`<g class="seg" style="--x:${[9,7,4,1][i]}px;--y:${[-2,-12,-12,-3][i]}px;--d:${i*.06}s"><circle cx="${x}" cy="56" r="13" fill="${i%2?C[1]:C[0]}"/><circle cx="${x-3}" cy="51" r="4" fill="#fff" opacity=".35"/><rect x="${x-3}" y="66" width="6" height="6" rx="3" fill="${C[2]}"/></g>`).join('')}
 <g class="chead"><path d="M84 30 Q80 14 74 12 M96 30 Q100 14 106 12" stroke="${C[2]}" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="74" cy="12" r="3.4" fill="#f6a8c0"/><circle cx="106" cy="12" r="3.4" fill="#f6a8c0"/>
 <circle cx="90" cy="45" r="18" fill="${C[1]}"/>${fbFace(90,44,sleep)}</g></g></svg>`}
function chrysalis(sleep,g=0){const C=GENS[g].h;
 return `<svg viewBox="0 0 100 120" aria-label="Chrysalis"><defs><linearGradient id="cg${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C[0]}"/><stop offset="1" stop-color="${C[1]}"/></linearGradient></defs>
 <path d="M10 8 Q50 0 90 10" stroke="#8a6a4a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M76 8 q8 -8 16 -4 q-6 8 -16 4z" fill="#7cc49a"/><line x1="50" y1="5" x2="50" y2="20" stroke="#8a6a4a" stroke-width="2"/>
 <g class="${sleep?'':'wig'}"><g class="${sleep?'':'bob'}"><path d="M50 18 C76 30 78 82 50 112 C22 82 24 30 50 18Z" fill="url(#cg${g})"/><path d="M30 70 Q50 78 70 70 M33 88 Q50 95 67 88" stroke="#e8c26b" stroke-width="2.4" fill="none" opacity=".8"/><circle cx="62" cy="40" r="4" fill="#fff" opacity=".5"/>${fbFace(50,52,true)}</g></g></svg>`}
function mascot(stg,sleep,m=focus(),flying){if(stg==='flown'&&flying===undefined)flying=true;return stg==='butterfly'||stg==='flown'?butterfly(m.wing,sleep,flying):stg==='chrysalis'?chrysalis(sleep,m.g):caterpillar(sleep,m.g)}

function head(f,gold){
 const g=gold;const G='url(#gold)';
 switch(f){
 case 'rose':return `<circle r="11" fill="${g?G:'#e86a8a'}"/><circle r="7.5" fill="${g?'#ffe9a8':'#f28ba5'}"/><path d="M-4 0 a4 4 0 1 1 4 4" stroke="${g?'#c9962a':'#c94f70'}" fill="none" stroke-width="1.8"/>`;
 case 'daisy':return [...Array(9)].map((_,i)=>`<ellipse rx="3.4" ry="8" transform="rotate(${i*40}) translate(0 -8)" fill="${g?G:'#ffffff'}" stroke="#e8dfd0" stroke-width=".6"/>`).join('')+`<circle r="4.6" fill="#ffc93c"/>`;
 case 'sun':return [...Array(14)].map((_,i)=>`<ellipse rx="3.6" ry="9" transform="rotate(${i*25.7}) translate(0 -11)" fill="${g?G:'#ffcf3f'}"/>`).join('')+`<circle r="8.5" fill="#8a5a2b"/><circle r="5" fill="#6e4520"/>`;
 case 'wild':return [[-7,4,'#b48ee6'],[6,-2,'#8fb8ff'],[0,-9,'#f6a8c0']].map(([x,y,c])=>`<line x1="0" y1="10" x2="${x}" y2="${y}" stroke="#5fa86f" stroke-width="1.6"/><g transform="translate(${x} ${y})">${[0,72,144,216,288].map(a=>`<circle r="3" transform="rotate(${a}) translate(0 -3.4)" fill="${g?G:c}"/>`).join('')}<circle r="1.8" fill="#ffd86b"/></g>`).join('');
 case 'tulip':return `<path d="M-9 -1 Q-10 -15 -4 -17 L0 -10 L4 -17 Q10 -15 9 -1 Q0 7 -9 -1Z" fill="${g?G:'#ff9f6b'}"/><path d="M-3 -2 Q0 -14 3 -2" fill="#ffb98f"/>`;
 case 'lavender':return [...Array(7)].map((_,i)=>`<ellipse cx="${i%2?2.4:-2.4}" cy="${4-i*4}" rx="2.8" ry="3.6" fill="${g?G:(i%2?'#a78bd8':'#bba3e6')}"/>`).join('');
 case 'bluebell':return `<path d="M0 6 Q2 -8 12 -6" stroke="#5fa86f" stroke-width="1.8" fill="none"/>`+[[2,-3],[7,-7],[12,-4]].map(([x,y])=>`<path d="M${x-3} ${y} Q${x} ${y-7} ${x+3} ${y} L${x+4} ${y+5} Q${x} ${y+3} ${x-4} ${y+5}Z" fill="${g?G:'#7f9cf5'}"/>`).join('');
 case 'poppy':return [0,90,180,270].map(a=>`<circle r="6.5" transform="rotate(${a+45}) translate(0 -5.5)" fill="${g?G:'#ff6b5b'}"/>`).join('')+`<circle r="3.6" fill="#2f2a3a"/>`;
 case 'forget':return [[-6,2],[5,3],[0,-6],[7,-6],[-7,-6]].map(([x,y])=>`<g transform="translate(${x} ${y})">${[0,72,144,216,288].map(a=>`<circle r="2.3" transform="rotate(${a}) translate(0 -2.4)" fill="${g?G:'#8fc7ff'}"/>`).join('')}<circle r="1.3" fill="#ffd86b"/></g>`).join('');
 }}
function flowerSVG(f,h,gold){
 return `<path d="M0 0 Q-5 ${-h/2} 0 ${-h}" stroke="#5fa86f" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="-7" cy="${-h*.38}" rx="8" ry="3.4" fill="#7cc49a" transform="rotate(-28 -7 ${-h*.38})"/><ellipse cx="6" cy="${-h*.6}" rx="6" ry="2.8" fill="#8fd3a8" transform="rotate(25 6 ${-h*.6})"/><g transform="translate(0 ${-h})">${head(f,gold)}</g>${gold?`<g transform="translate(12 ${-h-12})"><path d="M0 -5 L1.4 -1.4 L5 0 L1.4 1.4 L0 5 L-1.4 1.4 L-5 0 L-1.4 -1.4Z" fill="#fff6c9" class="twinkle"/></g>`:''}`}
function miniFlower(f,size=60,gold){return `<svg viewBox="-20 -52 40 56" width="${size}" height="${size}" aria-hidden="true"><defs><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1a8"/><stop offset="1" stop-color="#e5b23a"/></linearGradient></defs>${flowerSVG(f,32,gold)}</svg>`}

function isMemory(fl){return fl.d<=-365}
const gw=()=>S.full&&S.land?900:390;
function flowerPos(i){const W=gw();const x=W>390?34+((i*0.618034+0.1)%1)*(W-68):34+((i*83)%322);const y=318+((i*37)%5)*20+(i%3)*4;return[x,y]}
const H=s=>28+s*52;

function orbHTML(){const n=night();if(!n&&weatherNow()!=='sun')return '';const t=sideT(n?moonT():sunT()),sn=Math.sin(Math.PI*t);
 const pos=`left:calc(${(6+t*88).toFixed(1)}% - 55px);top:calc(100px + ${(1-sn).toFixed(3)} * (100% - 190px))`;
 return `<div class="gorb" style="${pos}"><svg viewBox="-8 -8 126 126">${n?moonG(55,58,skyCol()):sunG(55,55)}</svg></div>`}
function hillY(xn){const[a,c,b]=xn<=.49?[[0,230],[.23,180],[.49,220]]:[[.49,220],[.75,260],[1,200]];let lo=0,hi=1;for(let k=0;k<22;k++){const t=(lo+hi)/2,x=(1-t)*(1-t)*a[0]+2*t*(1-t)*c[0]+t*t*b[0];x<xn?lo=t:hi=t}const t=lo;return (1-t)*(1-t)*a[1]+2*t*(1-t)*c[1]+t*t*b[1]}
function treesSVG(GW,se,n){const L=GW>390;const spots=L?[[.05,1],[.27,.8],[.6,.9],[.82,.75],[.95,1.05]]:[[.05,1],[.66,.8],[.96,1.05]];
 const trunk=n?'#26384a':'#8a6a52';
 const pal=n?{spring:['#2f4a52','#36525a'],summer:['#2b4650','#314e58'],autumn:['#3d4a52','#46525a'],winter:['#2d3f5c','#2d3f5c']}[se]:{spring:['#9fd690','#b4e2a2'],summer:['#6fbf73','#82cc80'],autumn:['#e9a04c','#f2c25a','#d9773f'],winter:['#e9eef2','#e9eef2']}[se];
 return spots.map(([xn,sc],k)=>{const x=xn*GW,b=hillY(xn)+7,cy=b-34*sc,r=21*sc;
  let g=`<path d="M${x-2.6*sc} ${b} L${x-1.8*sc} ${cy+4} L${x+1.8*sc} ${cy+4} L${x+2.6*sc} ${b}Z" fill="${trunk}"/><ellipse cx="${x}" cy="${b}" rx="${9*sc}" ry="${2.2*sc}" fill="#000" opacity=".08"/>`;
  if(se==='winter'){g+=`<g stroke="${trunk}" stroke-width="${2*sc}" stroke-linecap="round" fill="none"><path d="M${x} ${cy+6} L${x} ${cy-r}"/><path d="M${x} ${cy} l${-12*sc} ${-14*sc} M${x} ${cy-6*sc} l${11*sc} ${-13*sc} M${x-6*sc} ${cy-7*sc} l${-3*sc} ${-9*sc} M${x+5*sc} ${cy-12*sc} l${5*sc} ${-6*sc}"/></g>${n?'':`<g fill="#fff">${[[-12,-14],[11,-19],[0,-20],[-9,-16],[10,-25]].map(([dx,dy])=>`<circle cx="${x+dx*sc}" cy="${cy+dy*sc}" r="${2.2*sc}"/>`).join('')}</g>`}`}
  else{const c=i=>pal[(i+k)%pal.length];g+=`<circle cx="${x-r*.55}" cy="${cy+r*.15}" r="${r*.75}" fill="${c(0)}"/><circle cx="${x+r*.55}" cy="${cy+r*.2}" r="${r*.72}" fill="${c(1)}"/><circle cx="${x}" cy="${cy-r*.35}" r="${r*.85}" fill="${c(2)}"/>`;
   if(se==='spring'&&!n)g+=[[-9,-6],[6,-12],[10,4],[-4,6],[1,-2],[-12,4]].map(([dx,dy])=>`<circle cx="${x+dx*sc}" cy="${cy+dy*sc}" r="${2.4*sc}" fill="#f7b8cf"/>`).join('');
   if(se==='autumn'&&!n)g+=[[-8,-8],[8,-2],[0,6]].map(([dx,dy],i)=>`<circle cx="${x+dx*sc}" cy="${cy+dy*sc}" r="${3*sc}" fill="${i%2?'#c9603a':'#f6d27a'}"/>`).join('');}
  return `<g class="tree">${g}</g>`}).join('')}
function gardenSVG(o2={}){const SKY=!!o2.sky,HH=SKY?(o2.h||380):420;const GW=gw(),SX=GW>390?GW-170:GW-72,PF=S.full&&!S.land;
 const w=weatherNow(),n=night(),se=seasonNow(),stg=stageNow(),rest=resting();
 const sky=[skyCol(),skyCol()];
 const grass={spring:['#a9dfa0','#8fd18c'],summer:['#9fd98a','#7fcb76'],autumn:['#bcd18a','#a4be71'],winter:['#e6f0f4','#d3e4ea']}[se];
 const hill={spring:'#c7ecc0',summer:'#bfe8a8',autumn:'#d4e0a6',winter:'#f2f7fa'}[se];
 const fl=S.flowers.filter(f=>pro()||!isMemory(f)).slice(-40);
 const items=fl.map((f,i)=>({f,i,p:flowerPos(i)})).sort((a,b)=>a.p[1]-b.p[1]);
 let o=`<svg viewBox="0 0 ${GW} ${HH}" preserveAspectRatio="${SKY?'xMidYMax slice':'xMidYMid slice'}"><defs>
 <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient>
 <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1a8"/><stop offset="1" stop-color="#e5b23a"/></linearGradient>
 <radialGradient id="ff"><stop offset="0" stop-color="#fffbb0"/><stop offset="1" stop-color="#fffbb0" stop-opacity="0"/></radialGradient></defs>
 <rect width="${GW}" height="${HH}" fill="${sky[0]}"/>`;
 if(n){o+=[...Array(GW>390?44:SKY?40:22)].map((_,i)=>`<circle cx="${(i*71)%GW}" cy="${SKY?(i*43)%(HH-10)+6:(i*43)%170+8}" r="${i%3?1:1.6}" fill="#fff" class="twinkle" style="animation-delay:${i*.3}s"/>`).join('')+`${SKY||PF?'':(()=>{const mt=sideT(moonT()),MX=GW>390?80+mt*(GW-160):42+mt*(GW-84),MY=150-(GW>390?80:95)*Math.sin(Math.PI*mt);return moonG(MX,MY,sky[0])})()}`}
 else if(w==='sun'&&!SKY&&!PF){const [X,Y]=sunXY(GW);o+=sunG(X,Y)}
 const T=performance.now()/1000;const boltP=(L,k)=>{let px=0,py=0,pts=['0,0'];const n=Math.max(4,Math.round(L/16));for(let i=1;i<=n;i++){px+=(i%2?1:-1)*(5+((k*7+i*3)%6));py+=L/n;pts.push(px.toFixed(1)+','+py.toFixed(1))}const bi=Math.floor(n/2),bp=pts[bi].split(',').map(Number);
 return `<polyline points="${pts.join(' ')}" fill="none" stroke="#fff6c2" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${bp[0]},${bp[1]} ${bp[0]+9},${bp[1]+10} ${bp[0]+6},${bp[1]+20}" fill="none" stroke="#fff6c2" stroke-width="1.1" stroke-linecap="round"/>`};
 const cloud=(x,y,s,c,k=0,L=0)=>`<g class="drift" style="animation-delay:-${(T+x/10).toFixed(2)}s"><g class="cfade" style="animation-delay:-${(T+k*5.3).toFixed(2)}s"><g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="8" rx="42" ry="16" fill="${c}"/><circle cx="-16" cy="0" r="18" fill="${c}"/><circle cx="10" cy="-6" r="22" fill="${c}"/><circle cx="30" cy="4" r="14" fill="${c}"/>${L?`<g class="bolt" style="animation-delay:-${(k*2.7)%9}s;animation-duration:${8+k%4}s"><g transform="translate(4 22) scale(${(1/s).toFixed(3)})">${boltP(L,k)}</g></g>`:''}</g></g></g>`;
 if(w!=='sun'||n){const st=w==='storm';const c=n?(st?'#3a3f63':'#4a5290'):st?'#525b6b':w==='rain'?'#dfe5ef':'#ffffff';const c2=st?(n?'#2c3150':'#434b59'):c;
  const cl=(dx,kk)=>cloud(90+dx,70,1,c,0+kk)+cloud(250+dx,50,.8,c,1+kk)+(w!=='sun'?cloud(340+dx,110,.7,c,2+kk)+cloud(170+dx,120,.6,c,3+kk):'')+(st?cloud(30+dx,40,1.1,c2,4+kk,150)+cloud(200+dx,25,1.2,c2,5+kk,170)+cloud(320+dx,30,1,c2,6+kk,140)+cloud(130+dx,150,.8,c,7+kk,55)+cloud(280+dx,160,.7,c2,8+kk,120):'');
  if(SKY){const rows=Math.max(3,Math.round(HH/75));for(let j=0;j<rows;j++){const y=34+j*(HH-80)/(rows-1);o+=cloud(70+(j*131)%260,y,.75+((j*3)%4)*.12,st&&j%2?c2:c,20+j,st&&j%2?60:0)+(w!=='sun'||j%2?cloud(240+(j*97)%140,y+28,.6,st&&!(j%2)?c2:c,40+j,0):'')}}
  else o+=cl(0,0)+(GW>390?cl(390,9)+cl(560,18):'');
  if(st)o+=`<rect class="flash" width="${GW}" height="${HH}" fill="#fffbe6"/>`}
 if(SKY){if(w==='rain'||w==='storm')o+=`<g class="rain">${[...Array(Math.round((w==='storm'?44:28)*HH/420))].map((_,i)=>`<line x1="${(i*29)%GW}" y1="${(i*53)%(HH-20)}" x2="${(i*29)%GW-3}" y2="${(i*53)%(HH-20)+12}" stroke="${n?'#9fb6ff':w==='storm'?'#a9b8cc':'#7fb3e0'}" stroke-width="2.4" stroke-linecap="round" style="animation-delay:${(i%10)/10}s"/>`).join('')}</g>`;return o+'</svg>'}
 o+=`<path d="M0 230 Q${GW*.23} 180 ${GW*.49} 220 T${GW} 200 V420 H0Z" fill="${n?'#2d3f5c':hill}"/>${treesSVG(GW,se,n)}<path d="M0 280 Q${GW*.28} 250 ${GW*.54} 270 T${GW} 262 V420 H0Z" fill="${n?'#29475a':grass[0]}"/><rect y="300" width="${GW}" height="120" fill="${n?'#25414f':grass[1]}"/>`;
 if(w==='storm'&&!n)o+=`<path d="M0 230 Q${GW*.23} 180 ${GW*.49} 220 T${GW} 200 V420 H0Z" fill="#3b4250" opacity=".16"/>`;
 if(w==='rain'||w==='storm'){o+=`<g class="rain">${[...Array(Math.round((w==='storm'?44:28)*GW/390))].map((_,i)=>`<line x1="${(i*29)%GW}" y1="${(i*53)%200+40}" x2="${(i*29)%GW-3}" y2="${(i*53)%200+52}" stroke="${n?'#9fb6ff':w==='storm'?'#a9b8cc':'#7fb3e0'}" stroke-width="2.4" stroke-linecap="round" style="animation-delay:${(i%10)/10}s"/>`).join('')}</g>`}
 if(se==='winter')o+=[...Array(Math.round(16*GW/390))].map((_,i)=>`<circle cx="${(i*47)%GW}" cy="0" r="2.4" fill="#fff" class="fall" style="animation-delay:-${i*.6}s"/>`).join('');
 if(se==='autumn')o+=[...Array(Math.round(8*GW/390))].map((_,i)=>`<ellipse cx="${(i*57)%GW}" cy="0" rx="5" ry="3" fill="${i%2?'#e9a25b':'#d9783f'}" class="fall" style="animation-delay:-${i*1.1}s"/>`).join('');
 if(se==='spring'||se==='summer')o+=[...Array(Math.round(6*GW/390))].map((_,i)=>`<ellipse cx="${(i*67)%GW}" cy="0" rx="4" ry="2.6" fill="${se==='spring'?'#ffc6d8':'#ffe9a0'}" class="fall" style="animation-delay:-${i*1.5}s"/>`).join('');
 // big leaf on cloudy/rain
 if((w!=='sun')&&!rest)o+=`<g transform="translate(56 300)"><path d="M0 0 Q-6 -40 0 -70" stroke="#4f9a6d" stroke-width="4" fill="none"/><path d="M0 -70 C-50 -78 -64 -40 -40 -30 C-20 -22 10 -30 40 -34 C56 -50 40 -84 0 -70Z" fill="#6fbf8a"/><path d="M-40 -46 Q0 -56 36 -46" stroke="#4f9a6d" stroke-width="1.6" fill="none"/></g>`;
 items.forEach(({f,i,p})=>{const c=CAT[f.cat];const gold=isMemory(f)&&pro();const h=H(f.s);
  o+=`<g class="flw" data-id="${f.id}" transform="translate(${p[0]} ${p[1]})"><rect x="-16" y="${-h-16}" width="32" height="${h+18}" fill="transparent"/><g class="sway" style="animation-delay:-${(i%7)*.6}s">${flowerSVG(c.f,h,gold)}</g></g>`});
 // pollinators (Pro)
 // ladybirds are HTML (see ladiesHTML)
 // fireflies (Pro night garden)
 if(n&&pro()){const k=Math.max(1,S.today.grat+ (S.today.mood>=4?2:0));o+=[...Array(k+2)].map((_,i)=>`<g class="glow" style="animation-delay:-${i*.7}s"><circle cx="${50+(i*61)%(GW-90)}" cy="${200+(i*37)%110}" r="9" fill="url(#ff)"/><circle cx="${50+(i*61)%(GW-90)}" cy="${200+(i*37)%110}" r="2.2" fill="#fffbb0"/></g>`).join('')}
 if(n&&!pro())o+=`<rect width="${GW}" height="420" fill="#0a1030" opacity=".12"/>`;
 return o+'</svg>'}

let flyTimer=null;
function placeFly(){
 clearInterval(flyTimer);clearTimeout(flyTimer);const el=$('fly');if(!el)return;
 const stg=stageNow(),w=weatherNow(),rest=resting();
 const fl=S.flowers.filter(f=>pro()||!isMemory(f)).slice(-40);const pts=fl.map((f,i)=>{const p=flowerPos(i);return[p[0],p[1]-H(f.s)-14,f]});
 const GW=gw();const set=(x,y)=>{el.style.left=x/GW*100+'%';el.style.top=y/420*100+'%'};
 if(stg==='flown')return;
 if(rest){set(200,300);el.style.transition='none';return}
 if(stg==='chrysalis'){el.style.width=el.style.height='70px';set(300,196);return}
 if(w!=='sun'&&!night()){set(40,272);return}
 if(night()){set(200,250);return}
 if(stg==='caterpillar'){el.classList.add('cat');let [cx,cy]=S._cat||[200,370];el.style.transition='none';set(cx,cy);
  const step=()=>{if(!document.body.contains(el))return;const nx=30+Math.random()*(GW-60),ny=338+Math.random()*58;const dist=Math.hypot(nx-cx,ny-cy);const t=Math.max(3,dist/22);
   el.classList.toggle('left',nx<cx);el.style.transition=`left ${t}s linear, top ${t}s linear`;set(nx,ny);cx=nx;cy=ny;S._cat=[nx,ny];
   const near=pts.reduce((b,p)=>!b||Math.abs(p[0]-nx)<Math.abs(b[0]-nx)?p:b,null);if(near)setTimeout(()=>boost(near[2]),t*1000-1800);
   flyTimer=setTimeout(step,t*1000+900)};
  flyTimer=setTimeout(step,300);return}
 if(stg==='butterfly'){set(GW>390?GW*.55:250,296);return}
 let k=0;const go=()=>{if(!pts.length){set(200,200);return}const p=pts[(k*5+2)%pts.length];k++;set(p[0],p[1]);boost(p[2])};go();flyTimer=setInterval(go,2400)}
function boost(f){if(!f||S.screen!=='garden')return;setTimeout(()=>{f.s=Math.min(1.7,f.s+.01);f.p=Math.max(f.p,f.s);const g=document.querySelector(`.flw[data-id="${f.id}"] .sway`);if(g){g.classList.remove('pop');void g.getBoundingClientRect();g.classList.add('pop')}},1800)}

const sinceOf=f=>S.day-Math.max(f.a??S.day,...f.log);
const byCount=()=>[...S.friends].sort((a,b)=>b.log.length-a.log.length);
function energy(f){const recent=f.log.filter(d=>d>S.day-14&&d<=S.day).length;const since=S.day-Math.max(-999,...f.log);return Math.min(1,recent/5)*.7+(since<=2?.3:since<=6?.15:0)}
function beeLevel(f){const sn=sinceOf(f);if(sn>180)return 'away';if(sn>90)return 'grey';if(night())return 'doze';const e=energy(f);return e>=.6?'busy':e>=.25?'potter':'doze'}
function beeSVG(sleep){return `<svg viewBox="0 0 40 40" aria-hidden="true"><ellipse class="bw" cx="14" cy="12" rx="6" ry="8" fill="#fff" opacity=".85" stroke="#cfe6f5"/><ellipse class="bw" cx="26" cy="12" rx="6" ry="8" fill="#fff" opacity=".85" stroke="#cfe6f5"/><ellipse cx="20" cy="25" rx="13" ry="10" fill="#ffcf3f"/><path d="M12 19 Q20 17 28 19 M9 26 Q20 24 31 26 M11 32 Q20 30 29 32" stroke="#5a4630" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".85"/>${sleep?'<path d="M14 23 q2 2 4 0 M22 23 q2 2 4 0" stroke="#2f2a3a" stroke-width="1.6" fill="none" stroke-linecap="round"/>':'<circle cx="16" cy="23" r="1.8" fill="#2f2a3a"/><circle cx="24" cy="23" r="1.8" fill="#2f2a3a"/>'}<circle cx="12" cy="27" r="1.8" fill="#ff9fb8" opacity=".8"/><circle cx="28" cy="27" r="1.8" fill="#ff9fb8" opacity=".8"/></svg>`}
const LADY_SVG=`<svg viewBox="0 0 30 30" aria-hidden="true"><ellipse class="lw" cx="10" cy="12" rx="6" ry="8" fill="#fff" opacity=".7"/><ellipse class="lw" cx="20" cy="12" rx="6" ry="8" fill="#fff" opacity=".7"/><circle cx="15" cy="6" r="4.5" fill="#2f2a3a"/><circle cx="15" cy="17" r="10" fill="#e8483f"/><path d="M15 7 V27" stroke="#2f2a3a" stroke-width="1.4"/><circle cx="10" cy="14" r="2" fill="#2f2a3a"/><circle cx="20" cy="14" r="2" fill="#2f2a3a"/><circle cx="11" cy="21" r="1.7" fill="#2f2a3a"/><circle cx="19" cy="21" r="1.7" fill="#2f2a3a"/><circle cx="11" cy="11" r="1.6" fill="#fff" opacity=".5"/></svg>`;
function ladyLevel(f){const sn=sinceOf(f);if(sn>42)return 'away';if(sn>21)return 'grey';if(night())return 'rest';const e=energy(f);return e>=.6?'busy':e>=.25?'potter':'rest'}
const actsByCount=()=>[...S.acts].sort((a,b)=>b.log.length-a.log.length);
function ladiesHTML(){if(!pro())return '';let nb=0;
 return actsByCount().map((f,k)=>{const lv=ladyLevel(f);if(lv==='away')return '';const W=gw(),x=lv==='busy'?(W>390&&k%2?390:0):40+(k*73)%(W-80),y=lv==='potter'?330+(k*13)%30:352+(k*17)%40;
  return `<button class="lady ${lv}${lv==='busy'&&(nb++)%2?' b':''}" data-lady="${f.id}" aria-label="${esc(f.name)} ladybird" style="left:${x/W*100}%;top:${lv==='busy'?0:y/420*100}%;animation-delay:-${k*4}s">${LADY_SVG}<b>${esc(f.name)}</b></button>`}).join('')}
function beesHTML(){if(!pro())return '';const fl=S.flowers.filter(f=>!isMemory(f)).slice(-40);
 return byCount().map((f,k)=>{const lv=beeLevel(f);if(lv==='away')return '';let x,y;const i=fl.length?(k*3+1)%fl.length:0;const fw=fl[i];
  if(fw){const p=flowerPos(i);x=p[0];const h=H(fw.s);if(lv==='doze'||lv==='grey'){const fr=Math.min(1,Math.max(0,(sinceOf(f)-3)/90));y=p[1]-h*(1-fr*.85)-8;x+=7}else y=p[1]-h-30}else{x=100+k*80;y=250}
  if(lv==='busy'){x=120+k*45+(gw()>390&&k%2?390:0);y=160+k*18}else x+=((k%3)-1)*9
  return `<button class="bee ${lv==="grey"?"doze grey":lv}" data-bee="${f.id}" aria-label="${esc(f.name)}'s bee" style="left:${x/gw()*100}%;top:${y/420*100}%;animation-delay:-${k*2.3}s">${beeSVG(lv==='doze'||lv==='grey')}<b>${esc(f.name)}</b></button>`}).join('')}
function dewHTML(){const n=S.rits.filter(r=>r.log.includes(S.day)).length;if(!n)return '';const fl=S.flowers.filter(f=>pro()||!isMemory(f)).slice(-40);if(!fl.length)return '';const big=fl.map((f,i)=>i).sort((x,y)=>fl[y].s-fl[x].s);
 return [...Array(Math.min(12,n*3))].map((_,k)=>{const i=big[(k*3)%big.length];const p=flowerPos(i);const y=p[1]-H(fl[i].s)-4+((k%3)-1)*6;const x=p[0]+((k%2)?9:-9);return `<span class="dew" style="left:${x/gw()*100}%;top:${y/420*100}%;animation-delay:-${(k*.7)%2.6}s"><svg viewBox="-1 -1 12 12" width="20" height="20"><path d="M5 0L6 4L10 5L6 6L5 10L4 6L0 5L4 4Z" fill="#fff" stroke="#5aaee8" stroke-width=".9" stroke-linejoin="round"/></svg></span>`}).join('')}
