/** Vergleichen und Darstellen französischer Texte. */

/**
 * Vergleichsform: Kleinbuchstaben, gerade Apostrophe, einfache Leerzeichen, œ → oe, ohne Satzzeichen.
 * Bindestriche zählen wie Leerzeichen (petit déjeuner = petit-déjeuner).
 */
export const norm = (s: string) =>
  s.normalize('NFC').toLowerCase()
    .replace(/[’ʼ‘`´]/g, '\'')
    .replace(/œ/g, 'oe').replace(/æ/g, 'ae')
    .replace(/[.,!?…;:«»"„“”]/g, ' ')
    .replace(/[-‐-‒–]/g, ' ')
    .replace(/[\s\u00a0\u202f]+/g, ' ')
    .replace(/' /g, '\'')
    .trim()

/** Wie norm, zusätzlich ohne Akzente und ohne Häkchen am c. */
export const ohneAkzente = (s: string) => norm(s).normalize('NFD').replace(/\p{M}/gu, '')

export type Urteil = 'richtig' | 'fast' | 'falsch'

/** Getippte Antwort prüfen: fehlende oder falsche Akzente zählen als „fast richtig“. */
export function vergleiche(eingabe: string, loesungen: string[]): Urteil {
  const x = norm(eingabe)
  if (!x) return 'falsch'
  if (loesungen.some((l) => norm(l) === x)) return 'richtig'
  const y = ohneAkzente(eingabe)
  return loesungen.some((l) => ohneAkzente(l) === y) ? 'fast' : 'falsch'
}

/** Buchstaben der Lösung; `rot` = hier fehlte der Akzent oder war falsch (für die Korrektur mit rotem Stift). */
export function korrektur(eingabe: string, loesung: string): { c: string; rot: boolean }[] {
  const e = [...eingabe.trim().normalize('NFC').replace(/œ/gi, 'oe')]
  const out: { c: string; rot: boolean }[] = []
  let i = 0
  for (const c of loesung.normalize('NFC')) {
    if (/œ/i.test(c)) { out.push({ c, rot: false }); i += 2; continue }
    const da = e[i]
    out.push({ c, rot: da !== undefined && da.toLowerCase() !== c.toLowerCase() && ohneAkzente(da) === ohneAkzente(c) && /\p{L}/u.test(c) })
    i++
  }
  return out
}

/** Für die Sprachausgabe: gerade Apostrophe, normale Leerzeichen. */
export const zumSprechen = (s: string) => s.replace(/’/g, '\'').replace(/[\u00a0\u202f]/g, ' ')

/** Artikel + Wort wie angezeigt: „la gare“, „l’eau“. */
export const mitArtikel = (w: { surface: string; artikel?: string }) =>
  !w.artikel ? w.surface : w.artikel.endsWith('’') ? w.artikel + w.surface : `${w.artikel} ${w.surface}`

/** Knöpfe unter Eingabefeldern: Zeichen, die auf der deutschen Tastatur fehlen oder umständlich sind. */
export const AKZENTE = ['é', 'è', 'ê', 'à', 'â', 'ç', 'î', 'ô', 'û', 'ù', 'ë', 'ï', 'œ', '’'] as const

/** Fügt ein Zeichen an der Schreibmarke ein (statt am Ende). */
export function einfuegen(wert: string, zeichen: string, von: number | null, bis: number | null) {
  const a = von ?? wert.length
  const b = bis ?? a
  return { wert: wert.slice(0, a) + zeichen + wert.slice(b), marke: a + zeichen.length }
}
