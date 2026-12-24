import { describe, expect, it } from 'vitest'
import { einfuegen, korrektur, mitArtikel, norm, vergleiche, zumSprechen } from './text'
import { franzoesische, plattform, stimmeName, waehleStimme } from './stimmen'

describe('Vergleichen', () => {
  it('Apostroph, Bindestrich, œ, Satzzeichen und Groß/klein sind egal', () => {
    for (const [a, b] of [["J'ai", 'j’ai'], ['petit déjeuner', 'petit-déjeuner'], ['soeur', 'sœur'], ['Ça va ?', 'ça va'], ["s' il vous plaît", 's’il vous plaît']])
      expect(vergleiche(a, [b]), a).toBe('richtig')
  })
  it('fehlende Akzente sind fast richtig, andere Wörter falsch', () => {
    expect(vergleiche('hopital', ['hôpital'])).toBe('fast')
    expect(vergleiche('garcon', ['garçon'])).toBe('fast')
    expect(vergleiche('gars', ['garçon'])).toBe('falsch')
    expect(vergleiche('  ', ['à'])).toBe('falsch')
  })
  it('zeigt mit rotem Stift, wo der Akzent fehlte', () => {
    expect(korrektur('hopital', 'hôpital').filter((x) => x.rot).map((x) => x.c)).toEqual(['ô'])
    expect(korrektur('soeur', 'sœur').some((x) => x.rot)).toBe(false)
  })
  it('Artikel, Vorlesetext und Akzent-Tasten', () => {
    expect(mitArtikel({ surface: 'eau', artikel: 'l’' })).toBe('l’eau')
    expect(mitArtikel({ surface: 'gare', artikel: 'la' })).toBe('la gare')
    expect(zumSprechen('C’est où\u202f?')).toBe("C'est où ?")
    expect(einfuegen('caf', 'é', 3, 3)).toEqual({ wert: 'café', marke: 4 })
    expect(einfuegen('tel', 'ô', 0, 1)).toEqual({ wert: 'ôel', marke: 1 })
    expect(norm('Oui,  bien sûr !')).toBe('oui bien sûr')
  })
})

describe('Stimme', () => {
  const v = (name: string, lang: string, localService = true) => ({ name, lang, localService, voiceURI: name })
  const alle = [v('Anna', 'de-DE'), v('Amélie', 'fr-CA'), v('Jacques (compact)', 'fr-FR'), v('Audrey (Premium)', 'fr-FR')]
  it('nimmt eine gute Stimme aus Frankreich, nie eine deutsche', () => {
    expect(waehleStimme(alle)?.name).toBe('Audrey (Premium)')
    expect(waehleStimme(alle, 'Amélie')?.name).toBe('Amélie')
    expect(waehleStimme([alle[0]])).toBeUndefined()
    expect(franzoesische(alle).map((x) => x.lang)).not.toContain('de-DE')
    expect(stimmeName(alle[3])).toMatch(/Audrey/)
  })
  it('erkennt das Gerät für die Anleitung', () => {
    expect(plattform('Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X)', 5)).toBe('iphone')
    expect(plattform('Mozilla/5.0 (Linux; Android 16; Pixel 9)', 5)).toBe('android')
    expect(plattform('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5)).toBe('iphone') // iPad gibt sich als Mac aus
    expect(plattform('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0)).toBe('mac')
  })
})
