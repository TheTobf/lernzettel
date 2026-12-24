/**
 * Eigene kleine Apps, die unter derselben Adresse liegen, aber nicht zur Lernzettel-App gehören
 * (…/lernzettel/arbeitskalender/, …/lernzettel/franzoesisch/). Ihr Quelltext liegt in apps/.
 *
 * Der Service Worker der Lernzettel-App ist für alles unter …/lernzettel/ zuständig. Ohne diese Ausnahmen würde er
 * beim Öffnen einer Unterseite die Lernzettel-App ausliefern. Benutzt in vite.config.ts, geprüft in unterseiten.test.ts.
 */
export const UNTERSEITEN = ['arbeitskalender', 'franzoesisch']

/** Seitenaufrufe unter diesen Adressen beantwortet der Service Worker nie (geprüft wird Pfad + ?Suche) */
export const NICHT_ABFANGEN = [new RegExp(`/(?:${UNTERSEITEN.join('|')})(?:[/?]|$)`)]

/** Dateien der Unterseiten gehören nicht in den Offline-Speicher der Lernzettel-App */
export const NICHT_SPEICHERN = UNTERSEITEN.map((name) => `**/${name}/**`)
