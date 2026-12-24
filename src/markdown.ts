import { Marked, Renderer, type Tokens, type TokenizerAndRendererExtension } from 'marked'
import markedKatex from 'marked-katex-extension'
import { bildHtml } from './bilder'
import { iconSvg, type IconName } from './icons'

export interface Abschnitt {
  id: string
  text: string
}

export interface Gerendert {
  html: string
  /** ##-Überschriften fürs Inhaltsverzeichnis */
  abschnitte: Abschnitt[]
  /** Anzahl der Checklisten-Punkte (- [ ] …) */
  haken: number
  /** Anzahl der Aufgaben ([!AUFGABE]) – jede bekommt Knöpfe „Gerechnet / Stimmt / Falsch“ */
  aufgaben: number
}

interface CalloutArt {
  titel: string
  icon: IconName
  klasse: string
  /** als aufklappbarer Kasten (z. B. Lösung) */
  zu?: boolean
}

const ARTEN: Record<string, CalloutArt> = {
  MERKE: { titel: 'Merke', icon: 'merke', klasse: 'merke' },
  DEFINITION: { titel: 'Definition', icon: 'definition', klasse: 'definition' },
  FORMEL: { titel: 'Formel', icon: 'formel', klasse: 'formel' },
  BEISPIEL: { titel: 'Beispiel', icon: 'beispiel', klasse: 'beispiel' },
  ACHTUNG: { titel: 'Achtung – typischer Fehler', icon: 'achtung', klasse: 'achtung' },
  TIPP: { titel: 'Klausurtipp', icon: 'tipp', klasse: 'tipp' },
  AUFGABE: { titel: 'Aufgabe', icon: 'aufgabe', klasse: 'aufgabe' },
  LOESUNG: { titel: 'Lösung anzeigen', icon: 'loesung', klasse: 'loesung', zu: true },
  ANSATZ: { titel: 'Tipp zum Ansatz', icon: 'ansatz', klasse: 'ansatz', zu: true },
  ZUSAMMENFASSUNG: { titel: 'Kurz & knapp', icon: 'zusammenfassung', klasse: 'zusammenfassung' },
  /** Testfrage (Multiple Choice) – erscheint nicht im Text, sondern im Test am Ende */
  FRAGE: { titel: 'Frage', icon: 'test', klasse: 'frage' },
}

const ALIAS: Record<string, string> = {
  LÖSUNG: 'LOESUNG',
  LOSUNG: 'LOESUNG',
  WICHTIG: 'MERKE',
  NOTE: 'MERKE',
  IMPORTANT: 'MERKE',
  INFO: 'MERKE',
  TIP: 'TIPP',
  WARNING: 'ACHTUNG',
  CAUTION: 'ACHTUNG',
  FEHLER: 'ACHTUNG',
  EXAMPLE: 'BEISPIEL',
  DEF: 'DEFINITION',
  REGEL: 'FORMEL',
  SATZ: 'FORMEL',
  UEBUNG: 'AUFGABE',
  ÜBUNG: 'AUFGABE',
  SELBSTTEST: 'AUFGABE',
  FAZIT: 'ZUSAMMENFASSUNG',
  QUIZ: 'FRAGE',
  HILFE: 'ANSATZ',
  HINWEIS: 'ANSATZ',
  MC: 'FRAGE',
  TESTFRAGE: 'FRAGE',
}

function calloutArt(name: string): string | undefined {
  const n = name.toUpperCase()
  const key = ALIAS[n] ?? n
  return ARTEN[key] ? key : undefined
}

interface CalloutToken extends Tokens.Generic {
  type: 'callout'
  art: string
  /** Text im Kasten ohne „>“ (für Testfragen und Fachbegriffe) */
  koerper: string
  /** Titel als Rohtext */
  titelRoh: string
  titelTokens: Tokens.Generic[]
  tokens: Tokens.Generic[]
}

/** GitHub-artige Kästen: „> [!MERKE] Titel“ + weitere „>“-Zeilen. */
const callout: TokenizerAndRendererExtension = {
  name: 'callout',
  level: 'block',
  start(src) {
    return /^ {0,3}>[ \t]?\[!/m.exec(src)?.index
  },
  tokenizer(src) {
    const m = /^ {0,3}>[ \t]?\[!([A-Za-zÄÖÜäöü]+)\][ \t]*([^\n]*)(?:\n|$)((?: {0,3}>[^\n]*(?:\n|$))*)/.exec(src)
    if (!m) return undefined
    const art = calloutArt(m[1])
    if (!art) return undefined
    const koerper = m[3].replace(/^ {0,3}>[ \t]?/gm, '')
    const token: CalloutToken = {
      type: 'callout',
      raw: m[0],
      art,
      koerper,
      titelRoh: m[2].trim(),
      titelTokens: this.lexer.inline(m[2].trim()),
      tokens: [],
    }
    this.lexer.blockTokens(koerper, token.tokens)
    return token
  },
  renderer(t) {
    const token = t as CalloutToken
    if (token.art === 'FRAGE') return ''
    const art = ARTEN[token.art]
    const eigenerTitel = this.parser.parseInline(token.titelTokens)
    const titel = eigenerTitel || art.titel
    const inhalt = this.parser.parse(token.tokens)
    const kopf = `<span class="callout-icon">${iconSvg(art.icon)}</span><span>${titel}</span>`
    if (art.zu) {
      return `<details class="callout callout-${art.klasse}"><summary>${kopf}</summary><div class="callout-inhalt">${inhalt}</div></details>\n`
    }
    // Aufgaben bekommen Knöpfe für den eigenen Stand; die Nummer setzt rendere() ein
    const status =
      token.art === 'AUFGABE'
        ? '<div class="aufgabe-status" data-aufgabe=""><button type="button" data-status="gerechnet">Gerechnet</button>' +
          `<button type="button" data-status="richtig">${iconSvg('haken')}Stimmt</button><button type="button" data-status="falsch">${iconSvg('kreuz')}Falsch</button></div>`
        : ''
    // Die Sprungmarke (kasten-0, kasten-1, …) setzt ebenfalls rendere() ein
    return `<div id="kasten-" class="callout callout-${art.klasse}"><div class="callout-titel">${kopf}</div><div class="callout-inhalt">${inhalt}</div>${status}</div>\n`
  },
  childTokens: ['titelTokens', 'tokens'],
}

interface BilderToken extends Tokens.Generic {
  type: 'bilder'
  bilder: { name: string; beschreibung: string; tokens: Tokens.Generic[] }[]
}

const BILD = /^ {0,3}!\[([^\]\n]*)\]\(bild:([a-z0-9-]+)(?:[ \t]+"([^"\n]*)")?\)[ \t]*(?:\n|$)/

/** Eigene Bilder (siehe bilder.ts): eine oder mehrere Zeilen „![Beschreibung](bild:name "Bildunterschrift")“ */
const bilder: TokenizerAndRendererExtension = {
  name: 'bilder',
  level: 'block',
  start(src) {
    return /^ {0,3}!\[[^\]\n]*\]\(bild:/m.exec(src)?.index
  },
  tokenizer(src) {
    let rest = src
    const liste: BilderToken['bilder'] = []
    for (let m = BILD.exec(rest); m; m = BILD.exec(rest)) {
      liste.push({ name: m[2], beschreibung: m[1], tokens: this.lexer.inline(m[3] ?? '') })
      rest = rest.slice(m[0].length)
    }
    if (!liste.length) return undefined
    return { type: 'bilder', raw: src.slice(0, src.length - rest.length), bilder: liste } satisfies BilderToken
  },
  renderer(t) {
    const figuren = (t as BilderToken).bilder.map((b) => {
      const svg = bildHtml(b.name, b.beschreibung)
      const text = this.parser.parseInline(b.tokens)
      return `<figure>${svg ?? `<p class="bild-fehlt">${nurText(b.beschreibung)}</p>`}${text ? `<figcaption>${text}</figcaption>` : ''}</figure>`
    })
    return `<div class="bilder">${figuren.join('')}</div>\n`
  },
}

function nurText(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

const HTML_ERLAUBT = new Set(
  'br b strong i em u s del ins small sub sup mark kbd code span p div ul ol li dl dt dd table thead tbody tr th td hr details summary blockquote h3 h4 h5 h6'.split(' '),
)

/** HTML im Markdown: nur einfache Textauszeichnung ohne Attribute, alles andere erscheint als Text. */
export function saeubereHtml(html: string): string {
  return html.replace(/<!--[\s\S]*?(-->|$)/g, '').replace(/<(\/?)([a-z][a-z0-9]*)\b[^>]*>|</gi, (ganz, zu: string, name: string | undefined) => {
    const tag = name?.toLowerCase()
    return tag && HTML_ERLAUBT.has(tag) ? `<${zu}${tag}>` : nurText(ganz)
  })
}

/** Regeln, die im ganzen Text und in einzelnen Zeilen gelten: kein fremdes HTML, keine Skript-Links, keine Bilder von außen */
const sicher = {
  renderer: {
    html(token: Tokens.HTML | Tokens.Tag): string {
      return saeubereHtml(token.text)
    },
    image(token: Tokens.Image): string {
      const text = nurText(token.text)
      return /^data:image\/(png|jpe?g|gif|webp);/i.test(token.href) ? `<img src="${token.href.replace(/"/g, '')}" alt="${text.replace(/"/g, '&quot;')}">` : text
    },
  },
}

export function slug(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/ä/g, 'ae')
      .replace(/ö/g, 'oe')
      .replace(/ü/g, 'ue')
      .replace(/ß/g, 'ss')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'abschnitt'
  )
}

/** Überschriften-Text ohne Markdown-Zeichen */
function klar(raw: string): string {
  return raw.replace(/[*_`$\\]/g, '').replace(/\s+/g, ' ').trim()
}

const basis = new Renderer()

const KATEX = { throwOnError: false, nonStandard: true, strict: 'ignore', output: 'htmlAndMathml' } as const

function istFrage(t: Tokens.Generic): boolean {
  return t.type === 'callout' && (t as CalloutToken).art === 'FRAGE'
}

/** Überschriften entfernen, unter denen nur Testfragen stehen (z. B. „## Test“) – die Fragen kommen in den Test. */
export function ohneLeereFragenAbschnitte(tokens: Tokens.Generic[]): Tokens.Generic[] {
  const weg = new Set<number>()
  tokens.forEach((t, i) => {
    if (t.type !== 'heading') return
    let fragen = 0
    for (let j = i + 1; j < tokens.length; j++) {
      const u = tokens[j]
      if (u.type === 'heading' && (u as Tokens.Heading).depth <= (t as Tokens.Heading).depth) break
      if (istFrage(u)) fragen++
      else if (u.type !== 'space' && u.type !== 'hr') return
    }
    if (fragen) weg.add(i)
  })
  return tokens.filter((_, i) => !weg.has(i))
}

const lexerOnly = new Marked({ gfm: true }, markedKatex(KATEX), { extensions: [callout, bilder] })

/** Alle Kästen einer Art (z. B. „DEFINITION“) mit Titel (Rohtext) und Inhalt ohne „>“ */
export function calloutBloecke(md: string, art: string): { titel: string; koerper: string }[] {
  const bloecke: { titel: string; koerper: string }[] = []
  lexerOnly.walkTokens(lexerOnly.lexer(md), (t) => {
    if (t.type === 'callout' && (t as CalloutToken).art === art) {
      const c = t as CalloutToken
      bloecke.push({ titel: c.titelRoh, koerper: c.koerper })
    }
  })
  return bloecke
}

/** Alle offenen Kästen mit ihrer Nummer – gleiche Zählung wie die Sprungmarken kasten-<nr> in rendere() */
export function kaesten(md: string): { art: string; nr: number; titel: string; koerper: string }[] {
  const liste: { art: string; nr: number; titel: string; koerper: string }[] = []
  lexerOnly.walkTokens(lexerOnly.lexer(md), (t) => {
    if (t.type !== 'callout') return
    const c = t as CalloutToken
    if (c.art !== 'FRAGE' && !ARTEN[c.art].zu) liste.push({ art: c.art, nr: liste.length, titel: c.titelRoh, koerper: c.koerper })
  })
  return liste
}

/** Anzahl der Aufgaben ([!AUFGABE]) – gleiche Zählung wie in rendere() */
export function anzahlAufgaben(md: string): number {
  return calloutBloecke(md, 'AUFGABE').length
}

/** Rohtexte aller „> [!FRAGE]“-Kästen (für den Test) */
export function frageBloecke(md: string): string[] {
  return calloutBloecke(md, 'FRAGE').map((b) => b.koerper)
}

const inlineMarked = new Marked({ gfm: true }, markedKatex(KATEX), sicher, {
  renderer: {
    link(token) {
      return this.parser.parseInline(token.tokens)
    },
  },
})

/** Eine Zeile Markdown (z. B. Antwort im Test) → HTML ohne <p> */
export function rendereInline(md: string): string {
  return inlineMarked.parseInline(md, { async: false })
}

/** Markdown (mit Formeln, Kästen und Checklisten) → HTML */
export function rendere(md: string): Gerendert {
  const abschnitte: Abschnitt[] = []
  const ids = new Map<string, number>()
  let haken = 0

  const marked = new Marked(
    { gfm: true, breaks: false },
    markedKatex(KATEX),
    sicher,
    { extensions: [callout, bilder], hooks: { processAllTokens: (tokens) => ohneLeereFragenAbschnitte(tokens as Tokens.Generic[]) as typeof tokens } },
    {
      renderer: {
        heading(token) {
          const text = klar(token.tokens.map((t) => t.raw).join(''))
          let id = `h-${slug(text)}`
          const n = ids.get(id) ?? 0
          ids.set(id, n + 1)
          if (n) id += `-${n + 1}`
          if (token.depth === 2) abschnitte.push({ id, text })
          return `<h${token.depth} id="${id}">${this.parser.parseInline(token.tokens)}</h${token.depth}>\n`
        },
        checkbox() {
          return `<input type="checkbox" class="haken" data-haken="${haken++}" aria-label="abhaken"> `
        },
        listitem(item) {
          if (!item.task) return false
          return `<li class="haken-punkt">${this.parser.parse(item.tokens)}</li>\n`
        },
        list(token) {
          if (!token.items.some((i) => i.task)) return false
          let body = ''
          for (const item of token.items) body += this.listitem(item)
          return `<ul class="haken-liste">\n${body}</ul>\n`
        },
        table(token) {
          return `<div class="tabelle">${basis.table.call(this, token)}</div>\n`
        },
        link(token) {
          if (!/^(https?:|mailto:|#)/i.test(token.href)) return this.parser.parseInline(token.tokens)
          const html = basis.link.call(this, token)
          return /^https?:/i.test(token.href) ? html.replace('<a ', '<a target="_blank" rel="noopener noreferrer" ') : html
        },
      },
    },
  )

  const html = marked.parse(md, { async: false })
  let aufgaben = 0
  let kaesten = 0
  const mitNummern = html
    .replace(/data-aufgabe=""/g, () => `data-aufgabe="${aufgaben++}"`)
    .replace(/<div id="kasten-"/g, () => `<div id="kasten-${kaesten++}"`)
  return { html: mitNummern, abschnitte, haken, aufgaben }
}
