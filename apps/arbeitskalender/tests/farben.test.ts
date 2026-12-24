import { describe, expect, it } from 'vitest'
import { farben, kontrast } from '../src/farben/farben.ts'
import { FARBWELTEN, STIFTFARBEN } from '../src/kern/modell.ts'

describe('Lesbarkeit in allen Farbwelten', () => {
  for (const welt of FARBWELTEN) {
    for (const dunkel of [false, true]) {
      it(`${welt} ${dunkel ? 'dunkel' : 'hell'}`, () => {
        const f = farben(welt, dunkel)
        const paare: [string, string, string][] = [
          ['Tinte auf Wand', f.tinte, f.wand], ['Tinte auf Ablage', f.tinte, f.wand2], ['Tinte auf Blatt', f.tinte, f.blatt], ['Tinte auf Feld', f.tinte, f.blatt2],
          ['leise auf Wand', f.tinte2, f.wand], ['leise auf Ablage', f.tinte2, f.wand2], ['leise auf Blatt', f.tinte2, f.blatt], ['leise auf Feld', f.tinte2, f.blatt2],
          ['Akzent auf Blatt', f.akzent, f.blatt], ['Akzent auf Wand', f.akzent, f.wand], ['Schrift auf Akzent', f.aufAkzent, f.akzent],
          ['Tinte auf zart', f.tinte, f.zart], ['Akzent auf zart', f.akzent, f.zart],
          ['Rot auf Blatt', f.rot, f.blatt], ['Rot auf Feld', f.rot, f.blatt2], ['Grün auf Blatt', f.gruen, f.blatt], ['Grün auf Feld', f.gruen, f.blatt2],
          ...STIFTFARBEN.map((s): [string, string, string] => [`Schrift auf ${s}`, f.stifte[s].schrift, f.stifte[s].flaeche]),
        ]
        const schwach = paare.map(([n, a, b]) => [n, Math.round(kontrast(a, b) * 100) / 100] as const).filter(([, k]) => k < 4.5)
        expect(schwach).toEqual([])
      })
    }
  }
  it('Striche heben sich im Dunkeln vom Blatt ab', () => {
    for (const welt of FARBWELTEN) for (const s of STIFTFARBEN) {
      expect(kontrast(farben(welt, true).stifte[s].flaeche, farben(welt, true).blatt)).toBeGreaterThan(2)
    }
  })
})
