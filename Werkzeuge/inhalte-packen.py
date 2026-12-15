"""Synchronisiert die eingebetteten Offline-Inhalte mit Android/.../content."""
import json
from pathlib import Path
import re
import sys

assets = Path(__file__).resolve().parents[1] / "Android/app/src/main/assets"
index = assets / "index.html"
page = index.read_text(encoding="utf-8")
pattern = re.compile(r"^const packed = (.+);$", re.MULTILINE)
match = pattern.search(page)
if match is None:
    raise SystemExit("Offline-Datenblock in index.html fehlt.")
contents = {
    file.relative_to(assets).as_posix(): file.read_text(encoding="utf-8")
    for file in sorted((assets / "content").iterdir())
    if file.is_file() and file.suffix in {".html", ".json"}
}
if "--check" in sys.argv:
    if json.loads(match[1]) != contents:
        raise SystemExit("Offline-Datenblock und Inhaltsdateien unterscheiden sich.")
    print("Offline-Inhalte stimmen überein.")
else:
    for name, value in contents.items():
        if name.endswith(".json"):
            json.loads(value)
    payload = json.dumps(contents, ensure_ascii=True).replace("<", r"\u003c")
    index.write_text(page[:match.start(1)] + payload + page[match.end(1):], encoding="utf-8")
    print(f"{len(contents)} Inhaltsdateien eingebettet.")
