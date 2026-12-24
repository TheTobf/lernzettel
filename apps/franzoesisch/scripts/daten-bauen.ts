/**
 * Baut aus den handgepflegten Dateien in scripts/manual/ die Lerndaten der App (public/data/*.json).
 *
 *   npm run daten
 *
 * Eingaben: 1-reise.txt (Reise-Block in Lernreihenfolge), alle weiteren *.txt (werden nach Häufigkeit sortiert),
 *           verbformen.json (scripts/verbformen.py), ipa.json (scripts/ipa.mjs), haeufigkeit.json (scripts/haeufigkeit.py)
 * Ausgaben: public/data/woerter.json, saetze.json, verben.json und scripts/work/durchsicht.txt (zum Gegenlesen)
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Genus, Role, Sentence, Token, Verb, Word } from '../src/types.ts'
import { mehrzahl, mitApostroph, vorVokal } from './lib/formen.ts'
import { ipaZuLaut } from './lib/lautschrift.ts'
import { leseQuelle, type Eintrag } from './lib/quelle.ts'
import { artikelInfos, kacheln, rollen, tokenText, zerlege, type Lexikon } from './lib/token.ts'
import { setzeDeutsch, setzeFranzoesisch } from './lib/typografie.ts'

const HIER = import.meta.dirname
const MANUELL = join(HIER, 'manual')
const ZIEL = join(HIER, '../public/data')
const lies = <T>(pfad: string, sonst?: T): T => {
  if (!existsSync(pfad) && sonst !== undefined) return sonst
  return JSON.parse(readFileSync(pfad, 'utf8')) as T
}

const LEKTION = 6
type VerbQuelle = { p: string[]; i: string[]; f: string[]; c: string[]; pp: string; imp?: string[]; hilfsverb: 'avoir' | 'être' }

const warnungen: string[] = []
const warne = (e: Pick<Eintrag, 'datei' | 'zeile' | 'surface'>, m: string) => warnungen.push(`${e.datei}:${e.zeile} ${e.surface}: ${m}`)

// ---------- Eingaben ----------

const dateien = readdirSync(MANUELL).filter((f) => f.endsWith('.txt')).sort()
const eintraege = dateien.flatMap((f) => leseQuelle(readFileSync(join(MANUELL, f), 'utf8'), f))
const verbformen = lies<Record<string, VerbQuelle>>(join(MANUELL, 'verbformen.json'))
const ipa = lies<Record<string, string>>(join(MANUELL, 'ipa.json'), {})
const verbIpa = lies<Record<string, string>>(join(MANUELL, 'verb-ipa.json'), {})
const satzLaut = lies<Record<string, string>>(join(MANUELL, 'satz-laut.json'), {})
const anteil = lies<Record<string, number>>(join(MANUELL, 'haeufigkeit.json'), {})
const lefffVerben = lies<Record<string, Record<string, string[]>>>(join(HIER, '../node_modules/french-verbs-lefff/dist/conjugations.json'))
const lefffGenus = lies<Record<string, string>>(join(HIER, '../node_modules/french-words-gender-lefff/dist/words.json'))

const doppelt = new Map<string, Eintrag>()
for (const e of eintraege) {
  const d = doppelt.get(e.id)
  if (d) throw new Error(`doppelt: ${e.surface} (${d.datei}:${d.zeile} und ${e.datei}:${e.zeile})`)
  doppelt.set(e.id, e)
}

// ---------- Lexikon ----------

const verb = new Map<string, 'inf' | 'finit' | 'partizip'>()
for (const [inf, f] of Object.entries(lefffVerben)) {
  for (const k of ['P', 'S', 'Y', 'I', 'J', 'F', 'C', 'T']) for (const w of f[k] ?? []) if (w && w !== 'NA') verb.set(w, 'finit')
  for (const w of f.G ?? []) if (w && w !== 'NA') verb.set(w, 'finit')
  verb.set(inf, 'inf')
}
for (const f of Object.values(lefffVerben)) for (const w of f.K ?? []) if (w && w !== 'NA' && verb.get(w) !== 'inf') { if (!verb.has(w)) verb.set(w, 'partizip') }
for (const [inf, f] of Object.entries(verbformen)) {
  for (const t of ['p', 'i', 'f', 'c'] as const) for (const w of f[t]) if (w) verb.set(w, 'finit')
  if (verb.get(f.pp) !== 'finit') verb.set(f.pp, 'partizip')
  verb.set(inf, 'inf')
}

const genus = new Map<string, Genus>()
const plural = new Set<string>()
for (const [w, g] of Object.entries(lefffGenus)) genus.set(w.replace(/'/g, '’'), g === 'M' ? 'm' : 'f')
const adjektiv = new Set<string>(['grand', 'petit', 'bon', 'premier', 'première', 'deuxième', 'troisième', 'dernier', 'prochain'])
const adjFormen = (e: Eintrag) => {
  const m = e.surface
  if (e.zusatz.inv) return { f: m, mp: m, fp: m }
  const f = e.zusatz.f ?? (m.endsWith('e') ? m : undefined)
  if (!f) { warne(e, 'weibliche Form fehlt (f=…)'); return { f: m, mp: m, fp: m } }
  return { f, mp: e.zusatz.mp ?? mehrzahl(m), fp: e.zusatz.fp ?? mehrzahl(f) }
}
for (const e of eintraege) {
  const w = e.surface.replace(/'/g, '’').toLowerCase()
  if (e.pos === 'Nomen') {
    genus.set(w, e.genus!)
    const p = (e.zusatz.p ?? (e.nurPlural ? w : mehrzahl(w))).toLowerCase()
    genus.set(p, e.genus!)
    if (p !== w || e.nurPlural) plural.add(p)
  }
  if (e.pos === 'Adjektiv') {
    const f = adjFormen(e)
    for (const x of [w, f.f, f.mp, f.fp, vorVokal(w)]) if (x) adjektiv.add(x)
  }
}
for (const [w, g] of [...genus]) { const p = mehrzahl(w); if (!genus.has(p)) { genus.set(p, g); plural.add(p) } }

// Kleine Wörter, die in der Genus-Liste als Nomen stehen, im Satz aber (fast) nie Nomen sind
const KEIN_NOMEN = new Set(['le', 'la', 'les', 'un', 'une', 'et', 'est', 'a', 'à', 'y', 'en', 'on', 'pas', 'plus', 'si', 'ne', 'bien', 'mal', 'tout', 'trop', 'très', 'moins', 'ou', 'où',
  'par', 'pour', 'sur', 'sous', 'dans', 'avec', 'sans', 'ce', 'ces', 'se', 'son', 'ton', 'mon', 'il', 'elle', 'tu', 'je', 'moi', 'toi', 'soi', 'car', 'mais', 'donc', 'or', 'ni', 'que', 'qui',
  'quoi', 'dont', 'ici', 'là', 'hier', 'demain', 'maintenant', 'toujours', 'jamais', 'souvent', 'encore', 'déjà', 'aussi', 'ainsi', 'comme', 'comment', 'quand', 'peu', 'beaucoup', 'vite',
  'faire', 'être', 'avoir', 'aller', 'dire', 'pouvoir', 'savoir', 'rire', 'manger', 'boire', 'as', 'ai', 'va', 'sont', 'vers', 'contre', 'entre', 'depuis', 'pendant', 'avant', 'après', 'devant',
  'derrière', 'chez', 'même', 'autre', 'quel', 'chaque', 'rien', 'ça', 'cela', 'oui', 'non', 'merci', 'pardon', 'seul', 'ensemble', 'alors', 'puis', 'enfin', 'presque', 'assez', 'loin', 'près', 'aucun', 'aucune', 'dès', 'selon', 'tant', 'autant', 'm', 't', 's', 'l', 'd', 'c', 'j', 'n', 'qu',
  'du', 'des', 'au', 'aux', 'ils', 'elles', 'nous', 'vous', 'me', 'te', 'lui', 'leur', 'leurs', 'eux', 'mes', 'tes', 'ses', 'nos', 'vos', 'notre', 'votre', 'cet', 'cette'])

for (const e of eintraege) if (e.pos === 'Adverb') KEIN_NOMEN.add(e.surface.toLowerCase())

const lex: Lexikon = {
  verbform: (w) => verb.get(w),
  genus: (w) => (KEIN_NOMEN.has(w) ? undefined : genus.get(w)),
  istPlural: (w) => plural.has(w),
  istAdjektiv: (w) => adjektiv.has(w),
}

// ---------- Verben ----------

const kern = (s: string) => s.replace(/^(se |s['’])/, '')
const reflexiv = (s: string) => /^(se |s['’])/.test(s)

// ---------- Sätze ----------

const ROLLE: Record<string, Role> = { S: 'subjekt', V: 'verb', O: 'objekt', A: 'artikel', '-': 'sonst' }
const klein = (s: string) => s.toLowerCase().replace(/'/g, '’')

function rollenVonHand(e: Eintrag, ts: Token[], r: Role[]) {
  if (!e.rollen) return
  for (const teil of e.rollen.split(/\s+/)) {
    const m = /^(.+?)(?:#(\d+))?=([SVOA-])$/.exec(teil)
    if (!m) throw new Error(`${e.datei}:${e.zeile} ${e.surface}: Rollenangabe „${teil}“`)
    const treffer = ts.map((t, i) => ({ t, i })).filter(({ t }) => klein(t.s) === klein(m[1]))
    const ziel = treffer[m[2] ? +m[2] - 1 : 0]
    if (!ziel) throw new Error(`${e.datei}:${e.zeile} ${e.surface}: „${m[1]}“ steht nicht im Satz`)
    r[ziel.i] = ROLLE[m[3]]
  }
}

const PERSON: Record<string, number> = { je: 0, 'j’': 0, tu: 1, il: 2, elle: 2, on: 2, 'ça': 2, ce: 2, 'c’': 2, cela: 2, ceci: 2, qui: 2, nous: 3, vous: 4, ils: 5, elles: 5 }

/** Welche Form des Zielworts steht im Satz? */
function formVon(e: Eintrag, ts: Token[], r: Role[]): string | undefined {
  const idx = ts.map((t, i) => (t.target ? i : -1)).filter((i) => i >= 0)
  if (e.pos === 'Nomen') {
    const w = klein(ts[idx[idx.length - 1]]?.s ?? '')
    return !e.nurPlural && plural.has(w) && w !== klein(e.surface) ? 'p' : undefined
  }
  if (e.pos === 'Adjektiv') {
    const f = adjFormen(e)
    const w = klein(ts[idx[0]].s)
    if (w === klein(e.surface)) return undefined
    return (['f', 'mp', 'fp'] as const).find((k) => klein(f[k]) === w)
  }
  if (e.pos !== 'Verb') return undefined
  const f = verbformen[kern(e.surface)]
  if (!f) { warne(e, 'keine Verbformen'); return undefined }
  // das eigentliche Verb-Token (nicht me/te/se)
  const i = idx.find((k) => verb.has(klein(ts[k].s)) && !['me', 'm’', 'te', 't’', 'se', 's’'].includes(klein(ts[k].s))) ?? idx[0]
  const w = klein(ts[i].s)
  if (w === kern(klein(e.surface))) return 'inf'
  // Person aus dem Subjekt davor (oder dem angehängten Fürwort)
  let person: number | undefined
  const anhang = ts[i + 1]?.s.match(/^-(?:t-)?(je|tu|il|elle|on|nous|vous|ils|elles|ce)$/i)
  const moeglich = (t: 'p' | 'i' | 'f' | 'c') => f[t].map((x, k) => (x === w ? k : -1)).filter((k) => k >= 0)
  if (anhang) person = PERSON[anhang[1].toLowerCase()]
  else {
    for (let k = i - 1; k >= 0; k--) {
      if (r[k] === 'subjekt') { person = PERSON[klein(ts[k].s)] ?? (plural.has(klein(ts[k].s)) ? 5 : 2); break }
      if (/^[,;.!?…:]$/.test(ts[k].s)) break
    }
  }
  for (const t of ['p', 'i', 'f', 'c'] as const) {
    const m = moeglich(t)
    if (person !== undefined && m.includes(person)) return `${t}${person}`
  }
  if (person === undefined && f.imp?.includes(w)) return `imp${f.imp.indexOf(w)}`
  const pp = f.pp
  if (w === pp || [pp + 'e', pp + 's', pp + 'es'].includes(w)) return w === pp ? 'pp' : w === pp + 'e' ? 'ppf' : w === pp + 's' ? 'ppp' : 'ppfp'
  for (const t of ['p', 'i', 'f', 'c'] as const) { const m = moeglich(t); if (m.length) return `${t}${m[0]}` }
  if (f.imp?.includes(w)) return `imp${f.imp.indexOf(w)}`
  warne(e, `Verbform „${w}“ nicht erkannt`)
  return undefined
}

function baueSatz(e: Eintrag): Sentence {
  const text = setzeFranzoesisch(e.fr)
  const ts = zerlege(text, lex)
  if (!ts.some((t) => t.target)) warne(e, 'Zielwort nicht markiert')
  const r = rollen(ts, lex)
  rollenVonHand(e, ts, r)
  const tokens = ts.map((t, i) => ({ ...t, ...(r[i] !== 'sonst' && { role: r[i] }) }))
  const fr = tokenText(tokens)
  if (fr !== text.replace(/\*/g, '')) warne(e, `Zerlegung ergibt nicht den Satz: ${fr}`)
  const chunks = e.kacheln ? setzeFranzoesisch(e.kacheln).split(/\s*\/\s*/) : kacheln(tokens, r, lex)
  if (chunks.join(' ').replace(/\s/g, ' ') !== fr.replace(/\s/g, ' ')) warne(e, `Kacheln ergeben nicht den Satz: ${chunks.join(' / ')}`)
  const art = artikelInfos(tokens, r, lex)
  const form = formVon(e, tokens, r)
  return {
    id: `s-${e.id}`, wordId: `w-${e.id}`, fr, de: setzeDeutsch(e.de),
    ...(satzLaut[e.id] && { laut: satzLaut[e.id] }),
    grammar: setzeDeutsch(e.notiz).replace(/'/g, '’'),
    tokens, chunks, ...(art.length && { artikel: art }), ...(form && { form }),
  }
}

// ---------- Wörter ----------

const reise = eintraege.filter((e) => e.datei.startsWith('1-'))
/** Wörter, die in Film-Untertiteln viel häufiger sind als im Alltag (Krimi, Krieg): kommen später dran. */
const SPAETER = lies<Record<string, number>>(join(MANUELL, 'spaeter.json'), {})
const rest = eintraege.filter((e) => !e.datei.startsWith('1-'))
  .map((e, i) => ({ e, i, a: (anteil[e.id] ?? 0) * (SPAETER[e.surface] ?? 1) }))
  .sort((x, y) => y.a - x.a || x.i - y.i).map((x) => x.e)

const sortiert = [...reise, ...rest]
const saetze = new Map(sortiert.map((e) => [e.id, baueSatz(e)]))

const words: Word[] = sortiert.map((e, i) => {
  const surface = e.surface.replace(/'/g, '’')
  let artikel: string | undefined
  if (e.pos === 'Nomen' && !e.zusatz.ohne) artikel = e.nurPlural ? 'les' : mitApostroph(surface) ? 'l’' : e.genus === 'f' ? 'la' : 'le'
  const lautIpa = e.zusatz.ipa ?? ipa[e.surface]
  let laut = e.zusatz.laut ?? (lautIpa ? ipaZuLaut(lautIpa) : undefined)
  if (laut && artikel === 'l’') laut = `l${laut}`
  const formen: Word['formen'] = {}
  if (e.pos === 'Adjektiv') Object.assign(formen, adjFormen(e))
  if (e.pos === 'Nomen' && !e.nurPlural) formen.p = (e.zusatz.p ?? mehrzahl(surface)).replace(/'/g, '’')
  return {
    id: `w-${e.id}`, rank: i + 1, lesson: Math.floor(i / LEKTION) + 1,
    ...(e.thema && { thema: e.thema }), ...(e.datei.startsWith('1-') && { reise: true }),
    anteil: Math.round((anteil[e.id] ?? 0) * 1e5) / 1e5,
    surface, ...(artikel && { artikel }), ...(e.genus && { genus: e.genus }), ...(laut && { laut }),
    pos: e.pos, meaningsDe: e.bedeutungen.map(setzeDeutsch),
    ...(Object.keys(formen).length && { formen }), sentenceIds: [`s-${e.id}`], ...(e.emoji && { emoji: e.emoji }),
  }
})

const verben: Verb[] = sortiert.filter((e) => e.pos === 'Verb').flatMap((e) => {
  const f = verbformen[kern(e.surface)]
  if (!f) return []
  return [{
    id: `w-${e.id}`, inf: e.surface.replace(/'/g, '’'), de: setzeDeutsch(e.bedeutungen[0]),
    hilfsverb: reflexiv(e.surface) ? 'être' as const : f.hilfsverb, partizip: f.pp, ...(reflexiv(e.surface) && { reflexiv: true }),
    p: f.p, i: f.i, f: f.f, c: f.c, ...(f.imp && { imp: f.imp }),
    laut: Object.fromEntries((['p', 'i', 'f', 'c'] as const).map((t) => [t, f[t].map((w, k) => { const x = verbIpa[t === 'f' && k === 0 ? `${w}#f0` : w]; return w && x ? ipaZuLaut(x) : '' })])),
  }]
})

// ---------- Ausgabe ----------

mkdirSync(ZIEL, { recursive: true })
mkdirSync(join(HIER, 'work'), { recursive: true })
const zeilenweise = (xs: unknown[]) => '[\n' + xs.map((x) => JSON.stringify(x)).join(',\n') + '\n]\n'
writeFileSync(join(ZIEL, 'woerter.json'), zeilenweise(words))
writeFileSync(join(ZIEL, 'saetze.json'), zeilenweise(sortiert.map((e) => saetze.get(e.id)!)))
writeFileSync(join(ZIEL, 'verben.json'), zeilenweise(verben))

const KURZ: Record<Role, string> = { subjekt: 'S', verb: 'V', objekt: 'O', artikel: 'A', sonst: '' }
writeFileSync(join(HIER, 'work/durchsicht.txt'), words.map((w, i) => {
  const e = sortiert[i], s = saetze.get(e.id)!
  const g = w.genus ? ` ${w.genus}` : ''
  const f = w.formen ? ` {${Object.entries(w.formen).map(([k, v]) => `${k}:${v}`).join(' ')}}` : ''
  return `${w.rank} ${w.artikel ?? ''} ${w.surface} (${w.pos}${g})${f} [${w.laut ?? '–'}] ${w.emoji ?? ''} = ${w.meaningsDe.join('; ')}\n`
    + `   ${s.tokens.map((t) => `${t.target ? '*' : ''}${t.s}${t.role ? `/${KURZ[t.role]}` : ''}`).join(' ')}\n`
    + `   → ${s.de}   {${s.form ?? ''}} {${(s.artikel ?? []).map((a) => `${a.nomen}:${a.g}${a.p ? 'p' : ''}`).join(',')}}\n`
    + `   ${s.chunks.join(' / ')}${s.grammar ? `\n   + ${s.grammar}` : ''}`
}).join('\n'))

console.log(`${words.length} Wörter (${reise.length} im Reise-Block), ${verben.length} Verben, ${words.at(-1)?.lesson} Lektionen`)
console.log(`ohne Lautschrift: ${words.filter((w) => !w.laut).length} · ohne Häufigkeit: ${words.filter((w) => !w.anteil).length}`)
if (warnungen.length) console.log(`${warnungen.length} Warnungen:\n${warnungen.slice(0, 60).join('\n')}`)
