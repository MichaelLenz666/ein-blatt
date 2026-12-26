"""Erzeugt docs/ (GitHub Pages) aus Android/app/src/main/assets und signiert manifest.json.

Aufruf im Exportordner:  python3 Werkzeuge/web-veroeffentlichen.py --key PFAD/update-signatur-privat.pem [--min-app 9]
Danach docs/ committen und pushen. Die App übernimmt die neue Fassung beim nächsten Öffnen.
privat.js wird nie veröffentlicht. Benötigt openssl (unter Windows z. B. aus Git for Windows).
"""
import argparse, base64, hashlib, json, shutil, subprocess, tempfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
assets = root / "Android/app/src/main/assets"
docs = root / "docs"
SKIP = {"privat.js", "manifest.json", "lesen.js", "stil.css"}

parser = argparse.ArgumentParser()
parser.add_argument("--key", required=True, help="privater Update-Signaturschlüssel (PEM)")
parser.add_argument("--min-app", type=int, default=9, help="kleinster versionCode der App, die diese Fassung laden darf")
args = parser.parse_args()

files = {}
for file in sorted(assets.rglob("*")):
    rel = file.relative_to(assets).as_posix()
    if file.is_file() and rel not in SKIP:
        files[rel] = hashlib.sha256(file.read_bytes()).hexdigest()

def version_of(path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))["version"]
    except (OSError, ValueError, KeyError):
        return 0

previous = max(version_of(docs / "manifest.json"), version_of(assets / "manifest.json"))
old_files = json.loads((docs / "manifest.json").read_text(encoding="utf-8"))["files"] if (docs / "manifest.json").exists() else None
version = previous if old_files == files else previous + 1
manifest = json.dumps({"version": version, "minApp": args.min_app, "files": files}, ensure_ascii=True, sort_keys=True, indent=1) + "\n"

# docs/geschichte/ gehört zum Geschichtskalender (siehe Geschichte/) und bleibt unangetastet.
docs.mkdir(exist_ok=True)
for entry in docs.iterdir():
    if entry.name == "geschichte":
        continue
    shutil.rmtree(entry) if entry.is_dir() else entry.unlink()
for rel in files:
    target = docs / rel
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(assets / rel, target)
(docs / ".nojekyll").write_text("", encoding="utf-8")
(docs / "manifest.json").write_text(manifest, encoding="utf-8")
(assets / "manifest.json").write_text(manifest, encoding="utf-8")
with tempfile.TemporaryDirectory() as tmp:
    data = Path(tmp) / "m"
    data.write_bytes(manifest.encode("utf-8"))
    signature = subprocess.run(["openssl", "dgst", "-sha256", "-sign", args.key, str(data)], check=True, capture_output=True).stdout
(docs / "manifest.sig").write_text(base64.b64encode(signature).decode("ascii") + "\n", encoding="ascii")
print(f"Version {version} mit {len(files)} Dateien nach docs/ geschrieben und signiert.")
