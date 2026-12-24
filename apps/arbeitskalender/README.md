# Arbeitskalender

Kleine Web-App: Schichten eintragen, Stunden sehen, Plan teilen. Ohne Konto und ohne Server – alle Einträge
bleiben auf dem Gerät (IndexedDB `arbeitskalender`). Für iPhone, Android und Rechner, installierbar und offline nutzbar.

## Starten und prüfen

```
npm install
npm run dev                                            # http://localhost:5190
npm test                                               # Rechenkern, Farben, Teilen-Link, Dateien
npm run lint
BASE_PATH=/lernzettel/arbeitskalender/ npm run build   # fertige Seite in dist/
```

`BASE_PATH` ist der Unterordner, in dem die Seite später liegt. Den Inhalt von `dist/` genau dorthin kopieren.

## Aufbau

| Ordner | Inhalt |
|---|---|
| `src/kern/` | Rechenkern als reine Funktionen: Datum, deutsche Ortszeit mit Zeitumstellung, Feiertage aller Länder, Stunden, Soll, Verdienst, Muster, Teilen-Link, Kalenderdatei, Sicherung |
| `src/daten/` | Speicher (Dexie) und Vorschläge für den ersten Start |
| `src/farben/` | sechs Farbwelten und die Stiftfarben; Kontrast wird getestet |
| `src/bild/` | Monatsplan als Bild, PDF und Stundenzettel |
| `src/ui/`, `src/seiten/` | Bausteine und Seiten |
| `src/sw.ts` | Offline-Betrieb, gilt nur für den eigenen Unterordner |
| `tests/referenz/` | Vergleichswerte aus unabhängigen Quellen, erzeugt mit `scripts/referenz.py` |

## Einmal im Jahr nachsehen

- Minijob-Grenze: `MINIJOB_GRENZEN` und `MINIJOB_STAND` in `src/kern/auswertung.ts`
- Neue oder geänderte Feiertage: `src/kern/feiertage.ts`

## Andere Apps auf derselben Adresse

Eine App im Ordner darüber mit eigenem Service Worker muss `/arbeitskalender/` von ihrer Startseiten-Umleitung
ausnehmen (`navigateFallbackDenylist`), sonst zeigt sie auf Geräten, die sie schon kennen, sich selbst an.
