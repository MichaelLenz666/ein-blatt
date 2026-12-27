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
const W=c=>c<1?'sonnig':c<2?'meist sonnig':c<3?'teils bewölkt':c<4?'bedeckt':c<50?'neblig':c===56||c===57||c===66||c===67?'gefrierender Regen':c<68?'Regen':c<78?'Schnee':c<83?'Schauer':c<87?'Schneeschauer':'Gewitter';
// Wetterbild nach Wettercode und Böen (km/h)
const LAGE=(c,b)=>c>94?'gewitter':c>70&&c<78||c===85||c===86?'schnee':b>=60?'sturm':c>50?'regen':c>44?'nebel':c>1?'wolken':'sonne';
const VB='Mit KI gezeichnet. Echtes Vorbild: ',MBH='https://weirdmedievalguys.substack.com/p/how-to-interpret-medieval-marginalia';
// [Bildbeschreibung, Spruch, echtes Vorbild, Link]
const BILD={
regen:['Ein Hase mit Lanze reitet auf einer Schnecke mit Männerkopf gegen einen Kopf auf zwei Beinen. Es regnet Frösche.','Der Hase ist im Vorteil.','Reiter auf einer Schnecke mit Männerkopf, Brevier des Renaud de Bar, Metz, um 1302',MBH],
sturm:['Ein Tier mit Bischofskopf bläst mit dem Hinterteil Trompete. Ein Mönch klammert sich an einen Baum, ein Fisch mit Beinen fliegt davon.','Der Wind kommt heute von hinten.','Trompete am Hinterteil, Maastrichter Stundenbuch, Lüttich, frühes 14. Jahrhundert',MBH],
schnee:['Ein Hasengericht verurteilt einen Jäger, der in einem riesigen Schneeball steckt.','Das Urteil lautet: noch eine Stunde.','Hasen richten einen Jäger, Smithfield-Dekretalen, London, um 1340','https://www.bl.uk/stories/blogs/posts/medieval-killer-rabbits-when-bunnies-strike-back'],
sonne:['Ein Mann mit dem Gesicht auf der Brust fächelt sich Luft zu, die Sonne geht zu Fuß, ein Affe im Bischofsgewand reitet auf einem Strauß.','Wer keinen Kopf hat, braucht keinen Hut.','Affe auf einem Strauß, Rutland-Psalter, England, um 1260','https://smarthistory.org/rutland-psalter'],
nebel:['Aus dem Nebel ragen ein Kopf auf einem Vogelhals, zwei Beine, ein Ritterhelm und eine Katze mit Laterne.','Die Katze hat auch keine Ahnung.'],
gewitter:['Ein blauer Dämon mit einem zweiten Gesicht am Bauch wirft Blitze. Ein Ritter und ein Schwein im Nonnenschleier sitzen unter dem Tisch.','Unter dem Tisch ist noch Platz.','Dämon mit zweitem Gesicht am Leib, Handschrift Douce 134, Oxford',MBH],
wolken:['Ein Fisch mit Hirtenstab treibt Wolken mit Schafsbeinen und mürrischen Gesichtern vor sich her.','Die Herde zieht durch.']};
// Überschrift im Mittelalterstil, der Spruch aus BILD steht als Übersetzung darunter
const LATEIN={regen:'Lepus praevalet.',sturm:'Ventus hodie a tergo flat.',schnee:'Sententia: adhuc una hora.',sonne:'Cui caput deest, petaso non eget.',nebel:'Ne feles quidem scit.',gewitter:'Sub mensa adhuc locus est.',wolken:'Grex transit.'};
// Schlichte Wetterzeichen, 64 × 64
const WOLKE='M18 44a10 10 0 0 1 1-20 14 14 0 0 1 27-2 11 11 0 0 1 1 22z',ZEICHEN={sonne:'M32 20a12 12 0 1 0 .1 0zM32 6v7M32 51v7M6 32h7M51 32h7M14 14l5 5M45 45l5 5M14 50l5-5M45 19l5-5',wolken:WOLKE,regen:WOLKE+'M22 50l-3 8M33 50l-3 8M44 50l-3 8',schnee:WOLKE+'M21 53v.1M32 53v.1M43 53v.1M26 60v.1M38 60v.1',gewitter:WOLKE+'M34 46l-6 8h8l-6 8',nebel:'M12 22h30M20 32h32M10 42h34M24 52h22',sturm:'M8 26h30a7 7 0 1 0-7-7M8 36h42a7 7 0 1 1-7 7M8 46h20a6 6 0 1 1-6 6'};
const STILE=[['mittelalter','Mittelalter'],['schlicht','Schlicht']];let STIL='mittelalter';try{STIL=localStorage.wetterstil||STIL}catch(e){}
function wetter(x,d){const m=(t,k,s,c)=>{const n=document.createElement(t);if(s)n.textContent=s;if(c)n.className=c;k.append(n);return n},lage=LAGE(d.code,d.boen);
  const stil=STILE.some(s=>s[0]===STIL)?STIL:'mittelalter';
  x.dataset.stil=stil;x.replaceChildren();const o=m('div',x,'','szene'),z=m('div',o,'','zahl'),a=m('div',z),b=m('div',z);
  m('strong',a,(Math.round(d.min)+' bis '+Math.round(d.max)+' °C').replace(/-(?=\d)/g,'−'));m('span',a,'Greven, '+(lage==='sturm'?'stürmisch':W(d.code)));
  m('strong',b,d.regen+' %');m('span',b,lage==='schnee'?'Schnee':'Regen');const u=m('div',x,'','legende');
  if(stil==='schlicht'){const v=document.createElementNS(SVG,'svg'),p=document.createElementNS(SVG,'path');v.setAttribute('viewBox','0 0 64 64');v.setAttribute('aria-hidden','true');p.setAttribute('d',ZEICHEN[lage]);v.append(p);z.prepend(v)}
  else{const [alt,spruch,vor,url]=BILD[lage],i=m('img',o);i.src='wetterbild/'+lage+'.webp';i.alt=alt;if(stil==='mittelalter')m('i',u,LATEIN[lage]).lang='la';m('b',u,spruch);const q=m('small',u,url?VB:'Mit KI gezeichnet, frei nach gotischen Randfiguren.');if(url)m('a',q,vor).href=url}
  const s=m('div',u,'','stil');s.setAttribute('role','group');s.setAttribute('aria-label','Stil des Wetterbilds');
  STILE.forEach(([k,n])=>{const t=m('button',s,n);t.setAttribute('aria-pressed',k===stil);t.onclick=()=>{STIL=k;try{localStorage.wetterstil=k}catch(e){}document.querySelectorAll('.wx').forEach(y=>y.d&&wetter(y,y.d));x.querySelector('.stil [aria-pressed=true]').focus({preventScroll:true})}});
  m('small',u,'Wetterdaten: Open-Meteo.com','daten');x.d=d;x.hidden=false}
if(h>=0)fetch('https://api.open-meteo.com/v1/forecast?latitude=52.09&longitude=7.61&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_gusts_10m_max&timezone=Europe%2FBerlin&forecast_days=1').then(r=>r.json()).then(j=>{
  const d=j.daily;wetter(D[h].querySelector('.wx'),{code:d.weather_code[0],min:d.temperature_2m_min[0],max:d.temperature_2m_max[0],regen:d.precipitation_probability_max[0],boen:d.wind_gusts_10m_max[0]})}).catch(()=>{});
