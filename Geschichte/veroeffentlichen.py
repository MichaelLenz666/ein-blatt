"""Baut die Seite, kopiert sie nach docs/geschichte/ und signiert das Manifest.
Aufruf: python3 Geschichte/veroeffentlichen.py --key PFAD/update-privat.pem   Danach committen und auf main pushen.
Die Version steigt nur, wenn sich eine Datei geändert hat. privat.js wird nie veröffentlicht."""
import argparse, base64, hashlib, json, shutil, subprocess, sys, tempfile
from pathlib import Path
G = Path(__file__).resolve().parent; A = G / 'assets'; Z = G.parent / 'docs/geschichte'
a = argparse.ArgumentParser(); a.add_argument('--key', required=True); a.add_argument('--min-app', type=int, default=1); a = a.parse_args()
subprocess.run([sys.executable, str(G / 'bau.py')], check=True)
F = {f.relative_to(A).as_posix(): hashlib.sha256(f.read_bytes()).hexdigest() for f in sorted(A.rglob('*')) if f.is_file() and f.name not in ('privat.js', 'manifest.json')}
alt = json.loads((Z / 'manifest.json').read_text()) if (Z / 'manifest.json').exists() else {'version': 0, 'files': None}
v = alt['version'] + (alt['files'] != F)
m = json.dumps({'version': v, 'minApp': a.min_app, 'files': F}, sort_keys=True, indent=1) + '\n'
if Z.exists(): shutil.rmtree(Z)
for r in F:
    (Z / r).parent.mkdir(parents=True, exist_ok=True); shutil.copy2(A / r, Z / r)
(Z / 'manifest.json').write_text(m); (A / 'manifest.json').write_text(m)
with tempfile.NamedTemporaryFile() as t:
    t.write(m.encode()); t.flush()
    s = subprocess.run(['openssl', 'dgst', '-sha256', '-sign', a.key, t.name], check=True, capture_output=True).stdout
(Z / 'manifest.sig').write_text(base64.b64encode(s).decode() + '\n')
print('Version', v, 'mit', len(F), 'Dateien')
