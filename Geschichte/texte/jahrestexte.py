"""Liest texte/jahr/*.txt (Tage ab 14. Januar 2027) und liefert T im selben Aufbau wie woche*.py.

Kürzel am Zeilenanfang:
  # 2027-01-14          neuer Tag
  G …                   abweichender Gruß
  S …                   Satz des Tages
  J 1517|Titel|Text|Bild-ID          Heute vor … (Bild optional, mehrfach möglich)
  H Rubrik|Titel        Hauptblatt, F Titel: Fundstück, K Titel: Kaum zu glauben
  N Frage|Antwort|Erklärung|Bild-ID  Kleine Nuss
  Q Label: Quelle; Quelle            Quellen der kurzen Teile, QH …: Quellen des Hauptblatts
Folgezeilen gehören zum letzten H, F oder K: der erste Absatz des Hauptblatts ist der Vorspann,
"## " Zwischentitel, "- Label: Text" Zeitleiste, "+ Titel: Text" zweispaltige Kästen (immer paarweise), "@id@" Bild.
Quellen: "Titel" = deutscher Wikipedia-Artikel, "en:Titel" = englischer, "Name <https://…>" = freier Link.
"""
import html, re, urllib.parse
from pathlib import Path

def quelle(q):
    q = q.strip()
    m = re.match(r'(.*?)\s*<(https?://[^>]+)>$', q)
    if m: return f'<a href="{html.escape(m[2])}">{m[1]}</a>'
    l, t = ('en', q[3:]) if q.startswith('en:') else ('de', q)
    return f'<a href="https://{l}.wikipedia.org/wiki/{urllib.parse.quote(t.replace(" ", "_"), safe="():,/")}">Wikipedia{" (englisch)" if l == "en" else ""}, {t}</a>'

def koerper(zeilen, vorspann):
    o, i = [], 0
    while i < len(zeilen):
        z = zeilen[i]
        if z.startswith('## '): o.append(f'<h3>{z[3:]}</h3>')
        elif z.startswith('@'): o.append(z)
        elif z.startswith('- '):
            li = ''
            while i < len(zeilen) and zeilen[i].startswith('- '):
                a, b = zeilen[i][2:].split(': ', 1); li += f'<li><b>{a}</b><span>{b}</span></li>'; i += 1
            o.append(f'<ol class="t">{li}</ol>'); continue
        elif z.startswith('+ '):
            k = [x[2:].split(': ', 1) for x in zeilen[i:i + 2]]
            assert all(x.startswith('+ ') for x in zeilen[i:i + 2]) and len(k) == 2, z
            o.append('<div class="two">' + ''.join(f'<div><h4>{a}</h4><p>{b}</p></div>' for a, b in k) + '</div>'); i += 1
        else: o.append(f'<p class="lead">{z}</p>' if vorspann and not o else f'<p>{z}</p>')
        i += 1
    return ''.join(o)

def lies(text):
    T, t, ziel = {}, None, None
    for z in text.split('\n'):
        z = z.strip()
        if not z: continue
        if z.startswith('# '):
            t = T[z[2:].strip()] = dict(heute=[], fund=None, q=[], _={}); ziel = None; continue
        m = re.match(r'(G|S|J|H|F|K|N|QH|Q) (.*)', z)
        if not m: t['_'][ziel].append(z); continue
        k, r = m.groups(); p = [x.strip() for x in r.split('|')]
        if k == 'G': t['gruss'] = r
        elif k == 'S': t['satz'] = r
        elif k == 'J': t['heute'].append((int(p[0]), p[1], p[2], p[3] if len(p) > 3 else None))
        elif k == 'N': t['nuss'] = (p[0], p[1], p[2], p[3] if len(p) > 3 else None)
        elif k in 'HFK': ziel = k; t['_'][k] = []; t[k] = p
        else:
            l, _, q = r.partition(': ')
            t.setdefault('qh' if k == 'QH' else 'q', []).append((l + ': ' if l != '-' else '') + ', '.join(quelle(x) for x in q.split(';')))
    for d, t in T.items():
        b = t.pop('_')
        t['haupt'] = (*t.pop('H'), koerper(b['H'], True), t.pop('qh'))
        t['kzg'] = (t.pop('K')[0], koerper(b['K'], False))
        if 'F' in b: t['fund'] = (t.pop('F')[0], koerper(b['F'], False))
        assert t['heute'] and t['satz'] and t['nuss'] and t['q'], d
    return T

T = {}
for f in sorted((Path(__file__).resolve().parent / 'jahr').glob('*.txt')):
    neu = lies(f.read_text()); assert not T.keys() & neu.keys(), f; T.update(neu)
