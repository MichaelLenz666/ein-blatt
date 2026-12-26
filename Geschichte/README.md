# Geschichtskalender

Tägliches Kalenderblatt mit Geschichte: „Heute vor …“, Hauptblatt, Kleine Nuss, Wortgeschichte, Fundstück und „Kaum zu glauben“.

- `texte/`: Inhalte (`woche*.py`, Wortgeschichten in `wort.py`) und Bildnachweise (`bilder.json`)
- `assets/`: fertige Seite, wird von `bau.py` erzeugt und in die App gepackt
- `veroeffentlichen.py --key …`: baut, kopiert nach `docs/geschichte/` und signiert. Danach auf `main` pushen, die App lädt die neue Fassung beim Öffnen.
- `build-apk.sh`: nur nötig, wenn sich `Android/` ändert

Persönliche Angaben stehen nur in `privat.js`. Die Datei und die Schlüssel gehören nicht in dieses Repository.
Schriften: Alegreya und Alegreya Sans, SIL Open Font License. Bildrechte stehen unter jedem Bild.

## Texte ab dem 14. Januar 2027

Ab dem 14. Januar stehen die Texte als einfache Textdateien in `texte/jahr/MM.txt`. `texte/jahrestexte.py` liest sie ein und beschreibt das Format. Die Wortgeschichten dazu liegen in `texte/wort2027.py`.
