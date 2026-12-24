# Mot à Mot

Französisch lernen auf dem Handy: jeden Tag ein paar Minuten, ohne Konto, auch offline. Für Menschen mit wenig
Vorkenntnissen, Oberfläche auf Deutsch. Aufbau und Lernlogik stammen aus einer eigenen Lern-App für eine andere
Sprache, Inhalte und Aussehen sind neu.

1038 Wörter in 173 Lektionen: zuerst 192 Wörter für die Reise (32 Themen), danach der Alltag nach Häufigkeit in
Film-Untertiteln. Jedes Wort hat einen eigenen Satz, eine deutsche Lautschrift und – bei Nomen – immer den Artikel
(blau = männlich, rot = weiblich).

| Bereich | Inhalt |
|---|---|
| Vokabeln | Karteikarten mit Wiederholung nach Plan (FSRS), Wortliste mit Suche, Verbformen, Hörmodus |
| Quiz | Lücke füllen: auswählen, eintippen (Tasten für Akzente, fehlender Akzent = fast richtig), hören |
| Sätze | Sätze bauen, Artikel einsetzen, nachsprechen und mit der Vorlage vergleichen, 15 kurze Grammatik-Themen |
| Verben | Konjugations-Trainer in 7 Stufen von être bis Conditionnel, nächste Stufe ab 80 % |
| Ziele | 16 Situationen in Frankreich, eigenes Reisedatum, passende Videos und Podcasts |
| Reise-Pass, Statistik, Einstellungen | Belohnungen je Jahreszeit, Verlauf, Stimme, Farben, Sicherung |

Der Fortschritt liegt nur im Browser (IndexedDB `mot-a-mot`). Der Lerntag beginnt um 4 Uhr. Die Aussprache kommt von
der französischen Stimme des Geräts, es gibt keine Tondateien.

## Starten und prüfen

```bash
npm install
npm run dev          # http://localhost:5180
npm test             # Logik und alle Kursdaten
npm run typecheck
npm run lint
BASE_PATH=/lernzettel/franzoesisch/ npm run build   # Ergebnis in dist/
```

`BASE_PATH` ist der Unterpfad auf dem Server; ohne Angabe wird für `/` gebaut.

**Andere App auf derselben Adresse:** Liegt eine zweite App mit Service Worker weiter oben (hier `/lernzettel/`), muss
diese den Unterpfad freigeben: `workbox.navigateFallbackDenylist: [/^\/lernzettel\/franzoesisch/]` und
`workbox.cleanupOutdatedCaches: false`. Sonst zeigt sie ihre eigene Seite bzw. löscht den Offline-Speicher dieser App.

## Wörter ändern

Die Quelle ist Text: `scripts/manual/1-reise.txt` und `2-alltag.txt`. Ein Eintrag sieht so aus:

```
gare | Nf | Bahnhof | 🚉
> Excusez-moi, où est la *gare* ?
= Entschuldigen Sie, wo ist der Bahnhof?
+ kurze Notiz (freiwillig)
```

Danach `npm run daten` und `npm test`. Neue Wörter brauchen vorher Lautschrift und Verbformen (`scripts/ipa.mjs`,
`scripts/verbformen.py`, Aufruf steht jeweils am Dateianfang) oder einen Eintrag in `scripts/manual/ipa-hand.json`.
`public/data/*.json` nie von Hand ändern.

## Technik

React, TypeScript, Vite, Tailwind, Dexie, ts-fsrs, vite-plugin-pwa. Zur Laufzeit keine Anfragen an andere Server, außer
der Abgleich über GitHub wird in den Einstellungen selbst eingerichtet. Der Modus „Von allein“ nutzt die
Spracherkennung des Browsers, die je nach Gerät übers Internet läuft. Quellen und Lizenzen: [SOURCES.md](SOURCES.md).
