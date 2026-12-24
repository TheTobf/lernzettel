import { describe, expect, it } from 'vitest'
import { NICHT_ABFANGEN, NICHT_SPEICHERN } from './unterseiten'

/** So entscheidet Workbox: Passt ein Ausdruck auf Pfad + Suche, geht der Aufruf ungestört ins Netz. */
const wirdAbgefangen = (adresse: string) => {
  const url = new URL(adresse, 'https://beispiel.github.io')
  return !NICHT_ABFANGEN.some((r) => r.test(url.pathname + url.search))
}

describe('Service Worker und Unterseiten', () => {
  it('fängt Seitenaufrufe der Unterseiten nie ab', () => {
    for (const app of ['arbeitskalender', 'franzoesisch']) {
      expect(wirdAbgefangen(`/lernzettel/${app}`)).toBe(false)
      expect(wirdAbgefangen(`/lernzettel/${app}/`)).toBe(false)
      expect(wirdAbgefangen(`/lernzettel/${app}/index.html`)).toBe(false)
      expect(wirdAbgefangen(`/lernzettel/${app}/lektion/3?weiter=1#/x`)).toBe(false)
      expect(wirdAbgefangen(`/lernzettel/${app}?start=1`)).toBe(false)
    }
  })

  it('bedient die Lernzettel-App selbst weiterhin offline', () => {
    expect(wirdAbgefangen('/lernzettel/')).toBe(true)
    expect(wirdAbgefangen('/lernzettel/index.html')).toBe(true)
    // Hash-Adressen gehören zur Lernzettel-App, der Teil hinter # erreicht den Service Worker nicht
    expect(wirdAbgefangen('/lernzettel/#/fach/franzoesisch')).toBe(true)
    expect(wirdAbgefangen('/lernzettel/franzoesisch-notizen')).toBe(true)
  })

  it('nimmt Dateien der Unterseiten nicht in den Offline-Speicher auf', () => {
    expect(NICHT_SPEICHERN).toEqual(['**/arbeitskalender/**', '**/franzoesisch/**'])
  })
})
