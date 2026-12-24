/**
 * Liest die handgepflegten Wortdateien (scripts/manual/*.txt). Ein Eintrag ist ein Block, getrennt durch eine Leerzeile:
 *
 *   boulangerie | Nf | Bäckerei | 🥐
 *   > Où est la *boulangerie* ?
 *   = Wo ist die Bäckerei?
 *   + Hinweis zur Grammatik (freiwillig)
 *   r: est=V            Rolle eines Satzteils von Hand setzen (freiwillig)
 *   k: Où / est / la boulangerie ?    Kacheln von Hand (freiwillig)
 *
 * Kopfzeile: Wort | Wortart | Bedeutungen (mit ; getrennt) | Emoji (freiwillig) | Zusätze (f=…, mp=…, fp=…, p=…, id=…, laut=…)
 * Zeilen mit „== Titel ==“ beginnen ein Thema (nur im Reise-Block), „#“ ist ein Kommentar.
 */
import type { Genus, Wortart } from '../../src/types.ts'

export interface Eintrag {
  datei: string
  zeile: number
  id: string
  surface: string
  pos: Wortart
  genus?: Genus
  nurPlural?: boolean
  bedeutungen: string[]
  emoji?: string
  zusatz: Record<string, string>
  fr: string            // mit *Zielwort* markiert
  de: string
  notiz: string
  rollen?: string
  kacheln?: string
  thema?: string
}

const POS: Record<string, Wortart> = {
  N: 'Nomen', V: 'Verb', A: 'Adjektiv', Adv: 'Adverb', Pron: 'Pronomen', 'Präp': 'Präposition', Konj: 'Konjunktion',
  Begl: 'Begleiter', Zahl: 'Zahlwort', Int: 'Interjektion', Ausd: 'Ausdruck',
}

/** Kennung: Kleinbuchstaben mit Akzenten, Leerzeichen → „-“, Apostrophe weg. Akzente bleiben, damit ou ≠ où. */
export const kennung = (s: string) => s.toLowerCase().replace(/[’']/g, '').replace(/\s+/g, '-')

export function leseQuelle(text: string, datei = '?'): Eintrag[] {
  const out: Eintrag[] = []
  let thema: string | undefined
  let akt: Partial<Eintrag> | undefined
  const fehler = (z: number, m: string): never => { throw new Error(`${datei}:${z}: ${m}`) }
  const fertig = (z: number) => {
    if (!akt) return
    if (!akt.fr) fehler(z, `${akt.surface}: Satz fehlt`)
    if (!akt.de) fehler(z, `${akt.surface}: Übersetzung fehlt`)
    out.push(akt as Eintrag)
    akt = undefined
  }
  const zeilen = text.split(/\r?\n/)
  zeilen.forEach((roh, i) => {
    const z = i + 1
    const l = roh.trim()
    if (!l) return fertig(z)
    if (l.startsWith('#')) return
    const t = /^==\s*(.*?)\s*==$/.exec(l)
    if (t) { fertig(z); thema = t[1] || undefined; return }
    if (l.startsWith('> ')) { if (!akt) fehler(z, 'Satz ohne Wort'); akt!.fr = l.slice(2).trim(); return }
    if (l.startsWith('= ')) { akt!.de = l.slice(2).trim(); return }
    if (l.startsWith('+ ')) { akt!.notiz = l.slice(2).trim(); return }
    if (l.startsWith('r: ')) { akt!.rollen = l.slice(3).trim(); return }
    if (l.startsWith('k: ')) { akt!.kacheln = l.slice(3).trim(); return }
    fertig(z)
    const [wort, art, bed, emoji, ...rest] = l.split('|').map((x) => x.trim())
    if (!wort || !art || !bed) fehler(z, `Kopfzeile unvollständig: ${l}`)
    const m = /^(N)(mf|m|f)(p?)$/.exec(art)
    const pos = m ? 'Nomen' : POS[art]
    if (!pos) fehler(z, `unbekannte Wortart „${art}“`)
    const zusatz: Record<string, string> = {}
    for (const x of rest.flatMap((r) => r.split(',').map((y) => y.trim())).filter(Boolean)) {
      const k = x.indexOf('=')
      if (k < 1) fehler(z, `Zusatz „${x}“ ohne =`)
      zusatz[x.slice(0, k).trim()] = x.slice(k + 1).trim()
    }
    akt = {
      datei, zeile: z, id: zusatz.id ?? kennung(wort), surface: wort, pos,
      genus: m ? (m[2] as Genus) : undefined, nurPlural: m?.[3] === 'p' || undefined,
      bedeutungen: bed.split(';').map((x) => x.trim()).filter(Boolean),
      emoji: emoji || undefined, zusatz, notiz: '', thema,
    }
  })
  fertig(zeilen.length)
  return out
}
