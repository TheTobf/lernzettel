/** Zerlegt französische Sätze in Wörter mit Rollen, Kacheln und Angaben zu den Artikeln. */
import type { ArtikelInfo, Genus, Role, Token } from '../../src/types.ts'

const klein = (s: string) => s.toLowerCase().replace(/'/g, '’')

const ELISION = /^(j|l|d|n|m|t|s|c|qu|jusqu|lorsqu|puisqu|quoiqu)’/i
const GANZ = new Set(['aujourd’hui', 'quelqu’un', 'quelqu’une', 'd’accord', 'presqu’île'])
const ANHANG = /^(.+?)(-(?:t-)?(?:je|tu|il|elle|on|nous|vous|ils|elles|ce|moi|toi|le|la|les|lui|leur|y|en)(?:-(?:moi|toi|nous|vous|lui|leur|y|en))?)$/i
const NICHT_TRENNEN = new Set(['rendez-vous', 'peut-être', 'là-bas', 'vis-à-vis', 'ci-joint'])

export interface Lexikon {
  /** Ist das eine Verbform (irgendeines Verbs)? */
  verbform: (w: string) => 'inf' | 'finit' | 'partizip' | undefined
  /** Geschlecht eines Nomens (Einzahl oder Mehrzahl) */
  genus: (w: string) => Genus | undefined
  istPlural: (w: string) => boolean
  istAdjektiv: (w: string) => boolean
}

/** Text → Tokens; *…* markiert das Zielwort. `n` ist der Zwischenraum nach dem Token. */
export function zerlege(text: string, lex: Lexikon): Token[] {
  const out: Token[] = []
  let ziel = false
  const wort = (w: string) => {
    let rest = w
    while (rest) {
      if (GANZ.has(klein(rest))) { out.push({ s: rest, ...(ziel && { target: true }) }); return }
      const e = ELISION.exec(rest)
      if (e && e[0].length < rest.length) {
        out.push({ s: e[0], ...(ziel && { target: true }) })
        rest = rest.slice(e[0].length)
        continue
      }
      const a = ANHANG.exec(rest)
      if (a && !NICHT_TRENNEN.has(klein(rest)) && lex.verbform(klein(a[1]))) {
        out.push({ s: a[1], ...(ziel && { target: true }) }, { s: a[2], ...(ziel && { target: true }) })
        return
      }
      out.push({ s: rest, ...(ziel && { target: true }) })
      return
    }
  }
  const re = /(\*)|([\p{L}\p{N}€%]+(?:[’'\-.,:](?=[\p{L}\p{N}])[\p{L}\p{N}€%]+)*[’']?)|([ \u00a0\u202f]+)|([^\s])/gu
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m[1]) ziel = !ziel
    else if (m[2]) wort(m[2])
    else if (m[3]) { const l = out[out.length - 1]; if (l) l.n = (l.n ?? '') + m[3] }
    else out.push({ s: m[4] })
  }
  return out
}

export const tokenText = (ts: Token[]) => ts.map((t) => t.s + (t.n ?? '')).join('')

const SUBJ = new Set(['je', 'j’', 'tu', 'il', 'elle', 'on', 'nous', 'vous', 'ils', 'elles', 'ça', 'ce', 'c’', 'cela', 'qui', 'ceci'])
const KLITIKA = new Set(['me', 'm’', 'te', 't’', 'se', 's’', 'le', 'la', 'l’', 'les', 'lui', 'leur', 'nous', 'vous', 'y', 'en'])
const NEG = new Set(['ne', 'n’', 'pas', 'plus', 'jamais', 'rien', 'personne'])
const DET = new Set(['le', 'la', 'l’', 'les', 'un', 'une', 'des', 'du', 'au', 'aux', 'mon', 'ma', 'mes', 'ton', 'ta', 'tes', 'son', 'sa', 'ses',
  'notre', 'nos', 'votre', 'vos', 'leur', 'leurs', 'ce', 'cet', 'cette', 'ces', 'quel', 'quelle', 'quels', 'quelles', 'chaque', 'quelques', 'plusieurs',
  'aucun', 'aucune', 'tout', 'toute', 'tous', 'toutes', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'cent', 'mille'])
const PRAEP = new Set(['à', 'de', 'd’', 'en', 'dans', 'sur', 'sous', 'avec', 'sans', 'pour', 'par', 'chez', 'contre', 'entre', 'vers', 'depuis', 'pendant',
  'avant', 'après', 'devant', 'derrière', 'jusqu’', 'comme', 'selon', 'sauf', 'dès', 'malgré', 'au', 'aux', 'du', 'des'])
const BINDE = new Set(['et', 'ou', 'mais', 'que', 'qu’', 'si', 's’', 'parce', 'car', 'donc', 'quand', 'puis', 'puisque', 'lorsque', 'où', 'comment', 'pourquoi', 'combien'])
const ADVERB = new Set(['très', 'trop', 'encore', 'assez', 'plus', 'si', 'bien', 'toujours', 'déjà', 'vraiment', 'tellement', 'aussi', 'moins', 'pas', 'jamais', 'un', 'peu', 'presque', 'tout', 'complètement'])
const FORMEN_ETRE = new Set(['suis', 'es', 'est', 'sommes', 'êtes', 'sont', 'être', 'était', 'étais', 'étaient', 'sera', 'serai', 'serait', 'sois', 'soit', 'été'])
const ZEIT = new Set(['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche', 'matin', 'soir', 'nuit', 'midi', 'jours', 'week-end', 'fois', 'après-midi', 'hier', 'demain'])
const RUECKBEZUG: Record<string, string[]> = { je: ['me', 'm’'], tu: ['te', 't’'], il: ['se', 's’'], elle: ['se', 's’'], on: ['se', 's’'], ils: ['se', 's’'], elles: ['se', 's’'], nous: ['nous'], vous: ['vous'] }
const SATZZEICHEN = /^[^\p{L}\p{N}]+$/u

/** Rollen: wer (Subjekt), was geschieht (Verb), wen/was/wie (Objekt bzw. Ergänzung), Artikel und andere Begleiter. */
export function rollen(ts: Token[], lex: Lexikon): Role[] {
  const w = ts.map((t) => klein(t.s).replace(/^-(t-)?/, ''))
  const r: Role[] = w.map(() => 'sonst')
  const istWort = (i: number) => i >= 0 && i < w.length && !SATZZEICHEN.test(ts[i].s)
  const verb = w.map(() => false)

  for (let i = 0; i < w.length; i++) {
    if (!istWort(i)) continue
    const art = lex.verbform(w[i])
    if (!art) continue
    const v = w[i - 1], vv = w[i - 2]
    const anhang = ts[i].s.startsWith('-')
    if (anhang) continue
    if (/^\p{Lu}/u.test(ts[i].s) && istWort(i - 1)) continue // Eigennamen
    if (['maintenant', 'pendant', 'devant', 'contre', 'puis', 'avenir', 'suivant', 'et', 'pas', 'plus', 'y', 'en', 'si', 'est-ce', 'moi', 'toi', 'soi', 'sur', 'sous', 'entre', 'sans', 'dans', 'or', 'son', 'ton', 'mon'].includes(w[i])) continue
    if (v && istWort(i - 1)) {
      if (v === 'l’' || v === 'le' || v === 'la' || v === 'les' || v === 'leur') {
        // Pronomen (je l’aime, pour la voir) oder Artikel (la porte)?
        const pron = vv !== undefined && (SUBJ.has(vv) || vv === 'ne' || vv === 'n’' || (art === 'inf' && (verb[i - 2] || PRAEP.has(vv) || NEG.has(vv))))
        if (!pron) continue
      } else if (DET.has(v) && !(SUBJ.has(v) && v !== 'ce')) continue
      else if (lex.istAdjektiv(v) && DET.has(vv ?? '') && lex.genus(w[i])) continue
      else if (PRAEP.has(v) && art !== 'inf' && !(v === 'en' && w[i].endsWith('ant')) && !(v === 'en' && (SUBJ.has(vv ?? '') || NEG.has(vv ?? '')))) continue
      else if (art !== 'inf' && lex.genus(w[i]) && !SUBJ.has(v) && !KLITIKA.has(v) && !NEG.has(v) && !verb[i - 1] && art !== 'partizip') {
        // „Attention, porte …“ – im Zweifel Nomen, außer nach einem Nomen als Subjekt
        if (!lex.genus(v)) continue
      }
    }
    verb[i] = true
    r[i] = 'verb'
  }
  // Eigenschaft nach être (c’est fermé, la table est réservée) ist Ergänzung, nicht Verb
  for (let i = 0; i < w.length; i++) {
    if (!verb[i] || !lex.istAdjektiv(w[i]) || lex.verbform(w[i]) === 'inf') continue
    let k = i - 1
    while (k >= 0 && ADVERB.has(w[k])) k--
    if (k >= 0 && FORMEN_ETRE.has(w[k])) { verb[i] = false; r[i] = 'objekt' }
  }
  // Verneinung und Fürwörter direkt am Verb gehören zum Verb
  for (let i = 0; i < w.length; i++) {
    if (verb[i]) continue
    if ((w[i] === 'ne' || w[i] === 'n’') && istWort(i)) { r[i] = 'verb'; continue }
    if (['pas', 'jamais'].includes(w[i]) && w.some((x, k) => (x === 'ne' || x === 'n’') && k < i && i - k <= 6)) r[i] = 'verb'
  }
  // Subjekt: Fürwort direkt vor dem Verb (Klitika überspringen) oder Nomengruppe davor
  for (let i = 0; i < w.length; i++) {
    if (!verb[i] || lex.verbform(w[i]) === 'inf') continue
    let k = i - 1
    while (k >= 0 && (NEG.has(w[k]) && w[k] !== 'personne' && w[k] !== 'rien' || (KLITIKA.has(w[k]) && k > 0 && (SUBJ.has(w[k - 1]) || NEG.has(w[k - 1]) || lex.genus(w[k - 1]))))) k--
    for (let j = k + 1; j < i; j++) if (KLITIKA.has(w[j]) && !NEG.has(w[j])) r[j] = 'objekt'
    if (k < 0 || !istWort(k)) continue
    if (SUBJ.has(w[k])) { if (!(w[k] === 'qui' && k > 0)) r[k] = 'subjekt'; continue }
    if (verb[k] || BINDE.has(w[k]) || PRAEP.has(w[k])) continue
    // Nomengruppe rückwärts bis zum Begleiter
    if (lex.genus(w[k]) || lex.istAdjektiv(w[k]) || /^\p{Lu}/u.test(ts[k].s)) {
      let a = k
      while (a > 0 && istWort(a - 1) && !verb[a - 1] && !BINDE.has(w[a - 1]) && !PRAEP.has(w[a - 1]) && !SUBJ.has(w[a - 1]) && !DET.has(w[a])) a--
      for (let j = a; j <= k; j++) r[j] = 'subjekt'
    }
  }
  // Umgestellte Frage: Verb + „-vous“
  ts.forEach((t, i) => { if (/^-(t-)?(je|tu|il|elle|on|nous|vous|ils|elles|ce)$/i.test(t.s)) r[i] = 'subjekt' })
  // Objekt/Ergänzung: alles nach dem letzten Verbteil bis zu Verhältniswort, Bindewort oder Satzzeichen
  for (let i = 0; i < w.length; i++) {
    if (!verb[i]) continue
    let j = i + 1
    while (j < w.length && (verb[j] || (NEG.has(w[j]) && r[j] === 'verb'))) j++
    if (ts[j]?.s.startsWith('-')) j++
    while (j < w.length && !verb[j] && ADVERB.has(w[j]) && !lex.genus(w[j])) j++
    for (; istWort(j) && !verb[j] && !BINDE.has(w[j]) && !(PRAEP.has(w[j]) && !(w[j] === 'du' || w[j] === 'des')); j++) {
      if (r[j] !== 'sonst') break
      if (!lex.genus(w[j]) && !lex.istAdjektiv(w[j]) && !DET.has(w[j]) && !/^\p{Lu}/u.test(ts[j].s) && !['moi', 'toi', 'lui', 'elle', 'eux', 'nous', 'vous', 'rien', 'quoi', 'ça', 'cela', 'ceci', 'tout'].includes(w[j])) break
      r[j] = 'objekt'
    }
  }
  for (let i = 0; i < w.length; i++) {
    // rückbezügliches Fürwort gehört zum Verb: je me lève
    if (r[i] === 'objekt' && i > 0 && RUECKBEZUG[w[i - 1]]?.includes(w[i])) r[i] = 'verb'
    if (w[i] === 'y' && w[i + 1] === 'a') r[i] = 'verb' // il y a
    if ((w[i] === 'voilà' || w[i] === 'voici')) r[i] = 'sonst'
    // Zeitangaben sind keine Objekte (samt Begleiter davor)
    if (r[i] === 'objekt' && ZEIT.has(w[i])) {
      r[i] = 'sonst'
      for (let k = i - 1; k >= 0 && r[k] === 'objekt' && (DET.has(w[k]) || lex.istAdjektiv(w[k]) || ZEIT.has(w[k])); k--) r[k] = 'sonst'
    }
  }
  // Feste Wendungen bleiben ohne Farbe
  for (const f of [['s’', 'il', 'vous', 'plaît'], ['s’', 'il', 'te', 'plaît'], ['un', 'peu'], ['au', 'revoir']]) {
    for (let i = 0; i + f.length <= w.length; i++) if (f.every((x, k) => w[i + k] === x)) for (let k = 0; k < f.length; k++) r[i + k] = 'sonst'
  }
  // Artikel und andere Begleiter vor einem Nomen
  for (let i = 0; i < w.length; i++) {
    if ((!ARTIKEL.has(w[i]) && !BEGLEITER.has(w[i])) || verb[i] || (w[i] === 'un' && w[i + 1] === 'peu')) continue
    if (naechstesNomen(ts, i, lex) !== undefined) r[i] = 'artikel'
  }
  return r
}

const BESTIMMT = new Set(['le', 'la', 'l’', 'les'])
const ARTIKEL = new Set([...BESTIMMT, 'un', 'une', 'des', 'du', 'au', 'aux', 'mon', 'ma', 'mes', 'ton', 'ta', 'tes', 'son', 'sa', 'ses', 'ce', 'cet', 'cette', 'ces'])
const BEGLEITER = new Set(['notre', 'votre', 'nos', 'vos', 'leur', 'leurs', 'quel', 'quelle', 'quels', 'quelles'])
const DAZWISCHEN = new Set(['deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'vingt', 'cent', 'même', 'mêmes', 'autre', 'autres', 'plus', 'très'])

/** Index des Nomens, zu dem ein Begleiter gehört (Adjektive und Zahlen dazwischen erlaubt). */
export function naechstesNomen(ts: Token[], i: number, lex: Lexikon): number | undefined {
  for (let k = i + 1; k < Math.min(ts.length, i + 5); k++) {
    const x = klein(ts[k].s)
    if (SATZZEICHEN.test(ts[k].s)) return undefined
    const adjektiv = lex.istAdjektiv(x) || DAZWISCHEN.has(x)
    const folgt = ts[k + 1] && !SATZZEICHEN.test(ts[k + 1].s) ? klein(ts[k + 1].s) : ''
    if (adjektiv && folgt && (lex.genus(folgt) || lex.istAdjektiv(folgt)) && !BINDE.has(folgt) && !PRAEP.has(folgt)) continue
    return lex.genus(x) ? k : undefined
  }
  return undefined
}

/** Alle Artikel eines Satzes, bei denen Geschlecht und Zahl eindeutig feststehen (für die Lücken-Übung). */
export function artikelInfos(ts: Token[], r: Role[], lex: Lexikon): ArtikelInfo[] {
  const out: ArtikelInfo[] = []
  ts.forEach((t, i) => {
    if (r[i] !== 'artikel') return
    const k = naechstesNomen(ts, i, lex)
    if (k === undefined) return
    const nomen = klein(ts[k].s)
    const g = lex.genus(nomen)
    if (!g || g === 'mf') return
    const a = klein(t.s)
    // „de la“, „à l’“ … gehören zusammen
    const davor = i > 0 ? klein(ts[i - 1].s) : ''
    const zwei = (a === 'la' || a === 'l’') && (davor === 'de' || davor === 'à') && !SATZZEICHEN.test(ts[i - 1].s)
    const plural = ['les', 'des', 'aux', 'mes', 'tes', 'ses', 'ces'].includes(a) || lex.istPlural(nomen) || undefined
    out.push({ i: zwei ? i - 1 : i, l: zwei ? 2 : 1, g, ...(plural && { p: true }), nomen: ts[k].s, vor: klein(ts[i + 1].s) })
  })
  return out
}

const FEST_ZUSAMMEN = ['s’il vous plaît', 's’il te plaît', 'est-ce que', 'est-ce qu’', 'qu’est-ce que', 'qu’est-ce qu’', 'qu’est-ce qui', 'au revoir', 'parce que', 'parce qu’', 'tout de suite',
  'tout le monde', 'bien sûr', 'en bas', 'en haut', 'en face', 'à côté', 'tout droit', 'il y a', 'd’abord', 'd’accord', 'à bientôt', 'à demain', 'petit déjeuner', 'pain au chocolat', 'salle de bains', 'tour eiffel', 'tous les jours', 'tout à l’heure', 'tout à fait', 'je t’en prie', 'je vous en prie']

/** Kacheln für „Sätze bauen“: ein Wort je Kachel, Apostroph-Wörter und Satzzeichen hängen am Nachbarn. */
export function kacheln(ts: Token[], r: Role[], lex?: Lexikon, max = 6): string[] {
  type Teil = { von: number; bis: number }
  const teile: Teil[] = []
  const text = (t: Teil) => ts.slice(t.von, t.bis + 1).map((x, k, a) => x.s + (k < a.length - 1 ? x.n ?? '' : '')).join('')
  for (let i = 0; i < ts.length; i++) {
    const l = teile[teile.length - 1]
    const satzz = SATZZEICHEN.test(ts[i].s)
    const oeffnend = /^[«„(]/.test(ts[i].s)
    if (l && ((satzz && !oeffnend) || ts[i - 1].s.endsWith('’') || ts[i].s.startsWith('-') || /^[«„(]/.test(ts[i - 1].s))) l.bis = i
    else teile.push({ von: i, bis: i })
  }
  const verschmelze = (a: number) => { teile[a].bis = teile[a + 1].bis; teile.splice(a + 1, 1) }
  // feste Wendungen
  for (const f of FEST_ZUSAMMEN) {
    for (let a = 0; a < teile.length; a++) {
      for (let b = a + 1; b < Math.min(teile.length, a + 5); b++) {
        const s = klein(ts.slice(teile[a].von, teile[b].bis + 1).map((x) => x.s + (x.n ?? '')).join('')).replace(/[\s\u202f\u00a0]*[.,!?…]*$/, '').trim()
        if (s === f || (f.endsWith('qu’') && s.startsWith(f))) { while (b-- > a) verschmelze(a); break }
      }
    }
  }
  const gross = (n: number) => teile.length > n
  // Artikel mit Adjektiv und Nomen in eine Kachel („un vieux pont“)
  const mitNomen = () => {
    for (let a = 0; a < teile.length - 1 && gross(max); a++) {
      const t = teile[a]
      if (t.von !== t.bis || r[t.von] !== 'artikel' || !lex) continue
      const k = naechstesNomen(ts, t.von, lex)
      while (k !== undefined && a < teile.length - 1 && teile[a].bis < k) verschmelze(a)
    }
  }
  mitNomen()
  // Bei langen Sätzen: Artikel zum Nomen, dann Verhältniswort dazu, dann Verneinung zum Verb
  const zusammen = (passt: (a: Teil) => boolean) => {
    for (let a = 0; a < teile.length - 1 && gross(max); a++) if (passt(teile[a]) && !SATZZEICHEN.test(ts[teile[a].bis].s)) verschmelze(a)
  }
  zusammen((t) => t.von === t.bis && r[t.von] === 'artikel')
  zusammen((t) => t.von === t.bis && DET.has(klein(ts[t.von].s)) && r[t.von] !== 'subjekt' && r[t.von] !== 'verb')
  zusammen((t) => t.von === t.bis && PRAEP.has(klein(ts[t.von].s)))
  zusammen((t) => ['ne', 'n’'].includes(klein(ts[t.von].s)))
  zusammen((t) => t.von === t.bis && KLITIKA.has(klein(ts[t.von].s)))
  zusammen((t) => t.von === t.bis && ['très', 'trop', 'plus', 'si', 'aussi', 'que'].includes(klein(ts[t.von].s)))
  zusammen((t) => t.von === t.bis && SUBJ.has(klein(ts[t.von].s)))
  return teile.map(text)
}
