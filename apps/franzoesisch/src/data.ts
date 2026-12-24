import type { Sentence, Verb, Word } from './types'

const url = (p: string) => `${import.meta.env.BASE_URL}${p}`

export interface LearnData {
  words: Word[]
  byId: Map<string, Word>
  sentences: Map<string, Sentence>
  verben: Map<string, Verb>
}

export function baueDaten(words: Word[], sentences: Sentence[], verben: Verb[]): LearnData {
  return {
    words,
    byId: new Map(words.map((w) => [w.id, w])),
    sentences: new Map(sentences.map((s) => [s.id, s])),
    verben: new Map(verben.map((v) => [v.id, v])),
  }
}

let cache: Promise<LearnData> | undefined

async function hole<T>(p: string): Promise<T> {
  const r = await fetch(url(p))
  if (!r.ok) throw new Error(`${p}: ${r.status}`)
  return r.json() as Promise<T>
}

/** Lädt die Lerndaten einmalig (der Service Worker hält sie danach offline bereit). */
export function loadData(): Promise<LearnData> {
  cache ??= Promise.all([hole<Word[]>('data/woerter.json'), hole<Sentence[]>('data/saetze.json'), hole<Verb[]>('data/verben.json')])
    .then(([w, s, v]) => baueDaten(w, s, v))
    .catch((e) => { cache = undefined; throw e }) // beim nächsten Aufruf neu versuchen
  return cache
}
