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

## „Mehr dazu“

Jede Rubrik und jede Zeile unter „Heute vor …“ endet mit einem Link zu einem Artikel. Die Ziele stehen in `texte/mehr.json` (je Tag: `J` plus Jahr, `H` Hauptblatt, `N` Nuss, `F` Fundstück, `K` Kaum zu glauben), geschrieben wie die Quellen in `texte/jahr/*.txt`. Bei der Nuss steht der Link in der Auflösung. Die Wortgeschichte verlinkt von selbst auf ihren Wörterbucheintrag. Fehlt ein Eintrag, bricht `bau.py` ab.

## Datumszeile

Unter dem Tagessatz steht das Datum im römischen Kalender und im Revolutionskalender. Beides berechnet `texte/kalender.py`, die Tagesnamen stehen in `texte/revolution.txt`. Der Jahresanfang richtet sich nach dem Herbstäquinoktium in Paris und muss für neue Jahre in `NEUJAHR` ergänzt werden.

## Gestaltung

- Die Rubriken-Icons liegen als SVG-Symbole in `texte/kunst.svg` (`i-heute`, `i-nuss` …), `bau.py` bettet sie in die Seite ein.
- `assets/stil.css` enthält vier Farbthemen (`data-farbe` am html-Element: blau, gruen, rot, schwarz), jeweils hell und dunkel. Standard ist blau. Die Wahl am Ende der Seite wird auf dem Gerät gemerkt.
- Das Layout davor ist der Stand b894164.
- Wetterbild: `LAGE()` in `assets/lesen.js` wählt aus Wettercode und Böen eine von sieben Lagen. `BILD` hält je Stil (Mittelalter, Alte Landkarte) die Bilder aus `assets/wetterbild/` mit Beschreibung, Spruch, lateinischer Überschrift und echtem Vorbild. Mehrere Bilder einer Lage wechseln sich täglich ab.
- Anlässe: Ein Schlüssel `MM-TT` in `BILD` geht vor und erscheint auch ohne Vorhersage. Ein eigener Spruch für einen Tag kommt aus `privat.js` (`spruch`), also nur in der App. Bewegliche Feste gibt es noch nicht.
- Wetter an Anlässen: Das Festbild bleibt, das Wetter kommt als Gast dazu (`GAST` in `lesen.js`, Bilder `wetterbild/gast-*`), mit einem eigenen Satz unter dem Spruch. Regen, Schnee und Nebel liegen zusätzlich über dem Bild. Neue Anlässe bekommen das automatisch, wenn das obere Drittel des Bildes frei ist.
- Die Bilder sind mit GPT Image 2.6 (über Recraft) erzeugt, das steht auch auf der Seite.
