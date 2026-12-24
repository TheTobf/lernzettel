import { DEUTSCH, STUFEN, type VerbStufe, type Zeit } from './content/konjugation'
import { shuffle } from './quiz'
import { istFaellig, State } from './srs'
import type { CardState, Verb } from './types'

export { STUFEN, type VerbStufe, type Zeit }

/** Eine übbare Verbform, z. B. „nous parlons“. */
export interface Form {
  id: string            // „p:parler:3“
  stufe: VerbStufe
  zeit: Zeit
  inf: string
  person: number        // 0 je · 1 tu · 2 il/elle · 3 nous · 4 vous · 5 ils
  pronomen: string      // „je“, „j’“, „elle“ …
  form: string          // „parlons“, „suis allé(e)“
  voll: string          // „nous parlons“
  sprich: string        // zum Vorlesen, ohne Klammern
  auch: string[]        // weitere richtige Schreibweisen beim Tippen
  de: string            // „wir sprechen“
  laut?: string
}

/** Ab diesem Anteil sicher gekonnter Formen wird die nächste Stufe frei. */
export const UNLOCK_AT = 0.8

const PRON = ['je', 'tu', 'il', 'nous', 'vous', 'ils']
const vokal = (s: string) => /^[aeiouyhàâäéèêëîïôöûùüœ]/i.test(s)

/** Fürwort vor einer Form: je → j’ vor Vokal und stummem h. */
export const fuerwort = (person: number, form: string) => (person === 0 && vokal(form) ? 'j’' : PRON[person])
export const verbinde = (pron: string, form: string) => (pron.endsWith('’') ? pron + form : `${pron} ${form}`)

const HILF = {
  avoir: ['ai', 'as', 'a', 'avons', 'avez', 'ont'],
  être: ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'],
}

const DE_PRON = ['ich', 'du', 'er', 'wir', 'ihr', 'sie']
const DE_WERDEN = ['werde', 'wirst', 'wird', 'werden', 'werdet']
const DE_WUERDE = ['würde', 'würdest', 'würde', 'würden', 'würdet']
const DE_HABEN = ['habe', 'hast', 'hat', 'haben', 'habt']
const DE_SEIN = ['bin', 'bist', 'ist', 'sind', 'seid']

/** Deutsche Entsprechung: „ich habe gemacht“, „ihr geht / Sie gehen“. */
export function deutsch(inf: string, zeit: Zeit, person: number, weiblich = false): string {
  const d = DEUTSCH[inf]
  if (!d) return ''
  const reihe = zeit === 'p' ? d.p : zeit === 'i' ? d.i : zeit === 'c' ? d.c : undefined
  const teil = (k: number): string => {
    if (reihe) return reihe[k]
    if (zeit === 'pc') return `${(d.mitSein ? DE_SEIN : DE_HABEN)[k]} ${d.pp}`
    if (zeit === 'f') return `${DE_WERDEN[k]} ${d.inf}`
    return `${DE_WUERDE[k]} ${d.inf}`
  }
  if (person === 5) return `sie ${teil(3)}`
  if (person === 4) return `ihr ${teil(4)} / Sie ${teil(3)}`
  if (person === 2 && weiblich) return `sie ${teil(2)}`
  return `${DE_PRON[person]} ${teil(person)}`
}

/** Passé composé eines Verbs für eine Person: Anzeige, Vorlesetext und alle richtigen Schreibweisen. */
export function passeCompose(v: Pick<Verb, 'hilfsverb' | 'partizip'>, person: number, weiblich = false) {
  const h = HILF[v.hilfsverb][person]
  const p = v.partizip
  if (v.hilfsverb === 'avoir') return { form: `${h} ${p}`, sprich: `${h} ${p}`, auch: [] as string[] }
  const s = /[sx]$/.test(p) ? '' : 's'
  if (person === 2) { const f = weiblich ? `${p}e` : p; return { form: `${h} ${f}`, sprich: `${h} ${f}`, auch: [] as string[] } }
  if (person === 5) { const f = weiblich ? `${p}es` : `${p}${s}`; return { form: `${h} ${f}`, sprich: `${h} ${f}`, auch: [] as string[] } }
  if (person <= 1) return { form: `${h} ${p}(e)`, sprich: `${h} ${p}`, auch: [`${h} ${p}`, `${h} ${p}e`] }
  if (person === 3) return { form: `${h} ${p}(e)${s}`, sprich: `${h} ${p}${s}`, auch: [`${h} ${p}${s}`, `${h} ${p}es`] }
  return { form: `${h} ${p}(e)${s && `(${s})`}`, sprich: `${h} ${p}`, auch: [`${h} ${p}`, `${h} ${p}e`, `${h} ${p}${s}`, `${h} ${p}es`] }
}

/** Alle Formen einer Stufe, Verb für Verb. */
export function formenFuer(id: VerbStufe, verben: Iterable<Verb>): Form[] {
  const st = STUFEN.find((s) => s.id === id)!
  const nach = new Map([...verben].map((v) => [v.inf, v]))
  return st.verben.flatMap((inf) => {
    const v = nach.get(inf)
    if (!v) return []
    return PRON.map((_, person): Form => {
      const weiblich = st.zeit === 'pc' && v.hilfsverb === 'être' && person === 2 // „elle est allée“ übt die Angleichung
      const pc = st.zeit === 'pc' ? passeCompose(v, person, weiblich) : undefined
      const form = pc?.form ?? v[st.zeit as 'p'][person]
      const pronomen = weiblich ? 'elle' : fuerwort(person, form)
      return {
        id: `${st.zeit}:${inf}:${person}`, stufe: id, zeit: st.zeit, inf, person, pronomen, form,
        voll: verbinde(pronomen, form), sprich: verbinde(pronomen, pc?.sprich ?? form), auch: pc?.auch ?? [],
        de: deutsch(inf, st.zeit, person, weiblich),
        laut: st.zeit === 'pc' ? undefined : v.laut?.[st.zeit]?.[person],
      }
    })
  })
}

/** Sicher gekonnt = Karte im Wiederholungsstadium (über die ersten Lernschritte hinaus). */
export const isMastered = (c?: CardState) => !!c && c.state === State.Review

export function stageProgress(formen: Form[], cards: Map<string, CardState>) {
  const mastered = formen.filter((f) => isMastered(cards.get(f.id))).length
  return { mastered, total: formen.length, ratio: formen.length ? mastered / formen.length : 0 }
}

export function unlockedStages(progress: Record<VerbStufe, number>): Set<VerbStufe> {
  return new Set(STUFEN.filter((s) => !s.needs || progress[s.needs] >= UNLOCK_AT).map((s) => s.id))
}

/** Wie viele Stufen offen sind (für den Erfolg „Alle Zeiten“). */
export function offeneStufen(verben: Iterable<Verb>, cards: Map<string, CardState>) {
  const vs = [...verben]
  const p = Object.fromEntries(STUFEN.map((s) => [s.id, stageProgress(formenFuer(s.id, vs), cards).ratio])) as Record<VerbStufe, number>
  return unlockedStages(p).size
}

/** Formen für eine Runde: fällige zuerst, dann bis zu `newMax` neue (in Lernreihenfolge), aufgefüllt mit bekannten. */
export function pickRound(formen: Form[], cards: Map<string, CardState>, n = 12, newMax = 6, now = Date.now(), rand = Math.random) {
  const due = formen.filter((f) => { const c = cards.get(f.id); return c && istFaellig(c, now) }).sort((a, b) => cards.get(a.id)!.due - cards.get(b.id)!.due)
  const fresh = formen.filter((f) => !cards.get(f.id)).slice(0, newMax)
  const known = shuffle(formen.filter((f) => { const c = cards.get(f.id); return c && !istFaellig(c, now) }), rand)
  const out: Form[] = []
  for (const f of [...due, ...fresh, ...known]) if (out.length < n && !out.includes(f)) out.push(f)
  return out
}

/** Klingen zwei Formen (mit Fürwort) gleich? Dann dürfen sie beim Hören nicht zusammen zur Auswahl stehen. */
export function klingtGleich(a: Form, b: Form) {
  if (a.inf !== b.inf) return false
  const personen = new Set([a.person, b.person])
  // il parle / ils parlent: das s in „ils“ ist stumm – hörbar nur vor Vokal (ils‿aiment) oder bei anderer Form (est/sont)
  if (personen.has(2) && personen.has(5)) return !(a.laut && b.laut && a.laut !== b.laut) && !vokal(a.form) && !vokal(b.form)
  return false
}

/** 3 Ablenker plus die richtige Antwort, gemischt: zuerst andere Personen desselben Verbs, dann gleiche Person anderer Verben. */
export function optionsFor(ziel: Form, pool: Form[], modus: 'form' | 'voll' = 'form', rand = Math.random) {
  const verschieden = (a: Form, b: Form) => a[modus] !== b[modus]
  const selbes = shuffle(pool.filter((f) => f.inf === ziel.inf && f.id !== ziel.id), rand)
  const andere = shuffle(pool.filter((f) => f.inf !== ziel.inf && f.person === ziel.person), rand)
  const out: Form[] = [ziel]
  for (const f of [...selbes, ...andere]) {
    if (out.length === 4) break
    if (out.some((o) => !verschieden(o, f))) continue
    if (modus === 'voll' && out.some((o) => klingtGleich(o, f))) continue
    if (modus === 'form' && f.auch.some((x) => ziel.auch.includes(x))) continue
    out.push(f)
  }
  return shuffle(out, rand)
}

export type { Zeit as Zeitform }
