'use strict';
// PRIVAT (Name, Grüße) steckt nur in der App, nie auf der veröffentlichten Seite.
const PRIV=window.PRIVAT||{},TEST=new URLSearchParams(location.search).has('test');
const A=[...document.querySelectorAll('article')],S=document.querySelector('select'),[Z,V]=document.querySelectorAll('.wahl button');
const p=n=>String(n).padStart(2,'0');
const datum=()=>{const n=new Date();return n.getFullYear()+'-'+p(n.getMonth()+1)+'-'+p(n.getDate())};
const heute=datum();
A.forEach(a=>{const h=a.querySelector('h1'),g=(PRIV.gruss||{})[a.dataset.d.slice(5)],s=(PRIV.satz||{})[a.dataset.d];
  if(g)h.textContent=g;else if(PRIV.name)h.textContent+=', '+PRIV.name;
  if(s)a.querySelector('.day p').textContent=s});
// Leiste unten: ein Symbol je Rubrik des sichtbaren Blatts
const R=document.querySelector('.register'),SVG='http://www.w3.org/2000/svg';
function register(a){R.replaceChildren(...[...a.querySelectorAll('section[data-i]')].map(s=>{const b=document.createElement('button'),v=document.createElementNS(SVG,'svg'),u=document.createElementNS(SVG,'use');
  u.setAttribute('href','#i-'+s.dataset.i);v.append(u);b.append(v);b.setAttribute('aria-label',s.dataset.t);b.title=s.dataset.t;b.onclick=()=>s.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});b.s=s;return b}));markiere()}
function markiere(){let n=null;for(const b of R.children)if(b.s.getBoundingClientRect().top<innerHeight*.45)n=b;for(const b of R.children)b.setAttribute('aria-current',b===n)}
addEventListener('scroll',markiere,{passive:true});
// Der App die Farben für die Systemleisten melden (ReaderActivity.onConsoleMessage).
function leisten(){const s=getComputedStyle(document.documentElement),f=n=>s.getPropertyValue(n).trim().replace(/^#(.)(.)(.)$/,'#$1$1$2$2$3$3');console.log('leisten '+f('--kopf')+' '+f('--papier'))}
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',leisten);
const F=[...document.querySelectorAll('.farben button')],farbe=f=>{document.documentElement.dataset.farbe=f;F.forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===f));try{localStorage.farbe=f}catch(e){}leisten()};
F.forEach(b=>b.onclick=()=>farbe(b.dataset.f));farbe(document.documentElement.dataset.farbe||'blau');
const D=A.filter(a=>TEST||a.dataset.d<=heute);if(!D.length)D.push(A[0]);
D.forEach(a=>S.add(new Option(a.querySelector('header p').textContent,a.dataset.d)));
function zeig(i,o){A.forEach(a=>{a.hidden=a!==D[i]});S.selectedIndex=i;register(D[i]);Z.disabled=!i;V.disabled=i===D.length-1;if(o)scrollTo(0,0)}
S.onchange=()=>zeig(S.selectedIndex,1);Z.onclick=()=>zeig(S.selectedIndex-1,1);V.onclick=()=>zeig(S.selectedIndex+1,1);
const h=D.findIndex(a=>a.dataset.d===heute);
zeig(h>=0?h:TEST?0:D.length-1);
document.querySelector('.hinweis').hidden=h>=0||TEST||heute<A[0].dataset.d;
// Am nächsten Morgen ist die App oft noch offen: dann das neue Blatt zeigen.
window.tagPruefen=()=>{if(datum()!==heute)location.reload()};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tagPruefen()});
const W=c=>c<1?'sonnig':c<3?'teils bewölkt':c<4?'bedeckt':c<50?'neblig':c===56||c===57||c===66||c===67?'gefrierender Regen':c<68?'Regen':c<78?'Schnee':c<83?'Schauer':c<87?'Schneeschauer':'Gewitter';
function wetter(x,code,min,max,regen){const e=(t,s,k)=>{const n=document.createElement(t);n.textContent=s;k.append(n)},a=document.createElement('div'),b=document.createElement('div'),v=document.createElementNS(SVG,'svg'),u=document.createElementNS(SVG,'use');
  v.setAttribute('class','ic');u.setAttribute('href','#i-wolke');v.append(u);e('strong',Math.round(min)+' bis '+Math.round(max)+' °C',a);e('span','Greven, '+W(code),a);e('strong',regen+' %',b);e('span','Regen',b);x.replaceChildren(v,a,b);e('small','Wetter: Open-Meteo.com',x);x.hidden=false}
if(h>=0)fetch('https://api.open-meteo.com/v1/forecast?latitude=52.09&longitude=7.61&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Europe%2FBerlin&forecast_days=1').then(r=>r.json()).then(j=>{
  const d=j.daily;wetter(D[h].querySelector('.wx'),d.weather_code[0],d.temperature_2m_min[0],d.temperature_2m_max[0],d.precipitation_probability_max[0])}).catch(()=>{});
