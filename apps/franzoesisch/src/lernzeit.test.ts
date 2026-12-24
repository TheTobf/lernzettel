import { describe, expect, it } from 'vitest'
import { LernDB, getProfile } from './db'
import { aktiveSekunden, dauerText, lernzeitDazu } from './lernzeit'
import { lerntag, naechsterTag } from './tag'

describe('Lernzeit', () => {
  it('zählt nur sichtbar und aktiv (oder wenn Ton läuft)', () => {
    expect(aktiveSekunden(15_000, 5_000, true, false)).toBe(15)
    expect(aktiveSekunden(15_000, 5_000, false, false)).toBe(0)
    expect(aktiveSekunden(15_000, 200_000, true, false)).toBe(0)
    expect(aktiveSekunden(15_000, 200_000, true, true)).toBe(15)
    expect(aktiveSekunden(10 * 60_000, 1_000, true, false)).toBe(30) // nach Pause nie mehr als 2 Ticks
  })
  it('Lerntag beginnt um 4 Uhr', () => {
    expect(lerntag(new Date(2026, 11, 5, 3, 30).getTime())).toBe('2026-12-04')
    expect(lerntag(new Date(2026, 11, 5, 4, 30).getTime())).toBe('2026-12-05')
    // Zeitumstellung (Ende März hat ein Tag 23 Stunden): der nächste Lerntag beginnt trotzdem um 4 Uhr
    expect(new Date(naechsterTag(new Date(2027, 2, 27, 12).getTime())).getHours()).toBe(4)
  })
  it('summiert pro Tag', async () => {
    const d = new LernDB('lernzeit-test')
    const t = new Date(2026, 11, 5, 18).getTime()
    await lernzeitDazu(15, t, d)
    await lernzeitDazu(30, t, d)
    expect((await getProfile(d)).lernzeit).toEqual({ '2026-12-05': 45 })
  })
  it('Text', () => {
    expect(dauerText(59)).toBe('0 Min')
    expect(dauerText(23 * 60)).toBe('23 Min')
    expect(dauerText(65 * 60)).toBe('1 Std 5 Min')
  })
})
