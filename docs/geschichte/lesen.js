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
const D=A.filter(a=>TEST||a.dataset.d<=heute);if(!D.length)D.push(A[0]);
D.forEach(a=>S.add(new Option(a.querySelector('header p').textContent,a.dataset.d)));
function zeig(i,o){A.forEach(a=>{a.hidden=a!==D[i]});S.selectedIndex=i;Z.disabled=!i;V.disabled=i===D.length-1;if(o)scrollTo(0,0)}
S.onchange=()=>zeig(S.selectedIndex,1);Z.onclick=()=>zeig(S.selectedIndex-1,1);V.onclick=()=>zeig(S.selectedIndex+1,1);
const h=D.findIndex(a=>a.dataset.d===heute);
zeig(h>=0?h:TEST?0:D.length-1);
document.querySelector('.hinweis').hidden=h>=0||TEST||heute<A[0].dataset.d;
// Am nächsten Morgen ist die App oft noch offen: dann das neue Blatt zeigen.
window.tagPruefen=()=>{if(datum()!==heute)location.reload()};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tagPruefen()});
const W=c=>c<1?'sonnig':c<3?'teils bewölkt':c<4?'bedeckt':c<50?'neblig':c===56||c===57||c===66||c===67?'gefrierender Regen':c<68?'Regen':c<78?'Schnee':c<83?'Schauer':c<87?'Schneeschauer':'Gewitter';
if(h>=0)fetch('https://api.open-meteo.com/v1/forecast?latitude=52.09&longitude=7.61&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Europe%2FBerlin&forecast_days=1').then(r=>r.json()).then(j=>{
  const d=j.daily,x=D[h].querySelector('.wx'),z=(a,b)=>{const e=document.createElement('div'),s=document.createElement('strong'),t=document.createElement('span');s.textContent=a;t.textContent=b;e.append(s,t);x.append(e)};
  z(Math.round(d.temperature_2m_min[0])+' bis '+Math.round(d.temperature_2m_max[0])+' °C','Greven, '+W(d.weather_code[0]));
  z(d.precipitation_probability_max[0]+' %','Regenrisiko. Wetter: Open-Meteo.com');x.hidden=false}).catch(()=>{});
