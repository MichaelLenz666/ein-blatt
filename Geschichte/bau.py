"""Baut assets/index.html aus texte/woche*.py und texte/jahr/*.txt. Aufruf: python3 Geschichte/bau.py"""
import datetime, glob, html, importlib, json, re, sys
from pathlib import Path
from PIL import Image
G = Path(__file__).resolve().parent
sys.path.insert(0, str(G / 'texte')); sys.dont_write_bytecode = True
T = {}
for f in sorted(glob.glob(str(G / 'texte/woche*.py'))): T.update(importlib.import_module(Path(f).stem).T)
from jahrestexte import T as JT, quelle
T.update(JT)
from wort import W
from platt import P as PLATT
import kalender
B = {b['id']: b for b in json.loads((G / 'texte/bilder.json').read_text())}
def setze(t, ids):
    """Bilder ohne feste Stelle im Text einsetzen: im Hauptblatt nach dem Vorspann und vor den Kästen, sonst nach dem ersten Absatz."""
    def nach_absatz(x, i): return x.replace('</p>', f'</p>@{i}@', 1)
    for i in ids:
        r = B[i]['rubrik']
        if r == 'H':
            a, h, x, q = t['haupt']
            if '@' not in x: x = nach_absatz(x, i)
            else:
                k = x.rfind('<div class="two">'); k = len(x) if k < 0 else k
                x = f'{x[:k]}@{i}@{x[k:]}'
            t['haupt'] = (a, h, x, q)
        elif r == 'F' and t['fund']: t['fund'] = (t['fund'][0], nach_absatz(t['fund'][1], i))
        elif r == 'K': t['kzg'] = (t['kzg'][0], nach_absatz(t['kzg'][1], i))
        elif r[0] == 'J' and any(str(h[0]) == r[1:] for h in t['heute']):  # J1851: unter der Jahreszeile
            t['heute'] = [(*h[:3], i) if str(h[0]) == r[1:] else h for h in t['heute']]
        else: print('Bild ohne Stelle:', i)
for d, t in JT.items():
    x = json.dumps(t, ensure_ascii=False)
    setze(t, [i for i, b in B.items() if b['tag'] == d[5:] and i not in x])
TAGE = 'Montag Dienstag Mittwoch Donnerstag Freitag Samstag Sonntag'.split()
MONATE = 'Januar Februar März April Mai Juni Juli August September Oktober November Dezember'.split()
def fig(i):
    b = B[i]; w, h = Image.open(G / f'assets/bilder/{i}.jpg').size
    lu = (b['lizenz_url'] or '').replace('http://', 'https://')
    if lu.startswith('//'): lu = 'https:' + lu
    li = f'<a href="{html.escape(lu)}">{b["lizenz"]}</a>' if lu and b['lizenz'] != 'gemeinfrei' else b['lizenz']
    u = b['unterschrift']
    return f'<figure{" class=hoch" if h > w * 1.05 else ""}><img loading="lazy" src="bilder/{i}.jpg" width="{w}" height="{h}" alt="{html.escape(u)}"><figcaption>{u}<small>Bild: {html.escape(b["urheber"])}, {li}, <a href="{html.escape(b["quelle"])}">Wikimedia Commons</a></small></figcaption></figure>'
im = lambda s: re.sub(r'@([\w-]+)@', lambda m: fig(m[1]), s)
ul = lambda q: '<ul>' + ''.join(f'<li>{x}</li>' for x in q) + '</ul>'
# texte/mehr.json: je Tag und Rubrik ein Artikel zum Weiterlesen (J+Jahr, H, N, F, K), Schreibweise wie bei den Quellen
MEHR = json.loads((G / 'texte/mehr.json').read_text())
def link(url, name): return f'<p class="mehr"><a href="{url}">Mehr dazu: <span>{name}</span></a></p>'
def mehr(d, s):
    z = MEHR[d][s]
    name = re.sub(r'^en:|\s*<http.*|\s\([^)]*\)$', '', z)
    return link(re.search('href="([^"]+)', quelle(z))[1], name + (' (englisch)' if z.startswith('en:') else ''))
def mehr_wort(q):
    url, wort = re.search(r'href="(https://www\.dwds\.de/[^"]+)">([^<]+)', q).groups()
    return link(url, f'„{wort}“ im Etymologischen Wörterbuch')
KUPER = 'https://www.hallo-wippingen.de/wp/wp-content/uploads/2022/11/PlattdeutschesWoerterbuch_2022.pdf'
def platt(d):
    thema, regel, ms, el, en, de, tx, satz, sinn = PLATT[d]
    region = f'<small>Im Emsland: {el}</small>' if el and el.lower() != ms.lower() else ''
    eng = ' eng' if len(ms) + len(en) + len(de) > 19 else ''  # lange Wörter kleiner setzen
    return (f'<dl class="drei{eng}"><div><dt>Platt</dt><dd>{ms}{region}</dd></div><div><dt>Englisch</dt><dd lang="en">{en}</dd></div><div><dt>Hochdeutsch</dt><dd>{de}</dd></div></dl>'
            f'<p>{tx}</p><p class="satz"><i>{satz}</i>{sinn}</p><details><summary>Diese Woche: {thema}</summary><p>{regel}</p></details>')
def platt_quellen(d):
    if d not in PLATT: return []
    w = PLATT[d][5].split(',')[0]
    return [link(f'https://www.dwds.de/wb/etymwb/{w}', f'„{w}“ im Etymologischen Wörterbuch') + ' (für „Platt, fast Englisch“)',
            f'Emsländer Formen: Bernd Kuper, {link(KUPER, "Plattdeutsches Wörterbuch")}, Wippingen 2022. Platt wird von Ort zu Ort anders gesprochen und geschrieben. Die Übungssätze sind selbst gebildet.']
def zeile(D):
    """Das Datum im römischen Kalender und im Revolutionskalender, unten im Datums- und Wetterblock."""
    datum, f, n, artikel = kalender.revolution(D)
    url = re.search('href="([^"]+)', quelle(artikel))[1]
    notiz = kalender.NOTIZ.get(' '.join(datum.split()[:2]), '')
    return (f'<dl class="kal"><dt>Bei den Römern</dt><dd>{kalender.rom(D)}</dd><dt>Im Revolutionskalender</dt>'
            f'<dd><a href="{url}">{datum}</a>, {f if f == n else f"{f} ({n})"}{f"<small>{notiz}</small>" if notiz else ""}</dd></dl>')
ICON = {'Schule damals': 'schule-damals', 'Schule heute': 'schule-heute', 'Vor der Haustür': 'haustuer'}
KUNST = (G / 'texte/kunst.svg').read_text()  # Holzschnitt-Icons als SVG-Symbole
def icon(n): return f'<svg class="ic" aria-hidden="true"><use href="#i-{n}"/></svg>'
def teil(n, titel, inhalt, k=''): return f'<section class="{k or n}" data-t="{titel}" data-i="{n}"><header>{icon(n)}<em>{titel}</em></header>{inhalt}</section>'
SPRUCH = {z.split('|')[0]: z.rstrip('\n').split('|')[1:] for z in (Path(__file__).parent / 'texte/sprueche.txt').read_text().splitlines() if z[:1] != '#'}
def spruch(d):
    """Spruch des Tages (texte/sprueche.txt). Eine Übersetzung öffnet sich per Tipp."""
    s, deutsch, quelle, sprache = SPRUCH[d]
    kopf = f'<small>Spruch des Tages</small><i{' lang="la"' if sprache == 'la' else ''}{' class="lang"' if len(s) > 46 else ''}>{s}</i><span>{quelle}</span>'
    return f'<details class="sdt"><summary>{kopf}</summary><p>{deutsch}</p></details>' if deutsch else f'<div class="sdt">{kopf}</div>'


def tag(d, t):
    D = datetime.date.fromisoformat(d)
    # t["satz"] (Vorspann) wird seit dem gemeinsamen Datums- und Wetterblock nicht mehr gezeigt
    o = f'<article data-d="{d}" hidden><div class="blatt"><header class="top"><b>{D.day}</b><h1>{t.get("gruss", "Guten Morgen")}</h1><p>{TAGE[D.weekday()]}, {D.day}. {MONATE[D.month-1]} {D.year}</p></header><div class="wx" hidden></div>{spruch(d)}{zeile(D)}</div>'
    x = ''
    for j, ti, tx, b in t['heute']:  # j < 0: Jahr v. Chr. (ein Jahr 0 gibt es nicht)
        vor, jahr = (D.year - j - 1, f'{-j} <small>v. Chr.</small>') if j < 0 else (D.year - j, j)
        x += f'<div class="row"><p class="yr"><b>{jahr}</b>vor {vor} {"Jahr" if vor == 1 else "Jahren"}</p><div><h3>{ti}</h3><p>{tx}</p>{fig(b) if b else ""}{mehr(d, f"J{j}")}</div></div>'
    o += teil('heute', 'Heute vor …', x)
    r, h, tx, q = t['haupt']
    o += teil(ICON.get(r, 'fund'), r, f'<h2>{h}</h2>{im(tx)}{mehr(d, "H")}<details><summary>Quellen und Vorbehalte</summary>{ul(q)}</details>', 'haupt')
    f, a, e, b = t['nuss']
    o += teil('nuss', 'Kleine Nuss für Nerds', f'<h2>{f}</h2><details><summary>Auflösung zeigen</summary><p><strong>{a}</strong> {e}</p>{fig(b) if b else ""}{mehr(d, "N")}</details>')
    if d in W: o += teil('wort', 'Wortgeschichte', f'<h2>{W[d][0]}</h2>{W[d][1]}{mehr_wort(W[d][2][0])}')
    if t['fund']: o += teil('fund', 'Fundstück', f'<div class="karte"><h2>{t["fund"][0]}</h2>{im(t["fund"][1])}{mehr(d, "F")}</div>')
    if d in PLATT: o += teil('platt', 'Platt, fast Englisch', platt(d))
    o += teil('glauben', 'Kaum zu glauben', f'<h2>{t["kzg"][0]}</h2>{im(t["kzg"][1])}{mehr(d, "K")}')
    return o + f'<section class="ende">{icon("quellen")}<p>Das war dein Blatt für heute.</p><details><summary>Quellen für die kurzen Teile</summary>{ul(t["q"] + (W[d][2] if d in W else []) + platt_quellen(d))}</details></section></article>\n'
# Einführung: eine Seite je Funktion. Figuren in assets/einfuehrung/, Musik in assets/musik.mp3
def folie(bild, titel, text, mehr='', alt=''):
    b = f'<img class="fig" src="einfuehrung/{bild}.webp" alt="{alt}">' if bild else ''
    return '<div>' + b + '<h2>' + titel + '</h2>' + ''.join('<p>' + x + '</p>' for x in text) + mehr + '</div>\n'
INTRO = '<dialog id="intro" aria-label="Einführung"><button class="ton" aria-pressed="false" aria-label="Musik" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3.500l11-2V16.500a3.500 3 0 1 1-2-2.700V6.300L11 7.600V18.500a3.500 3 0 1 1-2-2.700z"/><path class="aus" d="M3 2.500L21.500 21l-1.400 1.400L1.600 3.900z"/></svg></button><div class="seiten">\n' + ''.join((
    folie('kapelle', 'Blätter für ein Jahr', ['<span class="fuer"></span>365 Tage, 365 Blätter. Jeden Morgen liegt ein neues bereit.', 'Die Kapelle hat extra geübt. Zweimal.'], alt='Hase mit Trommel, Schwein mit Dudelsack und Katze mit Fiedel'),
    folie('', 'Das Datum lebt', ['Oben bilden Figuren die Zahl des Tages. Bitte nicht füttern.', 'Darunter steht derselbe Tag bei den Römern und im Kalender der Französischen Revolution. Dort gehörte ein Tag der Kuh und ein anderer dem Mist.']).replace('<h2>', '<p class="z365" role="img" aria-label="30"><img src="ziffer/mittelalter-3.webp" alt=""><img src="ziffer/mittelalter-0.webp" alt=""></p><h2>', 1),
    folie('frosch', 'Das Wetter für Greven', ['Das große Bild zeigt, was draußen los ist. Regnet es im Bild, nimm einen Schirm mit. Ein Blatt tut es zur Not auch.', '<strong>Tipp auf das Bild</strong>, wenn du wissen willst, was die Figuren da treiben.'], alt='Frosch mit Bischofsmütze unter einem Blatt, über ihm regnet eine kleine Wolke'),
    folie('', 'Wie hättest du es gern?', ['Mittelalter, Landkarte oder schlicht. Mit dem Pinsel oben rechts kannst du es dir jederzeit anders überlegen.'], '<div class="stil gross"></div>'),
    folie('esel', 'Spruch des Tages', ['Meist Latein, manchmal bissig. Ein Tipp darauf zeigt die Übersetzung.', 'Du brauchst sie natürlich nicht. Sie ist für den Esel.'], alt='Esel mit Brille und roter Kappe vor einem großen Buch'),
    folie('schnecke', 'Heute vor …', ['Was an diesem Tag geschah, mal vor 40 Jahren, mal vor 2000.', 'Wir reisen mit unserem schnellsten Tier.'], alt='Ritter mit Sanduhr reitet auf einer riesigen Schnecke'),
    folie('fuchs', 'Das Hauptblatt', ['Mal Schule, mal die eigene Gegend, mal ein großer Fund.', 'Für die Schulthemen konnten wir einen erfahrenen Pädagogen gewinnen. Die Klassen werden allerdings immer kleiner.'], alt='Fuchs im Lehrertalar unterrichtet zwei Gänse'),
    folie('eichhorn', 'Kleine Nuss für Nerds', ['Jeden Tag eine Frage. Erst knacken, dann aufklappen.', 'Hilfsmittel sind erlaubt, sofern sie in eine Pfote passen.'], alt='Eichhörnchen mit Helm und Hammer vor einer ängstlichen Walnuss'),
    folie('ruebe', 'Wortgeschichte', ['Jeden Tag ziehen wir ein Wort mit der Wurzel heraus.', 'Manche wehren sich.'], alt='Mönch zieht an einer Rübe, deren Wurzel ein mürrisches Gesicht hat'),
    folie('dachs', 'Fundstück', ['Etwas aus einer ganz anderen Ecke, frisch ausgegraben.', 'Nicht an jedem Tag. Der Dachs hat auch mal frei.'], alt='Dachs hebt eine Vase aus einem Loch, darin sitzt ein Maulwurf'),
    folie('vettern', 'Platt, fast Englisch', ['Plattdeutsch und Englisch sind alte Verwandte. Nach dem zweiten Bier verstehen sie sich immer noch.', 'Jeden Tag ein Wort, das es beweist.'], alt='Kuh im Bauernkittel und Löwe mit Krone stoßen mit Bierkrügen an'),
    folie('huhn', 'Kaum zu glauben', ['Klingt erfunden, ist aber wahr.', 'Außer dem Herrn auf dem Huhn. Der ist erfunden.'], alt='Ritter reitet auf einem riesigen Huhn und schwingt einen Fisch als Schwert'),
    folie('katze', 'So blätterst du', ['Nach rechts wischen zeigt den Tag davor. Die Symbole unten springen direkt zur Rubrik.', '„Mehr dazu“ führt jeweils zu einem längeren Artikel, falls du noch Zeit hast, bevor es klingelt.'], alt='Katze blättert mühsam eine riesige Seite um'),
    folie('affe', 'Wer das gemacht hat', ['Gezeichnet hat eine KI, frei nach gotischen Randfiguren und Landkarten um 1600. Sie spielt auch die Musik: „Happy Birthday“, falls die Kapelle es nicht deutlich genug gemacht hat.', 'Auf der Landkarte spricht das Wetter wie Johannes Kepler in <a href="https://www.zobodat.at/pdf/Abhandlungen-Akademie-Bayern_25_0001-0061.pdf#page=24">seinen Vorhersagen für 1604 und 1624</a>. Die Daten liefert <a href="https://open-meteo.com/">Open-Meteo.com</a>. Die Quellen stehen auf jedem Blatt ganz unten.'], alt='Affe schreibt mit dem Schwanz, in jeder Hand eine Banane'),
)) + '</div><div class="fuss"><button class="zu">Überspringen</button><span class="punkte" aria-hidden="true"></span><button class="weiter">Weiter</button></div></dialog>'
seite = f'''<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Geschichtskalender</title><link rel="stylesheet" href="stil.css"><script>try{{document.documentElement.dataset.farbe=localStorage.farbe||'blau';document.documentElement.dataset.stil=localStorage.wetterstil||'mittelalter'}}catch(e){{}}</script></head><body>
{KUNST}
<div class="wahl"><button aria-label="Tag zurück">‹</button><select aria-label="Tag wählen"></select><button aria-label="Tag vor">›</button><button class="stilknopf" aria-label="Stil wechseln" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 3.5c-3.6 1.7-7.4 5-10.1 8.7l2.4 2.4c3.700-2.700 7-6.500 8.700-10.100zM9.200 13.500c-2.300.1-3.500 1.500-3.700 3.400-.1 1.300-.8 2.100-2.200 2.600 1 .9 2.500 1.300 3.900 1.200 2.500-.2 4.200-2 4.200-4.900z"/></svg></button><div class="stilfeld" hidden><p>Welcher Stil soll es sein?</p><div class="stil gross"></div><p>Farbe des Kalenders</p><div class="farben" role="group" aria-label="Farbe des Kalenders"><button data-f="blau">Preußischblau</button><button data-f="gruen">Schultafel</button><button data-f="rot">Ochsenblut</button><button data-f="schwarz">Druckerschwärze</button></div></div></div>
<p class="hinweis" hidden>Für heute gibt es noch kein Blatt. Das hier ist das letzte.</p>
{''.join(tag(d, t) for d, t in sorted(T.items()))}<div class="unten"><p><button class="einf">Einführung ansehen</button> Wetterdaten: <a href="https://open-meteo.com/">Open-Meteo.com</a></p></div>{INTRO}<nav class="register" aria-label="Rubriken"></nav><script src="privat.js"></script><script src="lesen.js"></script></body></html>
'''
(G / 'assets/index.html').write_text(seite)
print(len(T), 'Tage,', len(re.findall('<figure', seite)), 'Bilder')
