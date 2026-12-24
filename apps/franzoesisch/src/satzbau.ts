import type { ArtikelInfo, Sentence, Word } from './types'
import { shuffle } from './quiz'

/** Sätze aus gelernten Wörtern, deren Kacheln sich zum Ordnen eignen (3–7 Teile, alle verschieden). */
export function ordnenSaetze(sentences: Sentence[], learnedWordIds: Set<string>) {
  return sentences.filter((s) =>
    learnedWordIds.has(s.wordId) && s.chunks.length >= 3 && s.chunks.length <= 7 && new Set(s.chunks).size === s.chunks.length)
}

/** Kacheln mischen – garantiert nicht in der Lösungsreihenfolge. */
export function mischen(chunks: string[], rand = Math.random) {
  if (chunks.length < 2) return [...chunks]
  for (let n = 0; n < 20; n++) {
    const a = shuffle(chunks, rand)
    if (a.join(' ') !== chunks.join(' ')) return a
  }
  return [...chunks].reverse()
}

export const ordnungRichtig = (gelegt: string[], s: Sentence) => gelegt.join(' ') === s.chunks.join(' ')

// ---------- Artikel-Lücke ----------

const vokal = (w: string) => /^[aeiouyhàâäéèêëîïôöûùüœæ]/i.test(w)

type Familie = 'bestimmt' | 'unbestimmt' | 'menge' | 'zu' | 'mein' | 'dein' | 'sein' | 'dieser'
const REIHE: Record<Familie, { m: string; f: string; v: string; p: string }> = {
  bestimmt: { m: 'le', f: 'la', v: 'l’', p: 'les' },
  unbestimmt: { m: 'un', f: 'une', v: '', p: 'des' },
  menge: { m: 'du', f: 'de la', v: 'de l’', p: 'des' },
  zu: { m: 'au', f: 'à la', v: 'à l’', p: 'aux' },
  mein: { m: 'mon', f: 'ma', v: 'mon', p: 'mes' },
  dein: { m: 'ton', f: 'ta', v: 'ton', p: 'tes' },
  sein: { m: 'son', f: 'sa', v: 'son', p: 'ses' },
  dieser: { m: 'ce', f: 'cette', v: 'cet', p: 'ces' },
}
const FAMILIE: Record<string, Familie> = {
  le: 'bestimmt', la: 'bestimmt', 'l’': 'bestimmt', les: 'bestimmt', un: 'unbestimmt', une: 'unbestimmt', des: 'unbestimmt',
  du: 'menge', 'de la': 'menge', 'de l’': 'menge', au: 'zu', 'à la': 'zu', 'à l’': 'zu', aux: 'zu',
  mon: 'mein', ma: 'mein', mes: 'mein', ton: 'dein', ta: 'dein', tes: 'dein', son: 'sein', sa: 'sein', ses: 'sein',
  ce: 'dieser', cet: 'dieser', cette: 'dieser', ces: 'dieser',
}

export interface ArtikelAufgabe {
  sentence: Sentence
  info: ArtikelInfo
  answer: string       // „la“, „de l’“ …
  options: string[]
  warum: string
}

const lueckeText = (s: Sentence, a: ArtikelInfo) =>
  s.tokens.slice(a.i, a.i + a.l).map((t, k) => t.s + (k < a.l - 1 ? t.n ?? '' : '')).join('').toLowerCase()

/** Welche Form der Reihe passt zu Geschlecht, Zahl und Anlaut? */
export function richtigeForm(fam: Familie, a: Pick<ArtikelInfo, 'g' | 'p' | 'vor'>, apostroph: boolean) {
  const r = REIHE[fam]
  if (a.p) return r.p
  if (apostroph && r.v) return fam === 'mein' || fam === 'dein' || fam === 'sein' ? r.v : a.g === 'f' && fam === 'dieser' ? r.f : r.v
  return r[a.g]
}

const ART: Record<'m' | 'f', string> = { m: 'männlich', f: 'weiblich' }

/** Eine Lücke pro Satz – nur, wenn Satz und Regel übereinstimmen (sonst lieber keine Aufgabe). */
export function artikelAufgabe(s: Sentence, rand = Math.random): ArtikelAufgabe | undefined {
  const passend = (s.artikel ?? []).flatMap((a) => {
    const text = lueckeText(s, a)
    const fam = FAMILIE[text]
    if (!fam) return []
    // „du“, „des“ können auch „von dem/von den“ heißen – als Antwort bleiben sie richtig, die Reihe ist dieselbe
    const apostroph = text.endsWith('’') || (['mein', 'dein', 'sein'].includes(fam) && a.g === 'f' && !a.p && vokal(a.vor) && text.endsWith('on')) || text === 'cet'
    return richtigeForm(fam, a, apostroph) === text ? [{ a, text, fam, apostroph }] : []
  })
  if (!passend.length) return undefined
  const { a, text, fam, apostroph } = passend[Math.floor(rand() * passend.length)]
  const options = shuffle([...new Set(Object.values(REIHE[fam]).filter(Boolean))], rand)
  const warum = a.p ? `${a.nomen} steht in der Mehrzahl.`
    : apostroph && fam === 'bestimmt' ? `${a.nomen} ist ${ART[a.g]}. Vor einem Vokal oder stummen h wird ${a.g === 'f' ? 'la' : 'le'} zu l’.`
    : apostroph && (fam === 'menge' || fam === 'zu') ? `${a.nomen} ist ${ART[a.g]}. Vor einem Vokal oder stummen h steht ${text}.`
    : text === 'cet' ? `${a.nomen} ist männlich und beginnt mit Vokal oder stummem h – dann heißt es cet.`
    : apostroph ? `${a.nomen} ist weiblich, aber vor einem Vokal sagt man trotzdem ${text}.`
    : `${a.nomen} ist ${ART[a.g]}.`
  return { sentence: s, info: a, answer: text, options, warum }
}

/** Beispielsätze für eine Grammatik-Lektion: gelernte Wörter zuerst, dann nach Lernreihenfolge. */
export function beispiele(muster: RegExp, sentences: Sentence[], words: Map<string, Word>, learned: Set<string>, n = 3) {
  return sentences
    .filter((s) => muster.test(s.fr) && s.fr.length <= 60)
    .sort((a, b) =>
      (learned.has(a.wordId) ? 0 : 1000) - (learned.has(b.wordId) ? 0 : 1000)
      + (words.get(a.wordId)?.rank ?? 9999) / 10 - (words.get(b.wordId)?.rank ?? 9999) / 10)
    .slice(0, n)
}
