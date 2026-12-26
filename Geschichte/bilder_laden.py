"""Holt zu texte/bildwahl.json die Lizenzangaben und Vorschaubilder (960 px) von Wikimedia Commons.
Aufruf: python bilder_laden.py bildwahl.json ZIELORDNER
Schreibt ZIELORDNER/meta.json und ZIELORDNER/bilder/<id>.<endung>. Kann jederzeit abgebrochen und neu gestartet werden.
Fragt immer nur eine Datei auf einmal ab und wartet, wenn der Server das verlangt (Retry-After)."""
import json, os, re, sys, time, urllib.error, urllib.parse, urllib.request
A = {'User-Agent': 'calendar-research/1.0'}
API = 'https://commons.wikimedia.org/w/api.php'
wahl = json.load(open(sys.argv[1], encoding='utf-8')); Z = sys.argv[2]; B = os.path.join(Z, 'bilder'); os.makedirs(B, exist_ok=True)
MP = os.path.join(Z, 'meta.json'); M = json.load(open(MP, encoding='utf-8')) if os.path.exists(MP) else {}


def hole(url, daten=None, pause=1.0):
    for versuch in range(8):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, daten, A), timeout=90) as r: d = r.read()
            time.sleep(pause); return d
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503): print('  HTTP', e.code, url[:120], flush=True); return None
            w = e.headers.get('Retry-After', ''); w = int(w) if w.isdigit() else 30
            print('  Server bittet um Pause:', w, 's', flush=True); time.sleep(w + 5 * (versuch + 1))
        except Exception as e:
            print('  Fehler', e, flush=True); time.sleep(15)
    return None


namen = sorted({x['datei'] for x in wahl}); offen = [n for n in namen if n not in M]
for i in range(0, len(offen), 50):
    b = offen[i:i + 50]
    q = {'action': 'query', 'format': 'json', 'formatversion': '2', 'prop': 'imageinfo', 'iiprop': 'url|size|mime|extmetadata', 'iiurlwidth': '960', 'redirects': '1',
         'iiextmetadatafilter': 'LicenseShortName|LicenseUrl|Artist|Credit|ImageDescription|DateTimeOriginal|Attribution|Restrictions', 'titles': '|'.join('File:' + n for n in b)}
    d = hole(API, urllib.parse.urlencode(q).encode(), 5)
    if not d: print('Lizenzabfrage abgebrochen, bitte später neu starten'); break
    q = json.loads(d)['query']; norm = {x['from']: x['to'] for x in q.get('normalized', [])}; um = {x['from']: x['to'] for x in q.get('redirects', [])}
    S = {p['title']: p for p in q['pages']}
    for n in b:
        t = norm.get('File:' + n, 'File:' + n); t = um.get(t, t); ii = (S.get(t) or {}).get('imageinfo')
        M[n] = None if not ii else {'titel': t, 'w': ii[0]['width'], 'h': ii[0]['height'], 'mime': ii[0]['mime'], 'thumb': ii[0].get('thumburl'), 'url': ii[0]['url'],
                                    'e': {k: v['value'] for k, v in ii[0].get('extmetadata', {}).items()}}
    json.dump(M, open(MP, 'w', encoding='utf-8'), ensure_ascii=False, indent=0); print('Lizenzen', len(M), 'von', len(namen), flush=True)
da = {os.path.splitext(f)[0] for f in os.listdir(B)}; fehl = []
for k, x in enumerate(wahl):
    m = M.get(x['datei'])
    if x['id'] in da: continue
    if not m: fehl.append(x['id']); continue
    u = m['thumb'] or m['url']; d = hole(u, None, 1.5)
    if not d: fehl.append(x['id']); continue
    e = re.sub(r'[^a-z]', '', os.path.splitext(urllib.parse.urlparse(u).path)[1].lower()) or 'jpg'
    with open(os.path.join(B, x['id'] + '.' + e), 'wb') as f: f.write(d)
    if k % 25 == 0: print('Bilder', k, 'von', len(wahl), flush=True)
print('FERTIG. Bilder:', len(os.listdir(B)), 'ohne Bild:', len(fehl), ' '.join(fehl))
