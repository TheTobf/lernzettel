import type { LearnData } from './data'
import type { Sentence, Tempus, Token, Word } from './types'
import { norm, vergleiche, type Urteil } from './text'

export type QuizMode = 'auswahl' | 'tippen' | 'hoeren'

const zielTokens = (s: Sentence) => s.tokens.filter((t) => t.target)

/** Die gesuchte Lücke, wie sie im Satz steht (ohne Zwischenraum am Ende). */
export function antwortVon(s: Sentence) {
  const ts = zielTokens(s)
  return ts.map((t, i) => t.s + (i < ts.length - 1 ? t.n ?? '' : '')).join('')
}

/** Antwort für die Auswahlknöpfe: klein geschrieben, wenn sie nur wegen des Satzanfangs groß ist. */
export function antwortKlein(s: Sentence, w: Word) {
  const a = antwortVon(s)
  const amAnfang = s.tokens.findIndex((t) => t.target) === s.tokens.findIndex((t) => /\p{L}/u.test(t.s))
  return amAnfang && !/^\p{Lu}/u.test(w.surface) ? a.charAt(0).toLowerCase() + a.slice(1) : a
}

/** Tipp-Auswertung: Groß-/Kleinschreibung und Satzzeichen egal, fehlende Akzente = „fast“. */
export const pruefeTippen = (eingabe: string, s: Sentence): Urteil => vergleiche(eingabe, [antwortVon(s)])

/** Einfacher, wiederholbarer Zufall (für Tests). */
export function rng(seed: number) {
  let t = seed >>> 0
  return () => {
    t = (t + 0x6d2b79f5) >>> 0
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

export function shuffle<T>(arr: readonly T[], rand = Math.random) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Das Wort in derselben Form wie die Lücke („p3“ = nous-Form, „f“ = weiblich …), damit die Grammatik nichts verrät. */
export function inForm(w: Word, form: string | undefined, data: Pick<LearnData, 'verben'>): string | undefined {
  if (w.pos === 'Verb') {
    const v = data.verben.get(w.id)
    if (!v || v.reflexiv) return undefined
    if (!form || form === 'inf') return v.inf
    if (form.startsWith('pp')) return v.partizip + (form === 'ppf' ? 'e' : form === 'ppfp' ? 'es' : form === 'ppp' && !/[sx]$/.test(v.partizip) ? 's' : '')
    if (form.startsWith('imp')) return v.imp?.[+form.slice(3)]
    return v[form[0] as Tempus]?.[+form.slice(1)] || undefined
  }
  if (!form) return w.surface
  return w.formen?.[form as 'f' | 'mp' | 'fp' | 'p']
}

const vokalAnlaut = (s: string) => /^[aeiouyhàâäéèêëîïôöûùüœ]/i.test(s)

/** 4 Antwortmöglichkeiten: die richtige und 3 plausible – gleiche Wortart, gleiche Form, gleiches Geschlecht, andere Bedeutung. */
export function choicesFor(word: Word, s: Sentence, data: LearnData, learned: Set<string>, rand = Math.random) {
  const richtig = antwortKlein(s, word)
  const erstes = s.tokens.findIndex((t) => t.target)
  const nachApostroph = s.tokens[erstes - 1]?.s.endsWith('’')
  const bedeutung = new Set(word.meaningsDe.map((m) => norm(m.replace(/\(.*?\)/g, ''))))
  const reflexiv = !!data.verben.get(word.id)?.reflexiv
  const kandidaten = data.words.flatMap((w) => {
    if (w.id === word.id || w.meaningsDe.some((m) => bedeutung.has(norm(m.replace(/\(.*?\)/g, ''))))) return []
    let text: string | undefined
    if (w.pos === word.pos && !reflexiv) text = inForm(w, s.form, data)
    else {
      const ws = data.sentences.get(w.sentenceIds[0])
      text = ws && antwortKlein(ws, w)
    }
    if (!text || norm(text) === norm(richtig) || text.includes(' ') !== richtig.includes(' ') && word.pos !== 'Ausdruck') return []
    let p = Math.abs(w.rank - word.rank) + rand() * 160
    if (w.pos !== word.pos) p += 3000
    if (word.genus && w.genus !== word.genus) p += 1500
    if (vokalAnlaut(text) !== vokalAnlaut(richtig)) p += nachApostroph ? 4000 : word.pos === 'Nomen' ? 700 : 0
    if (!learned.has(w.id)) p += 260
    return [{ text, p }]
  }).sort((a, b) => a.p - b.p)
  const gewaehlt: string[] = []
  for (const k of kandidaten) {
    if (!gewaehlt.some((g) => norm(g) === norm(k.text))) gewaehlt.push(k.text)
    if (gewaehlt.length === 3) break
  }
  return shuffle([richtig, ...gewaehlt], rand)
}

/** Hinweis beim Eintippen: Bedeutung und – falls die Lücke gebeugt ist – die Grundform. */
export function tippHinweis(w: Word, s: Sentence) {
  const gebeugt = norm(antwortVon(s)) !== norm(w.surface)
  return { de: w.meaningsDe[0], grundform: gebeugt ? w.surface : undefined, erster: antwortKlein(s, w).charAt(0), laenge: [...antwortVon(s)].length }
}

export interface QuizStats { total: number; right: number; bestCombo: number; wrong: Word[] }

export function addResult(st: QuizStats, word: Word, ok: boolean, combo: number): QuizStats {
  return {
    total: st.total + 1,
    right: st.right + (ok ? 1 : 0),
    bestCombo: Math.max(st.bestCombo, combo),
    wrong: ok ? st.wrong : [...st.wrong, word],
  }
}

/** Urteil unter der Runde, wie am Heftrand: Französisch mit deutscher Erklärung. */
export function verdict(st: Pick<QuizStats, 'total' | 'right'>) {
  const p = st.total ? st.right / st.total : 0
  if (p === 1) return { fr: 'Parfait !', de: 'Alles richtig.' }
  if (p >= 0.8) return { fr: 'Très bien !', de: 'Sehr gut.' }
  if (p >= 0.6) return { fr: 'Bien !', de: 'Gut gemacht.' }
  return { fr: 'Courage !', de: 'Die Wörter kommen bald wieder.' }
}

export type { Token }
