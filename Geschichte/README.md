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
- Wetterdaten im Stil Alte Landkarte: `massstab()` zeichnet die Temperatur als Kartenmaßstab mit Stechzirkel, `ALT()` wählt die Wetterwörter. Sie stehen so in Johannes Keplers Prognostica auf 1604 und 1624 (Ausgabe W. v. Dyck, Abh. Bayer. Akad. 25, 1910, bei zobodat.at). Schrift: IM Fell Double Pica (SIL OFL).
- Wetter an Anlässen: Zu jedem Festbild gibt es je Wetterlage eine eigene Zeichnung `wetterbild/<Festbild>-<Lage>.webp`. Bildbeschreibung und Wettersatz stehen in `FEST` in `lesen.js`, fehlende Lagen regelt `ERSATZ`. Ohne Eintrag in `FEST` oder ohne Vorhersage erscheint das Festbild selbst.
- Datums- und Wetterblock (`.blatt`): Tageszahl aus Figuren (`assets/ziffer/<Stil>-<Ziffer>.webp`, `1b` und `2b` für die zweite Figur bei 11 und 22), Gruß, Wetter, Bild, Spruch des Tages und die beiden alten Kalender. Wettersatz und Vorbild öffnen sich per Tipp aufs Bild, Stil und Farbe über den Pinsel oben rechts.
- Spruch des Tages: `texte/sprueche.txt`, je Datum Spruch, Übersetzung, Herkunft und Sprache. Der Wortlaut ist bis auf wenige Ausnahmen in den Volltexten von Wikisource nachgeschlagen. Am 30.12. ersetzt `privat.js` ihn in der App. Der Tagessatz (`satz`) wird nicht mehr angezeigt. Das Wetter der letzten 60 Tage bleibt im localStorage, damit ältere Blätter ihr Bild behalten.
- Einführung (`INTRO` in `bau.py`): erscheint beim ersten Start (`localStorage.intro`), danach über „Einführung ansehen“ am Ende des Blatts. Hinweise zu KI-Bildern, Kepler und Open-Meteo stehen dort.
- Die Bilder sind mit GPT Image 2.6 (über Recraft) erzeugt, das steht auch auf der Seite.
- Testleiste: Vor dem ersten Blatt (30.12.2026) und mit `?test` steht oben eine Leiste, mit der sich alle Tage und jedes Wetter ansehen lassen, auch in der App. Ab dem 30.12.2026 ist sie in der App weg.

`texte/platt.txt`: Rubrik „Platt, fast Englisch“, ein Wort je Tag ab 30.12.2026 in der Reihenfolge der Datei, Aufbau steht im Kopf der Datei.

**Einführung:** Texte in `bau.py` (`folie`), Figuren in `assets/einfuehrung/`, Musik in `assets/musik.mp3` („Happy Birthday“, gemeinfrei). Die Vorlage der Musik erzeugt `musik/spielleute.py`, neu eingespielt mit Stable Audio 2.5. Bei größeren Änderungen `localStorage.intro` in `lesen.js` hochzählen, dann erscheint die Einführung noch einmal.
