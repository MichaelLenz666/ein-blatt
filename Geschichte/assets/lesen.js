'use strict';
// PRIVAT (Name, Grüße) steckt nur in der App, nie auf der veröffentlichten Seite.
const PRIV=window.PRIVAT||{},TESTSEITE=new URLSearchParams(location.search).has('test');
// Ältere App-Fassungen führen den Gruß des ersten Blatts noch unter dem 31.12.
if(PRIV.gruss&&!PRIV.gruss['12-30'])for(const k of['gruss','spruch'])if(PRIV[k]&&PRIV[k]['12-31']){PRIV[k]['12-30']=PRIV[k]['12-31'];delete PRIV[k]['12-31']}
const A=[...document.querySelectorAll('article')],S=document.querySelector('select'),[Z,V]=document.querySelectorAll('.wahl button');
const p=n=>String(n).padStart(2,'0');
const datum=()=>{const n=new Date();return n.getFullYear()+'-'+p(n.getMonth()+1)+'-'+p(n.getDate())};
const heute=datum();
// Testleiste: bis zum Tag vor dem ersten Blatt lassen sich auch in der App alle Tage ansehen. Ab dem 30.12.2026 gilt das nicht mehr
const TESTZEIT=TESTSEITE||heute<A[0].dataset.d;let TEST=TESTSEITE;try{TEST=TESTSEITE||TESTZEIT&&localStorage.alletage==='1'}catch(e){}
A.forEach(a=>{const h=a.querySelector('h1'),g=(PRIV.gruss||{})[a.dataset.d.slice(5)];
  const w=(PRIV.spruch||{})[a.dataset.d.slice(5)],q=a.querySelector('.sdt');if(w&&q){q.querySelector('i').textContent=w[0];q.querySelector('i').className='';q.querySelector('span').textContent='';if(q.querySelector('p'))q.querySelector('p').textContent=w[1]}
  if(g)h.textContent=g;else if(PRIV.name)h.textContent+=', '+PRIV.name});
// Leiste unten: ein Symbol je Rubrik des sichtbaren Blatts
const R=document.querySelector('.register'),SVG='http://www.w3.org/2000/svg';
function register(a){R.replaceChildren(...[...a.querySelectorAll('section[data-i]')].map(s=>{const b=document.createElement('button'),v=document.createElementNS(SVG,'svg'),u=document.createElementNS(SVG,'use');
  u.setAttribute('href','#i-'+s.dataset.i);v.append(u);b.append(v);b.setAttribute('aria-label',s.dataset.t);b.title=s.dataset.t;b.onclick=()=>s.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});b.s=s;return b}));markiere()}
function markiere(){let n=null;for(const b of R.children)if(b.s.getBoundingClientRect().top<innerHeight*.45)n=b;for(const b of R.children)b.setAttribute('aria-current',b===n)}
addEventListener('scroll',markiere,{passive:true});
// Der App die Farben für die Systemleisten melden (ReaderActivity.onConsoleMessage).
function leisten(){const s=getComputedStyle(document.documentElement),f=n=>s.getPropertyValue(n).trim().replace(/^#(.)(.)(.)$/,'#$1$1$2$2$3$3');console.log('leisten '+(document.documentElement.dataset.stil==='schlicht'?f('--kopf'):f('--blatt'))+' '+f('--papier'))}
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',leisten);
const F=[...document.querySelectorAll('.farben button')],farbe=f=>{document.documentElement.dataset.farbe=f;F.forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===f));try{localStorage.farbe=f}catch(e){}leisten()};
F.forEach(b=>b.onclick=()=>farbe(b.dataset.f));farbe(document.documentElement.dataset.farbe||'blau');
const D=A.filter(a=>TEST||a.dataset.d<=heute);if(!D.length)D.push(A[0]);
D.forEach(a=>{const t=a.querySelector('header p').textContent;S.add(new Option(innerWidth<400?t.replace(/^(\S\S)\S*,/,'$1.,'):t,a.dataset.d))});
function zeig(i,o){A.forEach(a=>{a.hidden=a!==D[i]});S.selectedIndex=i;register(D[i]);Z.disabled=!i;V.disabled=i===D.length-1;if(o)scrollTo(0,0)}
S.onchange=()=>zeig(S.selectedIndex,1);Z.onclick=()=>zeig(S.selectedIndex-1,1);V.onclick=()=>zeig(S.selectedIndex+1,1);
// Wischen: nach rechts einen Tag zurück, nach links einen vor. Am Bildrand gehört die Geste dem Handy
{let t0=null;const o={passive:true};document.addEventListener('touchstart',e=>{const t=e.touches[0];t0=e.touches.length===1&&e.target.closest('article')&&t.clientX>24&&t.clientX<innerWidth-24?[t.clientX,t.clientY,Date.now()]:null},o);
  document.addEventListener('touchcancel',()=>{t0=null},o);
  document.addEventListener('touchend',e=>{if(!t0)return;const t=e.changedTouches[0],x=t.clientX-t0[0],y=t.clientY-t0[1],z=Date.now()-t0[2],n=S.selectedIndex+(x>0?-1:1);t0=null;
    if(Math.abs(x)<60||Math.abs(x)<2*Math.abs(y)||z>800||!D[n]||String(getSelection()))return;
    zeig(n,1);const a=D[n],k=x>0?'von-links':'von-rechts';a.classList.add(k);a.addEventListener('animationend',()=>a.classList.remove(k),{once:true})},o)}
const h=D.findIndex(a=>a.dataset.d===heute);
zeig(h>=0?h:TEST?0:D.length-1);
document.querySelector('.hinweis').hidden=h>=0||TEST||heute<A[0].dataset.d;
// Am nächsten Morgen ist die App oft noch offen: dann das neue Blatt zeigen.
window.tagPruefen=()=>{if(datum()!==heute)location.reload()};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tagPruefen()});
const W=c=>c<1?'sonnig':c<2?'meist sonnig':c<3?'teils bewölkt':c<4?'bedeckt':c<50?'neblig':c===56||c===57||c===66||c===67?'gefrierender Regen':c<68?'Regen':c<78?'Schnee':c<83?'Schauer':c<87?'Schneeschauer':'Gewitter';
// Der Tageswert von Open-Meteo nennt das schlimmste Wetter des Tages, auch wenn es nur nachts eine Stunde tröpfelt.
// Deshalb aus den Stunden von 6 bis 22 Uhr: Nass wird das Bild ab 50 % Regenwahrscheinlichkeit, sonst zählt das vorherrschende trockene Wetter
const TAGESWETTER=j=>{const y=j.daily,d={code:y.weather_code[0],min:y.temperature_2m_min[0],max:y.temperature_2m_max[0],regen:y.precipitation_probability_max[0],boen:y.wind_gusts_10m_max[0]},H=j.hourly;
  const c=H?H.weather_code.slice(6,23).filter(x=>x!=null):[];if(!c.length)return d;
  const w=H.precipitation_probability.slice(6,23).filter(x=>x!=null);if(w.length)d.regen=Math.max(...w);
  const oft=l=>l.sort((a,b)=>l.filter(x=>x===b).length-l.filter(x=>x===a).length||b-a)[0],nass=c.filter(x=>x>50);
  if(d.regen>=50&&nass.length)d.code=nass.find(x=>x>94)||oft(nass);
  else if(d.regen>=70)d.code=d.max<=1?73:61;
  else{const t=H.weather_code.slice(8,18).map(x=>x>50?3:x);d.code=t.filter(x=>x>44).length>3?45:t.filter(x=>x<2).length*2>=t.length?1:t.filter(x=>x===3).length*2>=t.length?3:2}
  return d};
// Wetterbild nach Wettercode und Böen (km/h)
const LAGE=(c,b)=>c>94?'gewitter':c>70&&c<78||c===85||c===86?'schnee':b>=60?'sturm':c>50?'regen':c>44?'nebel':c>1?'wolken':'sonne';
const MBH='https://weirdmedievalguys.substack.com/p/how-to-interpret-medieval-marginalia',WIKI='https://de.wikipedia.org/wiki/';
// Bilder je Stil. Schlüssel: Wetterlage oder Anlass (MM-TT, geht vor). Mehrere Bilder wechseln sich täglich ab.
// [Datei, Bildbeschreibung, Spruch, lateinische Überschrift, echtes Vorbild, Link]
const BILD={mittelalter:{
regen:[['regen','Ein Hase mit Lanze reitet auf einer Schnecke mit Männerkopf gegen einen Kopf auf zwei Beinen. Es regnet Frösche.','Der Hase ist im Vorteil.','Lepus praevalet.','Reiter auf einer Schnecke mit Männerkopf, Brevier des Renaud de Bar, Metz, um 1302',MBH],
['regen-2','Ein Fuchs im Bischofsgewand predigt von einer trockenen Kanzel. Die Gänse stehen im Regen, eine hält sich ein Buch über den Kopf. Ein Affe sammelt ihre Federn ein.','Der Fuchs predigt, die Gänse werden nass.','Vulpes praedicat, anseres madent.','Fuchs als Bischof predigt den Vögeln, Smithfield-Dekretalen, London, um 1340','https://talesoftimesforgotten.com/2019/12/02/whats-up-with-all-those-weird-doodles-in-the-smithfield-decretals/']],
sturm:[['sturm','Ein Tier mit Bischofskopf bläst mit dem Hinterteil Trompete. Ein Mönch klammert sich an einen Baum, Fisch, Gans, Windmühle und Nonne fliegen davon.','Der Wind kommt heute von hinten.','Ventus hodie a tergo flat.','Trompete am Hinterteil, Maastrichter Stundenbuch, Lüttich, frühes 14. Jahrhundert',MBH]],
schnee:[['schnee','Ein Hasengericht verurteilt einen Jäger, der in einem riesigen Schneeball steckt.','Das Urteil lautet: noch eine Stunde.','Sententia: adhuc una hora.','Hasen richten einen Jäger, Smithfield-Dekretalen, London, um 1340','https://www.bl.uk/stories/blogs/posts/medieval-killer-rabbits-when-bunnies-strike-back']],
sonne:[['sonne','Ein Mann mit dem Gesicht auf der Brust fächelt sich Luft zu, die Sonne geht zu Fuß, ein Affe im Bischofsgewand reitet auf einem Strauß.','Wer keinen Kopf hat, braucht keinen Hut.','Cui caput deest, petaso non eget.','Affe auf einem Strauß, Rutland-Psalter, England, um 1260','https://smarthistory.org/rutland-psalter'],
['sonne-2','Ein Esel singt zur Harfe, ein Schwein spielt Dudelsack, eine Katze Orgel, ein Mönch bläst in eine Gans. Eine Schnecke klatscht, die Sonne hält sich die Ohren zu.','Der Esel singt, die Sonne bleibt trotzdem.','Asinus canit, sol tamen manet.','Musizierender Esel, Stundenbuch W.102, England, spätes 13. Jahrhundert','https://publicdomainreview.org/collection/music-in-the-margins-the-funeral-of-reynard-the-fox-13th-century/']],
nebel:[['nebel','Aus dem Nebel ragen ein Kopf auf einem Vogelhals, zwei Beine, ein Ritterhelm und ein Geweih. Eine Katze in der Kutte führt mit der Laterne vier Mäuse mit verbundenen Augen.','Die Katze hat auch keine Ahnung.','Ne feles quidem scit.']],
gewitter:[['gewitter','Ein blauer Dämon mit einem zweiten Gesicht am Bauch wirft Blitze. Ein Ritter und ein Schwein im Nonnenschleier sitzen unter dem Tisch.','Unter dem Tisch ist noch Platz.','Sub mensa adhuc locus est.','Dämon mit zweitem Gesicht am Leib, Handschrift Douce 134, Oxford',MBH]],
wolken:[['wolken','Ein Fisch mit Hirtenstab treibt Wolken mit Schafsbeinen und mürrischen Gesichtern vor sich her.','Die Herde zieht durch.','Grex transit.'],
['wolken-2','Eine mürrische Wolke liegt krank im Bett. Ein Affe als Arzt prüft eine Flasche, in der ein Wölkchen schwebt, ein Storch fühlt den Puls, ein Igel bringt Suppe.','Der Arzt ist sich nicht sicher.','Medicus dubitat.']],
'12-30':[['fest','Ein gekrönter Hase hebt an der Festtafel den Becher. Mit ihm feiern eine Schnecke mit Männerkopf, ein Affe als Bischof, ein Ritter mit geschlossenem Visier und ein Mann mit dem Gesicht auf der Brust. Ein Fisch auf zwei Beinen bringt die Pastete.','Das Jahr geht, die Gäste bleiben.','Annus abit, convivae manent.']],
'01-01':[['neujahr','Janus mit zwei Gesichtern trinkt aus zwei Bechern zugleich. Links geht das alte Jahr als gebückter Greis, rechts reitet das neue als Kind auf einer Schnecke herein. Unter dem Tisch liegt ein Hase mit verbundenem Kopf.','Janus trinkt doppelt.','Ianus bis bibit.','Janus mit zwei Köpfen an der Tafel, Stundenbuch M.264, Frankreich, um 1400','https://ica.themorgan.org/manuscript/page/1/112428']],
'01-06':[['dreikoenig','Die Heiligen Drei Könige reiten auf einer Schnecke, einem Strauß und einem Fisch mit vier Beinen. Der Stern geht zu Fuß voraus und winkt ungeduldig.','Der Stern hat es eilig, die Könige nicht.','Stella festinat, reges non item.']]},
karte:{
regen:[['karte-sturm','Alte Seekarte: Zwei Windköpfe pusten sich gegenseitig an, dazwischen kämpft ein Schiff. Im Meer ein Schwein mit Fischschwanz, das seinen Hut festhält, ein mürrischer Wal, ein Riesenhummer mit einem Schwimmer in der Schere und ein lesender Meermönch.','Der Meermönch liest erst noch das Kapitel zu Ende.','','Islandkarte von Abraham Ortelius, Ausgabe 1612','https://blogs.loc.gov/maps/2022/05/mapping-the-land-of-fire-and-ice/'],
['karte-regen-2','Das Land steht unter Wasser. Auf dem höchsten Berg liest Noah vor der Arche seine Liste vor, Giraffen, Schnecken, Einhörner und Schweine stehen an. Ein Mann mit Hundekopf rudert im Zuber vorbei.','Vier Schweine? Noah zählt lieber noch einmal nach.','']],
schnee:[['karte-schnee','Verschneite Landkarte: Männer mit riesigen Ohren wickeln sich in ihre Ohren ein, einer segelt mit ihnen auf Knochen über das Eis. Ein Herr fährt Ski hinter einem Rentier, ein Eisbär soll am Stadttor seine Papiere zeigen.','Große Ohren sind im Winter viel wert.','','Ohrenmensch in Schedels Weltchronik, 1493',WIKI+'Panotier']],
sonne:[['karte-sonne','Auf der Landkarte liegen Menschen mit nur einem Bein auf dem Rücken und halten ihren riesigen Fuß als Sonnenschirm über sich. Ein Kamel nimmt ein Fußbad, die Sonne lächelt.','Den Schatten macht hier jeder selbst.','','Schattenfüßler in Schedels Weltchronik, 1493',WIKI+'Skiapoden'],
['karte-sonne-2','Ein Kartograf zeichnet auf einer Leiter einen Elefanten fertig, der einen Trompetenrüssel, winzige Ohren und eine Burg auf dem Rücken hat. Ein Nashorn in Ritterrüstung wartet als Nächstes.','Der Zeichner hat noch nie einen gesehen.','','Rhinocerus von Albrecht Dürer, 1515',WIKI+'Rhinocerus']],
nebel:[['karte-nebel','Die Landkarte löst sich nach rechts in Nebel und leeres Papier auf. Der Kartograf kratzt sich am Kopf, drei Wanderer gehen ins Ungewisse, vom letzten sind nur Hut und Stiefel gezeichnet.','Weiter ist der Kartograf noch nicht gekommen.','','Terra incognita auf alten Weltkarten',WIKI+'Terra_incognita']],
gewitter:[['karte-gewitter','Eine zornige Wolke mit Bart schlägt auf zwei Pauken und wirft Blitze. Die Berge laufen auf eigenen Beinen davon, ein Hirte hält seinen am Rockzipfel fest.','Die Berge ziehen lieber um.','']],
wolken:[['karte-wolken','Drei Windköpfe schlafen in den Wolken. Darunter stützen Bauern mit Heugabeln und Leitern die Wolken ab, damit sie nicht auf die Kirchtürme sinken.','Bitte leise, die Winde schlafen.',''],
['karte-wolken-2','Reiter auf Kranichen treiben Wolken wie Vieh über das Land. An der Grenze prüft ein Zöllner mit der Lupe eine Wolke, dahinter stehen die nächsten an.','Die nächste Wolke bitte.','']],
'12-30':[['karte-fest','Eine Festtafel zieht sich wie eine Straße über die Berge. Schattenfüßler, Ohrenmensch, ein Mann mit dem Gesicht auf der Brust, ein Hundekopf, ein Walross im Zuber und ein gekrönter Löwe feiern. Ein Elefant bringt die Pastete, Windköpfe blasen Trompete, über der Stadt steht ein Feuerwerk.','Heute essen alle an einem Tisch.','']],
'01-01':[['karte-neujahr','Entdecker landen an einer Küste, hinter der die Karte noch leer ist. Der Kartograf hält die Feder bereit, einem Entdecker brummt der Kopf, die Fabelwesen des Landes reichen Eimer und Besen.','Neuland. Eingezeichnet ist noch nichts.','']],
'01-06':[['karte-dreikoenig','Die Heiligen Drei Könige beugen sich auf Kamel, Pferd und Elefant über eine riesige Karte und zeigen in verschiedene Richtungen. Der Stern über der Stadt gähnt.','Der Stern wartet schon eine ganze Weile.','']]}};
BILD.karte.sturm=[BILD.karte.regen[0]];
// Schlichte Wetterzeichen, 64 × 64
const WOLKE='M18 44a10 10 0 0 1 1-20 14 14 0 0 1 27-2 11 11 0 0 1 1 22z',ZEICHEN={sonne:'M32 20a12 12 0 1 0 .1 0zM32 6v7M32 51v7M6 32h7M51 32h7M14 14l5 5M45 45l5 5M14 50l5-5M45 19l5-5',wolken:WOLKE,regen:WOLKE+'M22 50l-3 8M33 50l-3 8M44 50l-3 8',schnee:WOLKE+'M21 53v.1M32 53v.1M43 53v.1M26 60v.1M38 60v.1',gewitter:WOLKE+'M34 46l-6 8h8l-6 8',nebel:'M12 22h30M20 32h32M10 42h34M24 52h22',sturm:'M8 26h30a7 7 0 1 0-7-7M8 36h42a7 7 0 1 1-7 7M8 46h20a6 6 0 1 1-6 6'};
const STILE=[['mittelalter','Mittelalter'],['karte','Alte Landkarte'],['schlicht','Schlicht']];let STIL='mittelalter';try{STIL=localStorage.wetterstil||STIL}catch(e){}
// d: Vorhersage oder null. Ohne Vorhersage zeigt der Kasten nur an Anlässen ein Bild.
// An Anlässen (MM-TT) gibt es das Festbild je Wetterlage als eigene Zeichnung: Datei <Festbild>-<Lage>.webp, dazu [Bildbeschreibung, Wettersatz]. Fehlt eine Lage, gilt ERSATZ
const ERSATZ={gewitter:'sturm',sturm:'regen',nebel:'wolken'};
const FEST={mittelalter:{
'12-30':{sonne:['Festtafel vor einer großen Sonne: Der gekrönte Hase trägt einen Strohhut, auf dem Helm des Ritters brät ein Ei, der Käse zerläuft über das Tischtuch.','Auf dem Ritter brät schon ein Ei.'],
wolken:['Festtafel unter müden Wolkengesichtern: Der Ritter rührt mit dem Löffel in einer Wolke, eine kleine Wolke sitzt auf einem Schemel am Tisch und trinkt mit.','Eine Wolke hat sich einfach dazugesetzt.'],
regen:['Festtafel im Regen: Der Hase sitzt unter einem Baldachin, der Bischofsmütze des Affen läuft das Wasser über, unter dem Tisch schwimmen Enten.','Der Wein wird heute von allein mehr.'],
schnee:['Verschneite Festtafel voller Eiszapfen: Alle tragen Schals, zwischen Hase und Ritter steht ein Schneemann, der Hund zieht den Schinken auf einem Schlitten.','Der Schneemann hat keine Einladung, aber einen Platz.'],
nebel:['Festtafel im Nebel: Nur die Gäste ragen heraus, zwischen den Tellern fährt ein kleines Segelschiff, der Ritter hält eine Laterne hoch.','Zwischen den Tellern kommt ein Schiff durch.'],
sturm:['Festtafel im Sturm: Braten, Brot, Käse und Bischofsmütze fliegen davon, der Ritter hält sich waagerecht am Tisch fest.','Der Braten ist schon unterwegs.']},
'01-01':{sonne:['Janus trinkt mit beiden Gesichtern vor einer Sonne, die ebenfalls zwei Gesichter hat. Das alte Jahr geht gebückt zur Tür hinaus, das neue reitet als kleiner König auf einer Schnecke herein.','Auch die Sonne hat heute zwei Gesichter.'],
wolken:['Janus trinkt unter Wolken mit Gesichtern. Ein Affe steht auf der Leiter und fegt die Wolken, das neue Jahr reitet mit einer Rakete auf der Schnecke herein.','Der Affe fegt schon einmal den Himmel.'],
regen:['Janus trinkt im Regen, ein Affe hält ihm ein großes Blatt über die Köpfe. Der Hund sitzt im Waschzuber, das neue Jahr reitet mit Schirm auf der Schnecke durchs Wasser.','Das neue Jahr hat an den Schirm gedacht.'],
schnee:['Janus sitzt im Schnee, beide Köpfe teilen sich einen Schal. Neben ihm steht ein Schneemann mit zwei Gesichtern, die Schnecke trägt Mütze und Stiefel.','Ein Schal reicht für beide Gesichter.']},
'01-06':{sonne:['Die Heiligen Drei Könige reiten auf Schnecke, Strauß und Fisch mit Beinen und halten die Hand vor die Augen. Eine riesige Sonne schielt auf den Stern, der mit verschränkten Armen vorangeht.','Der Stern hat heute Konkurrenz.'],
wolken:['Die Heiligen Drei Könige reiten durch Wolken und Dunst, der hinterste ist kaum noch zu sehen. Der Stern trägt eine Laterne und hält Ausschau.','Heute braucht sogar der Stern eine Laterne.'],
regen:['Die Heiligen Drei Könige reiten durch den Regen, einer gießt das Wasser aus seinem Goldgefäß. Der Stern trägt eine Kapuze und wringt sich aus, ein Hase zieht die Schatztruhe.','Der Stern ist nass bis auf die Zacken.'],
schnee:['Die Heiligen Drei Könige reiten in Schals durch den Schnee. Der Stern trägt Handschuhe und Eiszapfen, ein Hase zieht die Schatztruhe auf dem Schlitten.','Der Stern trägt heute Handschuhe.']}},
karte:{
'12-30':{sonne:['Festtafel auf der Landkarte vor einer großen Sonne. Die Gäste sitzen unter Hüten und dem eigenen Riesenfuß, der Elefant liegt mit der Pastete auf dem Rücken im Schatten.','Der Elefant macht erst einmal Pause.'],
wolken:['Festtafel auf der Landkarte unter dicken Wolken, in denen die Windköpfe schlafen. Auf den Hügeln stehen Leute auf Leitern und strecken sich nach den Wolken.','Von der Leiter kommt man fast heran.'],
regen:['Festtafel auf der Landkarte im Regen: Hinten feiern die Gäste in Booten weiter, der Elefant hält einen Schirm über die Pastete, aus den Trompeten läuft Wasser.','Wer hinten sitzt, braucht heute ein Boot.'],
schnee:['Verschneite Festtafel auf der Landkarte: Der Elefant bringt die Pastete auf Skiern, vor der Stadt laufen Leute Schlittschuh, das Walross badet im Eis.','Der Elefant ist auf Skiern gekommen.'],
nebel:['Festtafel auf der Landkarte im Nebel: Vom Walross ist nur die Schnauze zu sehen, dahinter ragen Pastete, Türme und eine Giraffe heraus.','Vom Walross sieht man nur noch die Schnauze.'],
sturm:['Festtafel auf der Landkarte im Gewittersturm: Der Elefant mit der Pastete und ein Mann mit riesigen Ohren heben ab, der Löwe hat eine wehende Mähne und keine Krone mehr.','Der Elefant ist abgehoben, die Pastete hält.']},
'01-01':{sonne:['Entdecker landen bei Sonnenschein an einer Küste, hinter der die Karte noch leer ist. Ein Mann mit riesigen Ohren fächelt ihnen Luft zu, ein anderer liegt im Schatten seines Fußes.','Mit großen Ohren kann man auch fächeln.'],
wolken:['Entdecker landen unter tief hängenden Wolken. Die Bewohner heben die Wolkendecke mit Händen und Fuß an, einer der Entdecker schaut durchs Fernrohr.','Einer hebt schon einmal die Wolken an.'],
regen:['Entdecker landen im strömenden Regen, der Kartograf zeichnet trotzdem. Ein Mann mit riesigen Ohren hat sie sich als Dach über den Kopf geklappt.','Große Ohren halten den Kopf trocken.'],
schnee:['Entdecker landen in einer verschneiten Gegend. Neben dem Kartografen steht ein Schneemann, die Bewohner haben sich in Ohren und Strickzeug gewickelt.','Der Schneemann war zuerst da.']},
'01-06':{sonne:['Die Heiligen Drei Könige beugen sich auf Kamel, Pferd und Elefant über eine riesige Karte. Hinter ihnen lacht eine große Sonne, daneben schmollt der Stern.','Die Sonne strahlt, der Stern ist beleidigt.'],
wolken:['Die Heiligen Drei Könige suchen mit einer Laterne auf ihrer riesigen Karte. Der Stern steckt halb in den Wolken, ein Begleiter hält mit dem Fernrohr nach ihm Ausschau.','Der Stern steckt in den Wolken fest.'],
regen:['Die Heiligen Drei Könige streiten im Regen über der durchnässten Karte. Der Elefant hält den Schirm lieber über den Begleiter, der seinen Stiefel ausleert.','Die Karte läuft aus, die Könige zeigen weiter.'],
schnee:['Die Heiligen Drei Könige fegen den Schnee von ihrer riesigen Karte. Der Elefant trägt Ohrenschützer, das Kamel Stiefel, am Weg steht ein Schneemann.','Der Schneemann kennt den Weg auch nicht.']}}};
// Landkarte: Wetterwörter aus Johannes Keplers Prognosticum auf 1604 und 1624 (Schreibweise dort)
const KEPLER='https://www.zobodat.at/pdf/Abhandlungen-Akademie-Bayern_25_0001-0061.pdf#page=24';
const ALT=d=>{const c=d.code,l=LAGE(c,d.boen);return l==='gewitter'?'Donner vnd platzregen':l==='sturm'?d.regen<50?'Sturmwind':'Sturmwind vnd regen':c<2?d.max>=25?'Schön heiß':d.max>=15?'Schön vnd warm':d.max>5?'Schön vnd trucken':'Schön kalt vnd trucken':c<3?'Ein gewülck':c<4?'Trüeb wetter':c<50?'Nüblich wetter':c<56?'Ein wenig regen':c===56||c===57||c===66||c===67?'Regen vnd gefror':c<68?'Regenwetter':c<78?'Schnee':c<83?'Platzregen':'Ein frischer Schnee'};
const Q=p=>p; // Bildpfad (die Vorschau setzt hier eingebettete Bilder ein)
const m=(t,k,s,c)=>{const n=document.createElement(t);if(s)n.textContent=s;if(c)n.className=c;k.append(n);return n};
// Tageszahl aus Figuren (assets/ziffer), im Stil Schlicht als normale Zahl. Bei 11 und 22 ist die zweite Figur eine andere, wenn es sie gibt
function ziffern(b,stil){const z=b.dataset.z||(b.dataset.z=b.textContent);b.replaceChildren();if(stil==='schlicht'){b.textContent=z;b.removeAttribute('role');return}
  b.setAttribute('role','img');b.setAttribute('aria-label',z);[...z].forEach((c,i)=>{const n=i&&z[0]===c&&(c==='1'||stil==='karte')?c+'b':c,g=m('img',b);g.src=Q('ziffer/'+stil+'-'+n+'.webp');g.alt=''})}
function stilwahl(s,bild){s.setAttribute('role','group');s.setAttribute('aria-label','Stil von Datum und Wetter');s.replaceChildren();
  STILE.forEach(([k,n])=>{const t=m('button',s,bild?'':n);if(bild){if(k!=='schlicht'){const g=m('img',t);g.src=Q('wetterbild/'+(k==='karte'?'karte-':'')+'sonne.webp');g.alt=''}m('span',t,n)}t.dataset.k=k;t.setAttribute('aria-pressed',k===STIL);t.onclick=()=>stilSetzen(k)})}
function stilSetzen(k){STIL=k;try{localStorage.wetterstil=k}catch(e){}document.documentElement.dataset.stil=k;leisten();
  D.forEach(a=>{const y=a.querySelector('.wx'),auf=!!y.querySelector('.info:not([hidden])');wetter(y,y.d||null);if(auf)y.querySelector('.i').click()});
  document.querySelectorAll('.stil button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k))}
// Lage der mitgemalten leeren Felder je Bild in Prozent: Zahlentafel [links, oben, Breite, Höhe], Wetterband [links, oben, Breite, Höhe]
const FELD={'dreikoenig-regen':[4.2,2.2,32.5,18.5,13.5,28.8,72.5,7.0],
  'dreikoenig-schnee':[4.1,2.5,38.4,19.5,21,29.5,58.5,5.6],
  'dreikoenig-sonne':[4.0,2.0,38.2,19.8,10.8,29.3,79.0,6.5],
  'dreikoenig-wolken':[4.5,2.3,38.2,20.5,14.5,26.7,70.5,4.5],
  'fest-nebel':[3.8,2.0,34.5,19.8,17.5,31.3,65,6.8],
  'fest-regen':[3.2,2.0,35.2,20.0,10.8,31.2,78.5,7.3],
  'fest-schnee':[3.5,2.3,39.8,20.2,16.5,29.5,67.2,7.0],
  'fest-sonne':[3.5,2.0,32.2,19.0,15.5,28.3,69.0,7.3],
  'fest-sturm':[4.2,2.3,39.0,21.7,15.0,29.2,71.0,7.2],
  'fest-wolken':[4.2,2.3,38.5,20.7,14.2,27.2,71.2,5.2],
  'gewitter':[4.0,2.2,33.8,18.8,11.0,24.3,77.8,7.0],
  'karte-dreikoenig-regen':[3.2,2.8,38.5,14.7,6.2,22.8,87.2,6.5],
  'karte-dreikoenig-schnee':[3.5,2.3,40.0,13.2,8.0,23.0,84.0,6.5],
  'karte-dreikoenig-sonne':[4.2,2.8,36.0,11.8,4.0,21.3,92.0,4.7],
  'karte-dreikoenig-wolken':[4.0,2.8,33.2,14.3,7.5,24.7,84.8,6.8],
  'karte-fest-nebel':[3.2,3.0,40.0,13.5,4.2,24.0,91.2,7.8],
  'karte-fest-regen':[3.2,1.8,38.5,13.8,7.8,21.0,83.8,7.0],
  'karte-fest-schnee':[4.0,2.5,40.5,12.5,7.2,23.7,86.0,6.8],
  'karte-fest-sonne':[4.5,2.7,37.8,12.7,12.8,21.5,80.8,6.2],
  'karte-fest-sturm':[3.2,2.3,34.8,12.8,5.2,20.2,89.8,7.3],
  'karte-fest-wolken':[4.0,3.0,40.2,13.3,7.2,23.5,85.2,6.5],
  'karte-gewitter':[4.5,2.7,38.2,14.5,7.5,25.3,85.8,6.0],
  'karte-nebel':[3.2,2.5,31.8,12.8,5.5,22.3,89.2,7.8],
  'karte-neujahr-regen':[3.5,2.2,34.2,14.3,7.2,22.5,85.0,8.2],
  'karte-neujahr-schnee':[3.2,2.8,38.2,15.5,5.0,25.3,90.2,9.2],
  'karte-neujahr-sonne':[4.2,2.8,37.5,13.0,11,22,78,7.5],
  'karte-neujahr-wolken':[2.8,2.7,40.8,14.2,5.8,24.0,88.5,7.3],
  'karte-sturm':[3.5,2.3,30.1,18.8,9.5,27.6,80.5,7.5],
  'karte-regen-2':[4.0,3.0,42.2,12.2,6.5,22.0,86.8,6.2],
  'karte-schnee':[5.2,2.5,34.5,12.8,9.0,22.7,82.0,6.3],
  'karte-sonne':[4.8,3.3,39.8,15.0,5.8,24.7,88.2,7.5],
  'karte-sonne-2':[4.2,2.8,41.2,14.2,6.8,24.3,86.5,4.8],
  'karte-wolken':[4.2,2.7,36.2,12.8,3.5,24.5,92.5,5.8],
  'karte-wolken-2':[3.2,2.3,35.5,13.2,10.2,23.0,79.5,7.5],
  'nebel':[4.5,2.7,41.2,24.8,11.2,33.2,78.0,5.5],
  'neujahr-regen':[3.2,2.3,36.8,21.5,13.2,32.2,69.5,7.0],
  'neujahr-schnee':[4.5,2.8,32.2,19.5,13.2,29.0,73.5,8.5],
  'neujahr-sonne':[2.2,1.7,39.5,20.8,16.8,27.5,67.2,8.8],
  'neujahr-wolken':[4.5,2.0,37.5,21.0,12.8,27.7,72.8,8.0],
  'regen':[4.2,2.7,38.5,21.3,12.0,27.5,75.8,6.5],
  'regen-2':[4.2,2.5,39.2,22.3,11.2,30.2,77.2,6.2],
  'schnee':[4.5,2.7,37.2,21.3,13.0,29.3,75.0,7.0],
  'sonne':[4.5,2.7,37.5,19.7,13.5,26.5,73.0,5.0],
  'sonne-2':[4.8,2.8,38.5,20.2,11.0,28.5,74.2,5.7],
  'sturm':[4.5,2.7,39.0,19.5,16.2,26.2,65.2,6.5],
  'wolken':[4.5,2.7,38.5,20.3,13.0,27.0,72.5,7.8],
  'wolken-2':[4.0,2.3,34.2,19.3,15.2,28.0,69.0,9.2]};
function wetter(x,d){const lage=d&&LAGE(d.code,d.boen),blatt=x.closest('article'),tag=blatt.dataset.d,mt=tag.slice(5),stil=STIL,B=BILD[stil]&&(BILD[stil][mt]||BILD[stil][lage]),bl=x.closest('.blatt');
  ziffern(blatt.querySelector('.top b'),stil);bl.classList.toggle('gross',!!B);bl.classList.toggle('lang',bl.querySelector('h1').textContent.length>22);
  x.d=d;x.hidden=!d&&!B;if(x.hidden)return;
  x.dataset.stil=stil;x.replaceChildren();const o=m('div',x,'','szene'),G=Math.round,lo=d&&G(d.min),hi=d&&G(d.max),minus=t=>t.replace(/-(?=\d)/g,'−'),nass=lage==='schnee'?'Schnee':'Regen';
  // Ohne Bild (Schlicht): Wetterzeichen, Temperatur und Regen in einer Zeile
  if(!B){const z=m('div',o,'','zahl'),v=document.createElementNS(SVG,'svg'),p=document.createElementNS(SVG,'path');v.setAttribute('viewBox','0 0 64 64');v.setAttribute('aria-hidden','true');p.setAttribute('d',ZEICHEN[lage]);v.append(p);z.append(v);
    const a=m('div',z),b=m('div',z);m('strong',a,minus(lo+' bis '+hi+' °C'));m('span',a,'Greven, '+(lage==='sturm'?'stürmisch':W(d.code)));m('strong',b,d.regen+' %');m('span',b,nass);return}
  // Das Bild füllt den Kopf des Blatts. Zahl, Gruß und Wetter stehen als Text in den mitgemalten Feldern. Festbilder ohne Vorhersage zeigen die Wolkenfassung
  const F=FEST[stil]&&FEST[stil][mt];let fl=lage||'wolken';while(F&&!F[fl]&&ERSATZ[fl])fl=ERSATZ[fl];const fest=F&&F[fl];
  const [name,alt,spruch,la,vor,url]=B[Math.round(Date.parse(tag)/864e5)%B.length],datei=fest?name+'-'+fl:name,f8=FELD[datei],gl=f8[0]+f8[2]+(stil==='karte'?5.5:4.5);
  [['z',f8.slice(0,4)],['g',[gl,1,98.5-gl,f8[1]+f8[3]]],['w',f8.slice(4)]].forEach(([k,f])=>['l','o','b','h'].forEach((n,i)=>bl.style.setProperty('--'+k+n,(i%2?f[i]*1.5:f[i]).toFixed(2)+'cqw')));
  const i=m('img',o),w=m('div',o,'','feld');i.src=Q('wetterbild/'+datei+'.webp');i.alt=fest?fest[0]:alt;w.classList.toggle('ohne',!d);bl.style.setProperty('--ws',Math.min(5.4,f8[6]*.077).toFixed(2)+'cqw');bl.style.setProperty('--wf',Math.max(.82,Math.min(1,f8[7]*.139)).toFixed(3));
  if(!d)m('strong',w,la||spruch);
  else if(stil==='karte'){m('strong',w,minus((lo<hi?lo+' biß '+hi:''+hi)+' Grad'));const alt=ALT(d).replace(/ vnd regen/i,'');m('span',w,alt+', '+(/^(ein (wenig|frischer) |platz)?(regen|schnee)/i.test(alt)?'':nass+' ')+d.regen+' von 100')}
  else{m('strong',w,minus(lo+' bis '+hi+' °C'));m('strong',w,d.regen+' % '+nass)}
  // Der Spruch zum Wetterbild und seine Vorbilder klappen beim Tipp aufs Bild oder auf das i auf
  const k=m('button',o,'i','i'),f=m('div',x,'','info');k.setAttribute('aria-label','Was das Bild zeigt');k.setAttribute('aria-expanded',false);f.hidden=true;
  k.onclick=i.onclick=()=>{f.hidden=!f.hidden;k.setAttribute('aria-expanded',!f.hidden)};
  if(la)m('i',f,la).lang='la';m('b',f,spruch);if(fest&&d)m('p',f,fest[1]);
  const q=m('small',f,'Mit KI gezeichnet'+(url?'. Echtes Vorbild: ':stil==='karte'?', frei nach Landkarten um 1600.':', frei nach gotischen Randfiguren.'));if(url)m('a',q,vor).href=url;if(d&&stil==='karte'){q.append(url?'. Temperatur nach Celsius (geb. 1701), Wetterwörter nach ':' Temperatur nach Celsius (geb. 1701), Wetterwörter nach ');m('a',q,'Johannes Keplers Vorhersagen für 1604 und 1624').href=KEPLER}}
if(!STILE.some(s=>s[0]===STIL))STIL='mittelalter';document.documentElement.dataset.stil=STIL;leisten();
stilwahl(document.querySelector('#intro .stil'),1);
const SK=document.querySelector('.stilknopf'),SF=document.querySelector('.stilfeld'),feld=z=>{SF.hidden=!z;SK.setAttribute('aria-expanded',z)};stilwahl(SF.querySelector('.stil'),1);
SK.onclick=()=>feld(SF.hidden);SF.addEventListener('click',e=>{if(e.target.closest('.stil button'))feld(false)});document.addEventListener('click',e=>{if(!e.target.closest('.wahl'))feld(false)});document.addEventListener('keydown',e=>{if(e.key==='Escape')feld(false)});
// Das Wetter der letzten Wochen bleibt auf dem Gerät, damit ältere Blätter ihr Bild behalten
let ALTWETTER={};try{ALTWETTER=JSON.parse(localStorage.wetter||'{}')}catch(e){}
D.forEach(a=>wetter(a.querySelector('.wx'),ALTWETTER[a.dataset.d]||null));
// Vor dem ersten Blatt steht das heutige Wetter schon auf dem ersten Blatt.
// Testleiste oben, nur in der Testzeit und auf der Testseite
let ECHT=null,TW=null;
if(TESTZEIT){const t=m('div',document.body,'','test');document.body.prepend(t);
  if(!TESTSEITE){const b=m('button',t,TEST?'Nur heute zeigen':'Alle Tage ansehen');b.onclick=()=>{try{localStorage.alletage=TEST?'0':'1'}catch(e){}location.reload()}}
  TW=m('select',t);TW.setAttribute('aria-label','Wetter zum Testen');[['Echtes Wetter',''],['Sonne',[0,-4,3,0,10]],['Wolken',[3,1,5,20,15]],['Regen',[63,3,7,90,20]],['Schnee',[73,-3,1,80,20]],['Nebel',[45,-1,3,10,5]],['Sturm',[61,5,9,70,85]],['Gewitter',[95,4,11,80,50]]].forEach(([n,w])=>TW.add(new Option(n,w?JSON.stringify(w):'')));
  TW.onchange=()=>{const w=TW.value&&JSON.parse(TW.value),d=w?{code:w[0],min:w[1],max:w[2],regen:w[3],boen:w[4]}:ECHT;D.forEach(a=>wetter(a.querySelector('.wx'),d))};
  if(!TESTSEITE)m('small',t,'Testleiste. Sie verschwindet am 30. Dezember von selbst.')}
const wt=heute<A[0].dataset.d?0:h;
if(wt>=0)fetch('https://api.open-meteo.com/v1/forecast?latitude=52.09&longitude=7.61&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_gusts_10m_max&hourly=weather_code,precipitation_probability&timezone=Europe%2FBerlin&forecast_days=1').then(r=>r.json()).then(j=>{
  const d=TAGESWETTER(j);
  // Mit ?test bekommt jeder Tag die Vorhersage von heute, damit überall ein Bild zu sehen ist
  ECHT=d;if(!TW||!TW.value)(TEST?D:[D[wt]]).forEach(a=>wetter(a.querySelector('.wx'),d));if(h>=0){ALTWETTER[heute]=d;Object.keys(ALTWETTER).sort().slice(0,-60).forEach(k=>delete ALTWETTER[k]);try{localStorage.wetter=JSON.stringify(ALTWETTER)}catch(e){}}}).catch(()=>{});
// Einführung: beim ersten Start, danach über den Knopf am Ende des Blatts
const I=document.querySelector('#intro'),IS=I.querySelector('.seiten'),IW=I.querySelector('.weiter'),IP=I.querySelector('.punkte');
if(PRIV.name)I.querySelector('.fuer').textContent='Für '+PRIV.name+'. ';
const seite=()=>Math.round(IS.scrollLeft/IS.clientWidth),punkt=()=>{const n=seite();IP.textContent=(n+1)+' / '+IS.children.length;IW.textContent=n<IS.children.length-1?'Weiter':'Los geht’s';I.querySelector('.zu').style.visibility=n<IS.children.length-1?'':'hidden'};
// Musik zur Einführung: als Blob geladen, weil ältere Fassungen der App keinen Audiotyp ausliefern. Beginnt mit dem ersten Tippen.
const TON=I.querySelector('.ton');let LIED=null,still=false;
fetch('musik.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>{LIED=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/mpeg'})));LIED.loop=true;LIED.volume=.7;TON.hidden=false;['play','pause'].forEach(e=>LIED.addEventListener(e,()=>TON.setAttribute('aria-pressed',!LIED.paused)));if(I.open)spiel()}).catch(()=>{});
const spiel=()=>{if(LIED&&!still&&LIED.paused)LIED.play().catch(()=>{})},stopp=()=>{if(LIED)LIED.pause()};
TON.onclick=()=>{still=LIED.paused?false:true;still?stopp():spiel()};
I.addEventListener('click',e=>{if(I.open&&!e.target.closest('.ton,.zu'))spiel()});I.addEventListener('close',stopp);
document.addEventListener('visibilitychange',()=>{document.hidden?stopp():I.open&&spiel()});
const intro=()=>{I.showModal();IS.scrollLeft=0;punkt();if(LIED){LIED.currentTime=0;spiel()}},introZu=()=>{I.close()};
I.addEventListener('close',()=>{try{localStorage.intro='2'}catch(e){}});IS.addEventListener('scroll',punkt,{passive:true});
IW.onclick=()=>{const n=seite();n<IS.children.length-1?IS.scrollTo({left:(n+1)*IS.clientWidth,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}):introZu()};I.querySelector('.zu').onclick=introZu;
document.querySelector('.einf').onclick=intro;
let gesehen=1;try{gesehen=localStorage.intro}catch(e){}if(gesehen!=='2'&&!TEST)intro();
