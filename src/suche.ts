import type { Begriff } from './begriffe'
import { fachById } from './faecher'
import { slug } from './markdown'
import { klartext, platz, vergleiche, type Zettel } from './zettel'

/** Textstelle mit den gefundenen Wörtern, zum Hervorheben in Stücke geteilt */
export interface Ausschnitt {
  teile: { text: string; treffer: boolean }[]
}

export interface Fundstelle extends Ausschnitt {
  /** Überschrift, unter der die Stelle steht */
  abschnitt?: string
  /** Sprungmarke dieser Überschrift */
  marke?: string
}

export interface ZettelTreffer {
  zettel: Zettel
  imTitel: boolean
  stellen: Fundstelle[]
}

function woerter(frage: string): string[] {
  return frage.toLowerCase().split(/\s+/).filter(Boolean)
}

function maskiere(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function hebeHervor(text: string, frage: string): Ausschnitt {
  const w = woerter(frage)
  if (!w.length) return { teile: [{ text, treffer: false }] }
  const teile = text.split(new RegExp(`(${w.map(maskiere).join('|')})`, 'gi')).filter(Boolean)
  return { teile: teile.map((t) => ({ text: t, treffer: w.includes(t.toLowerCase()) })) }
}

/** Lernzettel in Abschnitte zerlegt (Testfragen ausgenommen), einmal berechnet und gemerkt */
const abschnitte = new Map<string, { titel?: string; marke?: string; text: string }[]>()

function zerlege(md: string) {
  let r = abschnitte.get(md)
  if (r) return r
  const ohneFragen = md.replace(/^>\s?\[!(FRAGE|QUIZ|MC|TESTFRAGE)\][^\n]*\n(?:>[^\n]*(?:\n|$))*/gim, '')
  const marken = new Map<string, number>()
  r = ohneFragen.split(/^(?=##+ )/m).map((stueck) => {
    const kopf = /^#+ (.+)\n?/.exec(stueck)
    if (!kopf) return { text: klartext(stueck) }
    const titel = kopf[1].replace(/[*_`$\\]/g, '').replace(/\s+/g, ' ').trim()
    const basis = `h-${slug(titel)}`
    const n = marken.get(basis) ?? 0
    marken.set(basis, n + 1)
    return { titel, marke: n ? `${basis}-${n + 1}` : basis, text: klartext(stueck.slice(kopf[0].length)) }
  })
  abschnitte.set(md, r)
  return r
}

/** Volltextsuche mit bis zu drei Fundstellen je Lernzettel. Alle Wörter müssen im Lernzettel vorkommen. */
export function sucheZettel(alle: Zettel[], frage: string): ZettelTreffer[] {
  const w = woerter(frage)
  if (!w.length) return []
  const treffer: ZettelTreffer[] = []
  for (const zettel of alle) {
    const fach = fachById(zettel.fach)
    const kopf = `${zettel.titel} ${zettel.kurz ?? ''} ${platz(zettel)} ${fach?.name} ${fach?.kurz}`.toLowerCase()
    const teile = zerlege(zettel.inhalt)
    const ganz = `${kopf} ${teile.map((t) => `${t.titel ?? ''} ${t.text}`).join(' ')}`.toLowerCase()
    if (!w.every((x) => ganz.includes(x))) continue
    const stellen: (Fundstelle & { punkte: number })[] = []
    for (const t of teile) {
      const text = t.text.toLowerCase()
      const pos = w.map((x) => text.indexOf(x)).filter((p) => p >= 0)
      const imKopf = w.filter((x) => t.titel?.toLowerCase().includes(x)).length
      if (!pos.length && !imKopf) continue
      const anfang = Math.max(0, (pos.length ? Math.min(...pos) : 0) - 45)
      const von = anfang && t.text.indexOf(' ', anfang) + 1
      const ausschnitt = `${von ? '… ' : ''}${t.text.slice(von, von + 130).trim()}${von + 130 < t.text.length ? ' …' : ''}`
      stellen.push({ ...hebeHervor(ausschnitt, frage), abschnitt: t.titel, marke: t.marke, punkte: pos.length + imKopf * 2 })
    }
    stellen.sort((a, b) => b.punkte - a.punkte)
    treffer.push({ zettel, imTitel: w.every((x) => kopf.includes(x)), stellen: stellen.slice(0, 3).map(({ punkte: _, ...s }) => s) })
  }
  return treffer.sort((a, b) => Number(b.imTitel) - Number(a.imTitel) || vergleiche(a.zettel, b.zettel))
}

/** Fachbegriffe, deren Name passt – Anfang des Wortes zuerst */
export function sucheBegriffe(begriffe: Begriff[], frage: string): Begriff[] {
  const q = frage.trim().toLowerCase()
  if (q.length < 2) return []
  const rang = (b: Begriff) => (b.begriff.toLowerCase().startsWith(q) ? 0 : 1)
  return begriffe.filter((b) => [b.begriff, ...b.formen].some((f) => f.toLowerCase().includes(q))).sort((a, b) => rang(a) - rang(b))
}
