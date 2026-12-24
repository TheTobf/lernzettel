import { describe, expect, it } from 'vitest'
import { APP_ID, db, exportBackup, getSettings, importBackup, LernDB, setzeEinstellung } from './db'

const karte = { id: 'vokabel:w-gare', kind: 'vokabel' as const, refId: 'w-gare', due: 123, stability: 1, difficulty: 5, elapsed_days: 0, scheduled_days: 1, learning_steps: 0, reps: 1, lapses: 0, state: 1 }

describe('Datenbank', () => {
  it('heißt überall mot-a-mot und kommt damit keiner anderen App auf derselben Adresse in die Quere', () => {
    expect(APP_ID).toBe('mot-a-mot')
    expect(db.name).toBe('mot-a-mot')
  })
  it('Standard: 10 neue Wörter am Tag, 20 Übungen als Tagesziel', async () => {
    expect(await getSettings(new LernDB('test-d'))).toMatchObject({ newPerDay: 10, dailyGoal: 20, theme: 'system' })
  })
  it('gleichzeitige Änderungen an Einstellungen überschreiben sich nicht', async () => {
    const d = new LernDB('test-e')
    await Promise.all([setzeEinstellung({ newPerDay: 15 }, d), setzeEinstellung({ muted: true }, d), setzeEinstellung({ tempo: 0.7 }, d)])
    expect(await getSettings(d)).toMatchObject({ newPerDay: 15, muted: true, tempo: 0.7 })
  })
})

describe('Sicherung', () => {
  it('überträgt Karten, Profil und Einstellungen auf ein neues Gerät', async () => {
    const a = new LernDB('test-a')
    await a.cards.put(karte)
    await a.profile.put({ id: 'me', xp: 42, streak: 3, bestStreak: 3, achievements: [], unlockedThemes: [], activeDays: {} })
    await setzeEinstellung({ reiseDatum: '2027-05-01' }, a)
    const json = JSON.parse(JSON.stringify(await exportBackup(a)))
    const b = new LernDB('test-b')
    await b.cards.put({ ...karte, id: 'vokabel:w-alt', refId: 'w-alt' })
    await importBackup(json, b)
    expect((await b.cards.toArray()).map((c) => c.refId)).toEqual(['w-gare'])
    expect((await b.profile.get('me'))?.xp).toBe(42)
    expect((await getSettings(b)).reiseDatum).toBe('2027-05-01')
  })
  it('lehnt fremde und kaputte Dateien ab, ohne den Stand anzufassen', async () => {
    const d = new LernDB('test-c')
    await d.cards.put(karte)
    for (const x of [{ app: 'andere-app', version: 1, cards: [], reviewLog: [] }, {}, null, 'Text', { app: APP_ID, version: 1 }, { app: APP_ID, version: 1, cards: [{ id: 1 }], reviewLog: [] }])
      await expect(importBackup(x, d), JSON.stringify(x)).rejects.toThrow()
    expect(await d.cards.count()).toBe(1)
  })
})
