/**
 * Erzeugt scripts/manual/ipa.json (Aussprache der Grundformen in IPA) für die Wörter aus den Wortdateien.
 *
 *   node scripts/ipa.mjs <Ordner mit node_modules/ipa-dict und node_modules/espeak-ng>
 *
 * Quelle 1: ipa-dict (fr_FR, MIT) · Quelle 2: eSpeak NG (fr-fr) nur zum Vergleich und für fehlende Einträge.
 * Handkorrekturen stehen in scripts/manual/ipa-hand.json und haben immer Vorrang.
 * Abweichungen zwischen beiden Quellen landen in scripts/work/ipa-abweichungen.txt zum Gegenlesen.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const HIER = import.meta.dirname
const WERKZEUG = resolve(process.argv[2] ?? '.')
const req = createRequire(import.meta.url)
const dict = (() => { const d = req(join(WERKZEUG, 'node_modules/ipa-dict/lib/fr_FR.js')); return d.default ?? d })()
const ESpeakNg = (await import(pathToFileURL(join(WERKZEUG, 'node_modules/espeak-ng/dist/espeak-ng.js')).href)).default

const MANUELL = join(HIER, 'manual')
const lies = (f, sonst) => (existsSync(join(MANUELL, f)) ? JSON.parse(readFileSync(join(MANUELL, f), 'utf8')) : sonst)
const hand = lies('ipa-hand.json', {})

const woerter = []
for (const f of readdirSync(MANUELL).filter((x) => x.endsWith('.txt')).sort()) {
  for (const z of readFileSync(join(MANUELL, f), 'utf8').split('\n')) {
    const m = /^([^>=+#|]+?)\s*\|\s*(N(?:mf|m|f)p?|V|A|Adv|Pron|Präp|Konj|Begl|Zahl|Int|Ausd)\s*\|/.exec(z)
    if (m) woerter.push(m[1].trim())
  }
}

const sauber = (s) => s.replace(/^\/|\/$/g, '').replace(/[ʼ']/g, '').trim()
const ausDict = (w) => {
  const v = (dict.get ? dict.get(w) : undefined) ?? (dict.get ? dict.get(w.toLowerCase()) : undefined)
  return v?.length ? sauber(v[0].split(',')[0].trim()) : undefined
}
// eSpeak lädt für jeden Aufruf neu (langsam) – Ergebnisse merken
const CACHE = join(HIER, 'work/espeak-cache.json')
const cache = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {}
async function espeak(text) {
  cache[text] ??= await espeakRoh(text)
  return cache[text]
}
async function espeakRoh(text) {
  const m = await ESpeakNg({ arguments: ['--phonout', 'o', '-q', '-b1', '--ipa', '-v', 'fr-fr', text], print: () => {}, printErr: () => {} })
  return m.FS.readFile('o', { encoding: 'utf8' }).trim().replace(/\n\s*/g, ' ').replace(/[ˈˌ-]/g, '').replace(/ɡ/g, 'g')
}
// für den Vergleich: Unterschiede, die für unsere Lautschrift keine Rolle spielen
const grob = (s) => s.normalize('NFD').replace(/ɥ/g, 'y').replace(/[ˈˌː\s‿.-]/g, '').replace(/œ̃/g, 'ɛ̃').replace(/ɑ(?!̃)/g, 'a').replace(/ɔ(?!̃)/g, 'o').replace(/œ(?!̃)/g, 'ø').replace(/ə/g, 'ø').replace(/ɡ/g, 'g').replace(/nj/g, 'ɲ').replace(/ɛ(?!̃)/g, 'e').replace(/ij?(?=[aeɛoɔuøœ])/g, 'j')

const out = {}
const abweichung = []
for (const w of woerter) {
  const e = await espeak(w)
  if (hand[w]) { out[w] = hand[w]; continue }
  let d = ausDict(w)
  if (!d && /[\s’']/.test(w)) {
    // Wortgruppe: Teile einzeln nachschlagen
    const teile = w.split(/\s+/).map((t) => ausDict(t))
    if (teile.every(Boolean)) d = teile.join(' ')
  }
  out[w] = d ?? e
  if (!d) abweichung.push(`${w}\t–\t${e}\tnur eSpeak`)
  else if (grob(d) !== grob(e)) abweichung.push(`${w}\t${d}\t${e}`)
}
writeFileSync(join(MANUELL, 'ipa.json'), JSON.stringify(out, null, 0).replace(/","/g, '",\n"') + '\n')
mkdirSync(join(HIER, 'work'), { recursive: true })
// Verbformen (ohne Fürwort) für Konjugations-Trainer und Verbtabellen. Nur wenn beide Quellen übereinstimmen
// (oder eine Handkorrektur vorliegt), gibt es eine Lautschrift – sonst bleibt das Feld leer.
const vf = lies('verbformen.json', {})
const vOut = {}
const vAb = []
let zaehler = 0
for (const [inf, f] of Object.entries(vf)) {
  for (const t of ['p', 'i', 'f', 'c']) for (const [k, w] of f[t].entries()) {
    const schluessel = t === 'f' && k === 0 ? `${w}#f0` : w
    if (!w || vOut[schluessel] !== undefined) continue
    let d = hand[w]
    if (!d) {
      const x = ausDict(w), e = await espeak(w)
      if (++zaehler % 500 === 0) writeFileSync(CACHE, JSON.stringify(cache))
      d = x && grob(x) === grob(e) ? x : ''
      if (!d) vAb.push(`${inf}\t${w}\t${x ?? '–'}\t${e}`)
    }
    // Futur, 1. Person: -rai klingt nach Norm geschlossen (é), im Unterschied zum Conditionnel -rais (ä)
    vOut[schluessel] = t === 'f' && k === 0 ? d.replace(/ɛ$/, 'e') : d
  }
}
writeFileSync(join(MANUELL, 'verb-ipa.json'), JSON.stringify(vOut, null, 0).replace(/","/g, '",\n"') + '\n')
mkdirSync(join(HIER, 'work'), { recursive: true })
writeFileSync(join(HIER, 'work/ipa-verbformen.txt'), vAb.join('\n') + '\n')
console.log(`${Object.keys(vOut).length} Verbformen, ${vAb.length} ohne Lautschrift (Quellen uneinig)`)
writeFileSync(CACHE, JSON.stringify(cache))
writeFileSync(join(HIER, 'work/ipa-abweichungen.txt'), abweichung.join('\n') + '\n')
console.log(`${woerter.length} Wörter, ${abweichung.length} Abweichungen → scripts/work/ipa-abweichungen.txt`)
