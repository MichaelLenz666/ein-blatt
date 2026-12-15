# Ein Blatt für heute · Regional

Android-App für ein tägliches Lesebuch aus Ochtrup: Wetter mit DWD-Warnungen und Pollen, Webcams, Polizeimeldungen, Termine und Geburtstage aus dem Handykalender, Müllabfuhr, Apotheken-Notdienst, Prospekte, Spruch oder Rätsel des Tages und ein Blatt mit einer Geschichte.

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `Android/` | WebView-App (Java), Manifest, Ressourcen, mitgelieferte Leseseite in `app/src/main/assets/` |
| `docs/` | Veröffentlichte Leseseite für GitHub Pages, erzeugt von `Werkzeuge/web-veroeffentlichen.py` |
| `Werkzeuge/` | `inhalte-packen.py` (Offline-Kopie der Inhalte in `index.html`), `web-veroeffentlichen.py` (docs/ erzeugen und signieren) |

## Updates ohne neue APK (ab Version 1.8)

Die App lädt beim Start `https://michaellenz666.github.io/ein-blatt/manifest.json` und `manifest.sig`. Sie übernimmt eine neue Fassung nur, wenn die Signatur zum in der App eingebauten Schlüssel passt und jede Datei ihre SHA-256 trägt. Die neue Fassung erscheint beim nächsten Öffnen. Ohne Netz bleibt die letzte gültige oder die mitgelieferte Fassung aktiv.

Ablauf für eine inhaltliche Änderung:

1. Dateien in `Android/app/src/main/assets/` ändern (Beiträge in `content/`, Kalender `days` in `index.html`).
2. `python3 Werkzeuge/inhalte-packen.py`
3. `python3 Werkzeuge/web-veroeffentlichen.py --key PFAD/update-signatur-privat.pem`
4. Commit und Push. GitHub Pages veröffentlicht `docs/`.

Eine neue APK ist nur nötig, wenn sich der Java-Teil oder das Manifest ändert.

## Persönliche Daten

`Android/app/src/main/assets/privat.js` enthält die Müllabfuhrtermine der eigenen Adresse. Die Datei ist in `.gitignore` eingetragen, liegt nur in der APK und wird nie veröffentlicht. Termine und Geburtstage liest die App direkt aus dem Kalender des Handys (Berechtigung „Kalender“, nur lesend). Signierschlüssel der APK und der Update-Schlüssel liegen nicht in diesem Repository.

## APK bauen

Voraussetzungen: JDK, `android.jar` (API 34), `aapt`, `d8` oder `dx`, `zipalign`, `apksigner`. Siehe `Android/build-apk.sh`. Für Updates einer installierten App muss derselbe APK-Signierschlüssel verwendet werden. Der nächste Build braucht einen höheren `--version-code`.

## Datenquellen

Open-Meteo, DWD (Warnungen, Pollenflug, Climate Data Center), Windy Webcams API, Presseportal Polizei Steinfurt, Volkery Gedenkportal, aponet.de Notdienstsuche, EGST Abfallkalender.
