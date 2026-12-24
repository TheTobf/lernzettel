/** Französische und deutsche Zeichensetzung vereinheitlichen. */

const SCHMAL = '\u202f'
const FEST = '\u00a0'

/** Typografischer Apostroph; schmales geschütztes Leerzeichen vor ! ? ;, geschütztes vor „:“ und in « ». */
export function setzeFranzoesisch(s: string) {
  return s
    .replace(/'/g, '’')
    .replace(/\.\.\./g, '…')
    .replace(/\s*([!?;]+)/g, `${SCHMAL}$1`)
    .replace(/(\d)\s*:\s*(\d)/g, '$1:$2')
    .replace(/(?<!\d)\s*:(?!\d)/g, `${FEST}:`)
    .replace(/«\s*/g, `«${FEST}`)
    .replace(/\s*»/g, `${FEST}»`)
    .replace(/(\d)\s+(euros?|heures?|minutes?|%|€)/g, `$1${FEST}$2`)
    .replace(/ {2,}/g, ' ')
    .trim()
}

export const setzeDeutsch = (s: string) => s.replace(/(\p{L})'(\p{L}|\s|$)/gu, '$1’$2').replace(/\.\.\./g, '…').replace(/ {2,}/g, ' ').trim()
