import { db, type LernDB } from './db'
import { isLearned, State } from './srs'
import { lerntag } from './tag'
import { DEFAULT_PROFILE, type CardState, type Profile } from './types'
import { aktuelleSaison, gluecksbringerDa, neueBelohnungen, stufeAus } from './pass'
import type { Belohnung } from './content/pass'

// ---------- Level & Ränge ----------

/** XP, die man für Level L insgesamt braucht (Level 1 = 0 XP). Jedes Level kostet 20 XP mehr als das vorige. */
export const xpForLevel = (level: number) => 100 * (level - 1) + 10 * (level - 1) * (level - 2)

export function levelInfo(xp: number) {
  let level = 1
  while (xpForLevel(level + 1) <= xp) level++
  const from = xpForLevel(level)
  const to = xpForLevel(level + 1)
  return { level, into: xp - from, need: to - from, ratio: (xp - from) / (to - from) }
}

/** Ränge – alle für jede Person gleich (im Französischen mit einer Form für alle). */
export const RAENGE = [
  { ab: 1, fr: 'Touriste', de: 'zu Besuch' },
  { ab: 5, fr: 'Élève', de: 'in der Schule' },
  { ab: 12, fr: 'Collègue', de: 'gehört dazu' },
  { ab: 25, fr: 'Guide', de: 'kennt sich aus' },
  { ab: 40, fr: 'Bilingue', de: 'zweisprachig' },
] as const

export const rangFuer = (level: number) => [...RAENGE].reverse().find((r) => level >= r.ab)!

// ---------- XP-Werte ----------

export const XP = {
  karteGut: 10, karteSchwer: 6, karteNochmal: 3, kennIchSchon: 5,
  quizRichtig: 12, quizFast: 8, quizFalsch: 3,
  formRichtig: 8, formFast: 5, formFalsch: 2,
  satzRichtig: 15, satzFalsch: 3,
  comboBonus: 2,   // pro Combo-Stufe ab 3
} as const

// ---------- Farbthemen ----------

/** Farbe je für helles und dunkles Design – beide mit genug Kontrast (Test: farben.test.ts). */
export const THEMEN = [
  { id: 'bleu', name: 'Bleu', hell: '#1b3fc4', dunkel: '#8eaeff', bedingung: 'Von Anfang an' },
  { id: 'menthe', name: 'Menthe', hell: '#0b6e5a', dunkel: '#6bd8bd', bedingung: '7 Tage in Folge' },
  { id: 'lavande', name: 'Lavande', hell: '#6b3fb8', dunkel: '#c3a4ff', bedingung: 'Level 10' },
  { id: 'cerise', name: 'Cerise', hell: '#b3175c', dunkel: '#ff94bd', bedingung: '500 Wörter gelernt' },
  { id: 'olive', name: 'Olive', hell: '#5a6312', dunkel: '#c9d46a', bedingung: 'Alle Verbstufen offen' },
  { id: 'brique', name: 'Brique', hell: '#a53c12', dunkel: '#ffa37a', bedingung: 'Rang Guide' },
] as const

// ---------- Erfolge ----------

export interface Stand {
  woerter: number
  reiseWoerter: number // Anteil 0..1
  streak: number
  level: number
  formen: number       // sicher gekonnte Verbformen
  verbStufen: number   // freigeschaltete Verbstufen
  comboMax: number
  quizPerfekt: boolean
  situationen: number
}

export const ERFOLGE: { id: string; icon: string; name: string; text: string; check: (s: Stand) => boolean; thema?: string }[] = [
  { id: 'w10', icon: '🌱', name: 'Premiers pas', text: '10 Wörter gelernt', check: (s) => s.woerter >= 10 },
  { id: 'w50', icon: '🥐', name: 'Petit déjeuner', text: '50 Wörter gelernt', check: (s) => s.woerter >= 50 },
  { id: 'reise', icon: '🧳', name: 'Bon voyage', text: 'Den ganzen Reise-Block gelernt', check: (s) => s.reiseWoerter >= 1 },
  { id: 'w250', icon: '📒', name: 'Volles Heft', text: '250 Wörter gelernt', check: (s) => s.woerter >= 250 },
  { id: 'w500', icon: '🌳', name: 'Halbes Tausend', text: '500 Wörter gelernt', check: (s) => s.woerter >= 500, thema: 'cerise' },
  { id: 'w1000', icon: '🏰', name: 'Tausend Wörter', text: '1000 Wörter gelernt', check: (s) => s.woerter >= 1000 },
  { id: 's3', icon: '🔥', name: 'Warm gelaufen', text: '3 Tage in Folge', check: (s) => s.streak >= 3 },
  { id: 's7', icon: '🎡', name: 'Eine Woche', text: '7 Tage in Folge', check: (s) => s.streak >= 7, thema: 'menthe' },
  { id: 's30', icon: '🌙', name: 'Ein Monat', text: '30 Tage in Folge', check: (s) => s.streak >= 30 },
  { id: 's100', icon: '🐓', name: 'Hundert Morgen', text: '100 Tage in Folge', check: (s) => s.streak >= 100 },
  { id: 'l5', icon: '🎒', name: 'Élève', text: 'Rang Élève erreicht (Level 5)', check: (s) => s.level >= 5 },
  { id: 'l10', icon: '🪻', name: 'Level 10', text: 'Level 10 erreicht', check: (s) => s.level >= 10, thema: 'lavande' },
  { id: 'l25', icon: '🧭', name: 'Guide', text: 'Rang Guide erreicht (Level 25)', check: (s) => s.level >= 25, thema: 'brique' },
  { id: 'f25', icon: '✏️', name: 'Verb-Anfang', text: '25 Verbformen sicher', check: (s) => s.formen >= 25 },
  { id: 'f150', icon: '🖋️', name: 'Verb-Profi', text: '150 Verbformen sicher', check: (s) => s.formen >= 150 },
  { id: 'verben', icon: '🫒', name: 'Alle Zeiten', text: 'Alle sieben Verbstufen freigeschaltet', check: (s) => s.verbStufen >= 7, thema: 'olive' },
  { id: 'combo10', icon: '⚡', name: 'Zehn am Stück', text: '10 richtige Antworten in Folge', check: (s) => s.comboMax >= 10 },
  { id: 'perfekt', icon: '💯', name: 'Sans faute', text: 'Ein Quiz ohne Fehler', check: (s) => s.quizPerfekt },
  { id: 'sit1', icon: '🥖', name: 'Erste Situation', text: 'Eine Frankreich-Situation geschafft', check: (s) => s.situationen >= 1 },
  { id: 'sit8', icon: '🚇', name: 'Halb bereit', text: '8 Frankreich-Situationen geschafft', check: (s) => s.situationen >= 8 },
  { id: 'sit16', icon: '🗼', name: 'Bereit für Frankreich', text: 'Alle 16 Situationen geschafft', check: (s) => s.situationen >= 16 },
]

// ---------- Tage in Folge ----------

export const dayKey = lerntag

/** Wie viele Tage seit dem letzten Lerntag verpasst wurden (0 = gestern gelernt), bis max; sonst undefined. */
function verpasst(last: string, now: number, max: number) {
  for (let k = 1; k <= max + 1; k++) {
    const d = new Date(now)
    d.setDate(d.getDate() - k)
    if (dayKey(d.getTime()) === last) return k - 1
  }
  return undefined
}

/** Neuer Stand nach Aktivität heute. Glücksbringer retten verpasste Tage (je Tag einer). */
export function nextStreak(p: Profile, now = Date.now(), gluecksbringer = 0) {
  if (p.lastActiveDay === dayKey(now)) return { streak: p.streak, erhoeht: false, verbraucht: 0 }
  const m = p.lastActiveDay ? verpasst(p.lastActiveDay, now, gluecksbringer) : undefined
  if (m === undefined) return { streak: 1, erhoeht: true, verbraucht: 0 }
  return { streak: p.streak + 1, erhoeht: true, verbraucht: m }
}

/** Tage in Folge, wie sie gerade angezeigt werden (0, wenn die Reihe gerissen ist und kein Glücksbringer sie rettet). */
export function aktuellerStreak(p: Profile, now = Date.now(), gluecksbringer = 0) {
  if (!p.lastActiveDay) return 0
  if (p.lastActiveDay === dayKey(now)) return p.streak
  return verpasst(p.lastActiveDay, now, gluecksbringer) === undefined ? 0 : p.streak
}

// ---------- Ereignisse (für Meldungen, Begleiter, Konfetti) ----------

export type Ereignis =
  | { typ: 'xp'; menge: number }
  | { typ: 'level'; level: number; rang?: string }
  | { typ: 'streak'; tage: number }
  | { typ: 'tagesziel' }
  | { typ: 'erfolg'; icon: string; name: string; text: string }
  | { typ: 'thema'; name: string }
  | { typ: 'pass'; stufe: number; saison: string; belohnung: Belohnung }
  | { typ: 'gluecksbringer'; tage: number }
  | { typ: 'sammeln' }

export const EREIGNIS = 'mot-a-mot'

export function emit(e: Ereignis) {
  window.dispatchEvent(new CustomEvent(EREIGNIS, { detail: e }))
}

// ---------- XP vergeben ----------

let comboMaxSession = 0
let quizPerfekt = false
export const merkeCombo = (n: number) => { comboMaxSession = Math.max(comboMaxSession, n) }
export const merkeQuizPerfekt = () => { quizPerfekt = true }

/** Was die App einmal bereitstellt, damit Erfolge geprüft werden können (Situationen, Reise-Block, Verbstufen). */
export interface Kontext { situationen: number; reiseWoerter: number; verbStufen: number }
export const kontext: { hole?: () => Promise<Kontext> } = {}

/** Aktueller Stand für die Erfolge (aus der Datenbank berechnet). */
export async function stand(d: LernDB, p: Profile, extra?: Kontext): Promise<Stand> {
  const cards: CardState[] = await d.cards.toArray()
  return {
    woerter: cards.filter((c) => c.kind === 'vokabel' && isLearned(c)).length,
    streak: p.streak,
    level: levelInfo(p.xp).level,
    formen: cards.filter((c) => c.kind === 'form' && c.state === State.Review).length,
    comboMax: comboMaxSession,
    quizPerfekt,
    situationen: extra?.situationen ?? 0,
    reiseWoerter: extra?.reiseWoerter ?? 0,
    verbStufen: extra?.verbStufen ?? 0,
  }
}

/**
 * Vergibt XP, aktualisiert Tage in Folge und Level, prüft Erfolge und Themen und meldet alles als Ereignis.
 * `dailyGoal`: Tagesziel in Übungen (für die Meldung „Tagesziel geschafft“).
 */
export async function belohnen(menge: number, { dailyGoal = 20, d = db, now = Date.now() } = {}) {
  const k = await kontext.hole?.().catch(() => undefined)
  // In einer Transaktion, damit parallele Schreibvorgänge (Tageszähler aus rate()) nicht verloren gehen
  const { profile, events } = await d.transaction('rw', [d.profile, d.cards], () => belohnenIntern(menge, dailyGoal, d, now, k))
  if (typeof window !== 'undefined') events.forEach(emit)
  return { profile, events }
}

async function belohnenIntern(menge: number, dailyGoal: number, d: LernDB, now: number, k?: Kontext) {
  const alt: Profile = { ...DEFAULT_PROFILE, ...(await d.profile.get('me')) }
  const { streak, erhoeht, verbraucht } = nextStreak(alt, now, gluecksbringerDa(alt))
  const saison = aktuelleSaison(now)
  const sxAlt = alt.seasonXp?.[saison.id] ?? 0
  const p: Profile = {
    ...alt,
    xp: alt.xp + menge,
    streak,
    bestStreak: Math.max(alt.bestStreak, streak),
    lastActiveDay: dayKey(now),
    seasonXp: { ...alt.seasonXp, [saison.id]: sxAlt + menge },
    gluecksbringerWeg: (alt.gluecksbringerWeg ?? 0) + verbraucht,
  }
  const events: Ereignis[] = [{ typ: 'xp', menge }]
  if (verbraucht) events.push({ typ: 'gluecksbringer', tage: verbraucht })
  const altStufe = stufeAus(sxAlt).stufe
  neueBelohnungen(saison, sxAlt, sxAlt + menge).forEach((b, i) =>
    events.push({ typ: 'pass', stufe: altStufe + i + 1, saison: saison.name, belohnung: b }))

  const lvAlt = levelInfo(alt.xp).level
  const lvNeu = levelInfo(p.xp).level
  if (lvNeu > lvAlt) {
    const rAlt = rangFuer(lvAlt), rNeu = rangFuer(lvNeu)
    events.push({ typ: 'level', level: lvNeu, rang: rNeu !== rAlt ? rNeu.fr : undefined })
  }
  if (erhoeht && streak > 1) events.push({ typ: 'streak', tage: streak })

  const heute = p.activeDays[dayKey(now)] ?? 0
  const zielKey = `ziel-${dayKey(now)}`
  if (heute >= dailyGoal && !alt.achievements.includes(zielKey)) {
    p.achievements = [...p.achievements.filter((a) => !a.startsWith('ziel-')), zielKey]
    events.push({ typ: 'tagesziel' })
  }

  const st = await stand(d, p, k)
  for (const e of ERFOLGE) {
    if (p.achievements.includes(e.id) || !e.check(st)) continue
    p.achievements = [...p.achievements, e.id]
    events.push({ typ: 'erfolg', icon: e.icon, name: e.name, text: e.text })
    if (e.thema && !p.unlockedThemes.includes(e.thema)) {
      p.unlockedThemes = [...p.unlockedThemes, e.thema]
      events.push({ typ: 'thema', name: THEMEN.find((t) => t.id === e.thema)!.name })
    }
  }

  await d.profile.put(p)
  return { profile: p, events }
}

/** XP-Bonus für Combos ab 3 in Folge. */
export const comboXp = (combo: number) => (combo >= 3 ? XP.comboBonus * Math.min(combo, 10) : 0)

/** Zählt eine Übung ohne eigene Karte (z. B. Satzbau) für Tagesziel und Lerntage. */
export async function zaehleAktivitaet(d: LernDB = db, now = Date.now()) {
  const day = dayKey(now)
  await d.transaction('rw', d.profile, async () => {
    const p: Profile = { ...DEFAULT_PROFILE, ...(await d.profile.get('me')) }
    await d.profile.put({ ...p, activeDays: { ...p.activeDays, [day]: (p.activeDays[day] ?? 0) + 1 } })
  })
}

/** Am Ende einer Übung: gesammelte XP als Münzen in die Pass-Leiste fliegen lassen. */
export const sammeln = () => { if (typeof window !== 'undefined') emit({ typ: 'sammeln' }) }
