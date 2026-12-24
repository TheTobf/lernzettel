import { mische } from './fragen'
import { slug } from './markdown'
import { tageZwischen } from './woche'
import { leseKopf } from './zettel'

/**
 * Lückentexte: stehen pro Fach in inhalte/<fach>/_luecken.md.
 *
 *   ## Mengen
 *   lesen: uebung-04-1-mengen-grundbegriffe
 *
 *   - Die Objekte einer Menge heißen {{Elemente|Element}}.
 *   - Als Dezimalzahl sind Brüche {{~abbrechend}} oder {{~periodisch}}.
 *     > Eselsbrücke, die nach dem Auflösen erscheint.
 *
 * {{…}} ist eine Lücke. Hinter „|“ stehen weitere Antworten, die beim Eintippen gelten (Pflicht, wenn die Lösung eine
 * Formel ist). „~“ = die Reihenfolge ist egal, „!“ = genau so geschrieben (z. B. Excel-Funktionen).
 */
export interface Luecke {
  /** Lösung, wie sie angezeigt wird (Markdown, auch Formeln) */
  loesung: string
  /** weitere gültige Schreibweisen beim Eintippen */
  auch: string[]
  /** mit den anderen so markierten Lücken des Satzes vertauschbar */
  tauschbar: boolean
  /** Tippfehler werden nicht verziehen */
  genau: boolean
}

export type SatzTeil = { text: string } | { luecke: number }

export interface LueckenSatz {
  /** stabiler Schlüssel aus dem Satz – daran hängt der gespeicherte Lernstand */
  key: string
  fach: string
  thema: string
  teile: SatzTeil[]
  luecken: Luecke[]
  /** Eselsbrücke oder Zusatz, erscheint nach dem Auflösen */
  merkhilfe?: string
}

export interface LueckenThema {
  id: string
  titel: string
  /** ID des Lernzettels zum Nachlesen, z. B. „mathe/uebung-04-1-…“ */
  zettel?: string
  saetze: LueckenSatz[]
}

const LUECKE = /\{\{([~!]*)(.+?)\}\}/g
/** In `Code` ist $ ein normales Zeichen (z. B. $A$1 in Excel) und keine Formel */
const ohneCode = (text: string) => text.replace(/`[^`]*`/g, '')

function hash(text: string): string {
  let h = 5381
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0
  return (h >>> 0).toString(36)
}

function leseSatz(roh: string, merkhilfe: string, fach: string, thema: string): { satz: LueckenSatz; fehler: string[] } {
  const fehler: string[] = []
  const luecken: Luecke[] = []
  const teile: SatzTeil[] = []
  let bis = 0
  let davor = ''
  let schluessel = ''
  for (const m of roh.matchAll(LUECKE)) {
    const text = roh.slice(bis, m.index)
    davor += text
    if (text) teile.push({ text })
    const [loesung, ...auch] = m[2].split('|').map((a) => a.trim())
    if (!loesung) fehler.push('leere Lücke')
    if (loesung.includes('$') && !auch.length) fehler.push(`Formel ${loesung} braucht eine Schreibweise zum Eintippen`)
    if ((ohneCode(davor).match(/\$/g)?.length ?? 0) % 2) fehler.push('Lücke steckt in einer Formel')
    if ((davor.match(/\*\*/g)?.length ?? 0) % 2) fehler.push('Lücke steckt in fettem Text')
    teile.push({ luecke: luecken.length })
    luecken.push({ loesung, auch, tauschbar: m[1].includes('~'), genau: m[1].includes('!') })
    schluessel += `${text}{${loesung}}`
    bis = m.index + m[0].length
  }
  const ende = roh.slice(bis)
  if (ende) teile.push({ text: ende })
  schluessel += ende
  if (!luecken.length) fehler.push('keine Lücke {{…}}')
  if (/\{\{|\}\}/.test(teile.map((t) => ('text' in t ? t.text : '')).join(''))) fehler.push('Klammern {{ }} passen nicht zusammen')
  if (luecken.filter((l) => l.tauschbar).length === 1) fehler.push('„~“ braucht mindestens zwei Lücken')
  return {
    satz: { key: `${fach}#${hash(schluessel.replace(/\s+/g, ' ').trim())}`, fach, thema, teile, luecken, merkhilfe: merkhilfe || undefined },
    fehler: fehler.map((f) => `„${roh.slice(0, 50)}…“: ${f}`),
  }
}

/** Liest inhalte/<fach>/_luecken.md (+ Fehlermeldungen für die Tests) */
export function leseLuecken(md: string, fach: string): { themen: LueckenThema[]; fehler: string[] } {
  const fehler: string[] = []
  const themen: LueckenThema[] = []
  const bloecke = leseKopf(md).inhalt.split(/^##[ \t]+(.+)$/m)
  // bloecke = [Vorspann, Titel1, Text1, Titel2, Text2, …]
  for (let i = 1; i < bloecke.length; i += 2) {
    const titel = bloecke[i].trim()
    const thema: LueckenThema = { id: slug(titel), titel, saetze: [] }
    const saetze: { text: string; merkhilfe: string }[] = []
    for (const zeile of bloecke[i + 1].split('\n')) {
      const lesen = /^lesen:\s*(\S+)\s*$/.exec(zeile)
      if (lesen) thema.zettel = `${fach}/${lesen[1]}`
      else if (/^- /.test(zeile)) saetze.push({ text: zeile.slice(2).trim(), merkhilfe: '' })
      else if (/^\s+>/.test(zeile) && saetze.length) saetze.at(-1)!.merkhilfe = `${saetze.at(-1)!.merkhilfe} ${zeile.replace(/^\s+>\s?/, '')}`.trim()
      else if (/^\s+\S/.test(zeile) && saetze.length) saetze.at(-1)!.text += ` ${zeile.trim()}`
      else if (zeile.trim()) fehler.push(`„${titel}“: Zeile nicht verstanden: ${zeile.trim().slice(0, 60)}`)
    }
    if (!saetze.length) fehler.push(`„${titel}“: keine Sätze`)
    for (const s of saetze) {
      const r = leseSatz(s.text, s.merkhilfe, fach, thema.id)
      fehler.push(...r.fehler)
      if (r.satz.luecken.length) thema.saetze.push(r.satz)
    }
    themen.push(thema)
  }
  const doppelt = (liste: string[]) => liste.filter((x, i) => liste.indexOf(x) !== i)
  for (const id of doppelt(themen.map((t) => t.id))) fehler.push(`Thema „${id}“ doppelt`)
  const alle = themen.flatMap((t) => t.saetze)
  for (const key of doppelt(alle.map((s) => s.key))) fehler.push(`Satz doppelt: ${satzText(alle.find((s) => s.key === key)!)}`)
  return { themen, fehler }
}

/** Satz mit eingesetzten Lösungen als Markdown */
export function satzText(satz: LueckenSatz): string {
  return satz.teile.map((t) => ('text' in t ? t.text : satz.luecken[t.luecke].loesung)).join('')
}

// ---------- Antworten prüfen ----------

const HOCH: Record<string, string> = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', ⁿ: 'n', '⁻': '-' }

/** Vereinheitlicht Schreibweisen, damit „Aequivalenz“ = „Äquivalenz“ und „pq Formel“ = „pq-Formel“ ist. */
export function normiereAntwort(text: string): string {
  const t = text
    .trim()
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[−–—]/g, '-')
    .replace(/\|([^|]+)\|/g, 'betrag$1')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁻]+/g, (h) => `^${[...h].map((z) => HOCH[z]).join('')}`)
  // Rechenausdruck: nur Leerzeichen, Klammern und Malpunkte sind egal
  if (/[\d=^/+<>]/.test(t) || /^-?[a-z]{1,2}$/.test(t)) return t.replace(/[\s()·*{}]/g, '')
  return t.replace(/[^a-z0-9]/g, '')
}

/** Anzahl der Tippfehler (Levenshtein-Abstand) */
export function abstand(a: string, b: string): number {
  let zeile = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const neu = [i]
    for (let j = 1; j <= b.length; j++) neu[j] = Math.min(zeile[j] + 1, neu[j - 1] + 1, zeile[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    zeile = neu
  }
  return zeile[b.length]
}

/** „fast“ = kleiner Tippfehler oder andere Endung, zählt als richtig */
export type Urteil = 'richtig' | 'fast' | 'falsch'

export function pruefeAntwort(eingabe: string, luecke: Luecke): Urteil {
  const e = normiereAntwort(eingabe)
  if (!e) return 'falsch'
  const loesungen = [luecke.loesung, ...luecke.auch].filter((l) => !l.includes('$')).map(normiereAntwort)
  if (loesungen.includes(e)) return 'richtig'
  if (luecke.genau) return 'falsch'
  for (const l of loesungen) {
    // Vorsilben wie „un-“ oder „ir-“ drehen den Sinn um, deshalb muss der erste Buchstabe stimmen
    if (/[^a-z]/.test(l) || l[0] !== e[0]) continue
    const erlaubt = l.length >= 9 ? 2 : l.length >= 5 ? 1 : 0
    if (abstand(e, l) <= erlaubt) return 'fast'
  }
  return 'falsch'
}

/** Prüft alle Lücken eines Satzes; bei „~“-Lücken ist die Reihenfolge egal. */
export function pruefeSatz(satz: LueckenSatz, eingaben: string[]): Urteil[] {
  const urteile: Urteil[] = satz.luecken.map((l, i) => pruefeAntwort(eingaben[i] ?? '', l))
  const tausch = satz.luecken.map((l, i) => (l.tauschbar ? i : -1)).filter((i) => i >= 0)
  const frei = new Set(tausch.filter((i) => urteile[i] === 'falsch'))
  // Lösungen, die an ihrer eigenen Stelle nicht stehen, dürfen in einer anderen freien Lücke stehen
  const uebrig = new Set(frei)
  for (const i of frei) {
    for (const j of uebrig) {
      const u = pruefeAntwort(eingaben[i] ?? '', satz.luecken[j])
      if (u !== 'falsch') {
        urteile[i] = u
        uebrig.delete(j)
        break
      }
    }
  }
  return urteile
}

// ---------- Karteikasten ----------

/** Lernstand eines Satzes: Fach 1 (unsicher) bis 5 (sitzt) */
export interface LueckenStand {
  f: number
  /** wie oft gewusst / nicht gewusst */
  r: number
  x: number
  /** zuletzt geübt (JJJJ-MM-TT) */
  am: string
}

export const FAECHER_IM_KASTEN = 5
/** Nach so vielen Tagen kommt ein Satz aus Fach 1, 2, … 5 wieder dran */
export const PAUSE_TAGE = [0, 1, 3, 7, 14]

export function istFaellig(stand: LueckenStand | undefined, heute: string): boolean {
  return !!stand && tageZwischen(stand.am, heute) >= PAUSE_TAGE[stand.f - 1]
}

/** Gewusst = ein Fach weiter, nicht gewusst = zurück in Fach 1 */
export function neuerStand(alt: LueckenStand | undefined, gewusst: boolean, heute: string): LueckenStand {
  const a = alt ?? { f: 1, r: 0, x: 0, am: heute }
  return gewusst
    ? { f: Math.min(FAECHER_IM_KASTEN, a.f + 1), r: a.r + 1, x: a.x, am: heute }
    : { f: 1, r: a.r, x: a.x + 1, am: heute }
}

/** Mindestens zweimal nicht gewusst und noch nicht wieder sicher */
export function istSchwierig(stand: LueckenStand | undefined): boolean {
  return !!stand && stand.x >= 2 && stand.f <= 2
}

export interface KastenStand {
  gesamt: number
  /** Anzahl der Sätze in Fach 1 … 5 */
  faecher: number[]
  neu: number
  faellig: number
  schwierig: number
}

export function kastenStand(saetze: LueckenSatz[], staende: Record<string, LueckenStand>, heute: string): KastenStand {
  const k: KastenStand = { gesamt: saetze.length, faecher: Array(FAECHER_IM_KASTEN).fill(0), neu: 0, faellig: 0, schwierig: 0 }
  for (const s of saetze) {
    const st = staende[s.key]
    if (!st) {
      k.neu++
      continue
    }
    k.faecher[st.f - 1]++
    if (istFaellig(st, heute)) k.faellig++
    if (istSchwierig(st)) k.schwierig++
  }
  return k
}

/**
 * Sätze für eine Runde: zuerst fällige (unsichere und oft falsche vorn), dazu neue in der Reihenfolge der Datei,
 * zum Auffüllen solche, die bald wieder dran wären. Sind neue da, sind mindestens drei von zehn neu.
 */
export function waehleRunde(
  saetze: LueckenSatz[],
  staende: Record<string, LueckenStand>,
  heute: string,
  anzahl: number,
  zufall: () => number = Math.random,
): LueckenSatz[] {
  const st = (s: LueckenSatz) => staende[s.key]
  const quote = (s: LueckenSatz) => st(s).x / (st(s).x + st(s).r)
  const neu = saetze.filter((s) => !st(s))
  const geuebt = mische(saetze.filter(st), zufall)
  const faellig = geuebt.filter((s) => istFaellig(st(s), heute)).sort((a, b) => st(a).f - st(b).f || quote(b) - quote(a))
  const spaeter = geuebt
    .filter((s) => !istFaellig(st(s), heute))
    .sort((a, b) => PAUSE_TAGE[st(a).f - 1] - tageZwischen(st(a).am, heute) - (PAUSE_TAGE[st(b).f - 1] - tageZwischen(st(b).am, heute)))
  const platzFuerNeue = Math.min(neu.length, Math.ceil(anzahl * 0.3))
  const auswahl = faellig.slice(0, anzahl - platzFuerNeue)
  auswahl.push(...neu.slice(0, anzahl - auswahl.length))
  auswahl.push(...spaeter.slice(0, anzahl - auswahl.length))
  return mische(auswahl, zufall)
}
