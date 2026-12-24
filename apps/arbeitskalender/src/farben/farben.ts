// Farben der App: sechs Farbwelten (hell und dunkel) und vierzehn Textmarker-Farben.
// Angelegt in OKLCH, damit Helligkeiten über alle Farben gleich wirken; ausgegeben als Hex für alte Geräte.
// tests/farben.test.ts prüft die Lesbarkeit (Kontrast mindestens 4,5:1) in jeder Kombination.

import { STIFTFARBEN, type Farbwelt, type StiftFarbe } from '../kern/modell.ts'

type Lch = [l: number, c: number, h: number]

function linear([l, c, h]: Lch): [number, number, number] {
  const a = c * Math.cos((h * Math.PI) / 180)
  const b = c * Math.sin((h * Math.PI) / 180)
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ]
}

/** OKLCH → Hex; zu kräftige Farben werden so weit entsättigt, bis der Bildschirm sie zeigen kann. */
export function hex([l, c, h]: Lch): string {
  let rgb = linear([l, c, h])
  for (let s = c; s > 0 && rgb.some((x) => x < -0.0005 || x > 1.0005); s -= 0.003) rgb = linear([l, s, h])
  return `#${rgb.map((x) => {
    const y = Math.min(1, Math.max(0, x))
    const g = y <= 0.0031308 ? 12.92 * y : 1.055 * y ** (1 / 2.4) - 0.055
    return Math.round(g * 255).toString(16).padStart(2, '0')
  }).join('')}`
}

export function kontrast(a: string, b: string): number {
  const hell = (x: string) => {
    const [r = 0, g = 0, bl = 0] = [1, 3, 5].map((i) => {
      const v = Number.parseInt(x.slice(i, i + 2), 16) / 255
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [x, y] = [hell(a), hell(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

export interface Stift {
  /** Farbe des Strichs */
  flaeche: string
  /** Schrift darauf */
  schrift: string
  /** kräftiger Ton für Spitze, Punkte und Balken */
  kraft: string
}

export interface Farben {
  wand: string
  wand2: string
  blatt: string
  blatt2: string
  linie: string
  tinte: string
  tinte2: string
  akzent: string
  aufAkzent: string
  zart: string
  rot: string
  gruen: string
  stifte: Record<StiftFarbe, Stift>
}

export const WELT_NAMEN: Record<Farbwelt, string> = {
  fjord: 'Fjord', moos: 'Moos', aprikose: 'Aprikose', pflaume: 'Pflaume', zitrone: 'Zitrone', kiesel: 'Kiesel',
}

export const STIFT_NAMEN: Record<StiftFarbe, string> = {
  sonne: 'Sonnengelb', mandarine: 'Mandarine', koralle: 'Koralle', rosa: 'Rosa', flieder: 'Flieder', himmel: 'Himmelblau', lagune: 'Türkis',
  minze: 'Minze', wiese: 'Wiesengrün', sand: 'Sand', stein: 'Steingrau', nacht: 'Nachtblau', tanne: 'Tannengrün', beere: 'Beere',
}

/** Farbton und Sättigung je Welt: [Ton, Wand hell L, Wand hell C, Akzent hell L/C, Sättigung dunkel] */
const WELTEN: Record<Farbwelt, { h: number; wandL: number; wandC: number; akzentL: number; akzentC: number; akzentH: number; dunkelC: number }> = {
  fjord: { h: 218, wandL: 0.875, wandC: 0.05, akzentL: 0.43, akzentC: 0.085, akzentH: 225, dunkelC: 0.032 },
  moos: { h: 126, wandL: 0.885, wandC: 0.07, akzentL: 0.43, akzentC: 0.1, akzentH: 135, dunkelC: 0.026 },
  aprikose: { h: 62, wandL: 0.875, wandC: 0.078, akzentL: 0.46, akzentC: 0.125, akzentH: 42, dunkelC: 0.024 },
  pflaume: { h: 330, wandL: 0.86, wandC: 0.052, akzentL: 0.42, akzentC: 0.135, akzentH: 340, dunkelC: 0.034 },
  zitrone: { h: 100, wandL: 0.915, wandC: 0.115, akzentL: 0.42, akzentC: 0.08, akzentH: 85, dunkelC: 0.022 },
  kiesel: { h: 250, wandL: 0.885, wandC: 0.007, akzentL: 0.36, akzentC: 0.02, akzentH: 250, dunkelC: 0.006 },
}

const TINTE_AUF_STIFT = hex([0.24, 0.03, 260])
const WEISS = '#ffffff'

const STIFTE: Record<StiftFarbe, { hell: Lch; dunkel: Lch; kraft: Lch; weiss?: boolean }> = {
  sonne: { hell: [0.905, 0.165, 98], dunkel: [0.83, 0.145, 96], kraft: [0.8, 0.165, 90] },
  mandarine: { hell: [0.835, 0.13, 68], dunkel: [0.765, 0.125, 64], kraft: [0.72, 0.16, 58] },
  koralle: { hell: [0.79, 0.125, 34], dunkel: [0.725, 0.125, 34], kraft: [0.65, 0.18, 32] },
  rosa: { hell: [0.83, 0.105, 355], dunkel: [0.75, 0.115, 355], kraft: [0.66, 0.18, 358] },
  flieder: { hell: [0.82, 0.095, 308], dunkel: [0.74, 0.11, 306], kraft: [0.62, 0.16, 305] },
  himmel: { hell: [0.84, 0.09, 240], dunkel: [0.765, 0.1, 242], kraft: [0.62, 0.14, 248] },
  lagune: { hell: [0.87, 0.095, 195], dunkel: [0.785, 0.095, 196], kraft: [0.62, 0.105, 205] },
  minze: { hell: [0.895, 0.105, 162], dunkel: [0.81, 0.11, 160], kraft: [0.65, 0.13, 160] },
  wiese: { hell: [0.885, 0.145, 126], dunkel: [0.81, 0.145, 126], kraft: [0.65, 0.165, 134] },
  sand: { hell: [0.865, 0.052, 82], dunkel: [0.77, 0.055, 80], kraft: [0.6, 0.07, 72] },
  stein: { hell: [0.885, 0.01, 250], dunkel: [0.74, 0.014, 250], kraft: [0.58, 0.02, 250] },
  nacht: { hell: [0.42, 0.125, 272], dunkel: [0.53, 0.14, 274], kraft: [0.48, 0.15, 272], weiss: true },
  tanne: { hell: [0.44, 0.085, 164], dunkel: [0.5, 0.09, 164], kraft: [0.48, 0.095, 164], weiss: true },
  beere: { hell: [0.45, 0.155, 2], dunkel: [0.53, 0.165, 2], kraft: [0.5, 0.17, 2], weiss: true },
}

const speicher = new Map<string, Farben>()

export function farben(welt: Farbwelt, dunkel: boolean): Farben {
  const schluessel = `${welt}${dunkel ? 'd' : 'h'}`
  const da = speicher.get(schluessel)
  if (da) return da
  const w = WELTEN[welt]
  const { h } = w
  const c = w.dunkelC
  const stifte = Object.fromEntries(STIFTFARBEN.map((name) => {
    const s = STIFTE[name]
    return [name, { flaeche: hex(dunkel ? s.dunkel : s.hell), schrift: s.weiss ? WEISS : TINTE_AUF_STIFT, kraft: hex(s.kraft) }]
  })) as Record<StiftFarbe, Stift>
  const f: Farben = dunkel
    ? {
        wand: hex([0.215, c, h]), wand2: hex([0.178, c * 0.9, h]), blatt: hex([0.272, c * 0.95, h]), blatt2: hex([0.335, c * 1.05, h]),
        linie: hex([0.4, c * 1.05, h]), tinte: hex([0.955, Math.min(c, 0.014), h]), tinte2: hex([0.79, Math.min(c, 0.03), h]),
        akzent: hex([0.83, Math.min(0.12, w.akzentC * 1.05), w.akzentH]), aufAkzent: hex([0.2, 0.02, h]), zart: hex([0.385, c * 1.7 + 0.004, w.akzentH]),
        rot: hex([0.76, 0.135, 24]), gruen: hex([0.81, 0.13, 152]), stifte,
      }
    : {
        wand: hex([w.wandL, w.wandC, h]), wand2: hex([w.wandL - 0.055, w.wandC * 1.12, h]), blatt: hex([0.993, Math.min(0.006, w.wandC * 0.1), h]),
        blatt2: hex([0.957, Math.min(0.022, w.wandC * 0.3), h]), linie: hex([0.88, Math.min(0.03, w.wandC * 0.4), h]),
        tinte: hex([0.245, Math.min(0.04, w.akzentC * 0.45), w.akzentH]), tinte2: hex([0.425, Math.min(0.045, w.akzentC * 0.45), w.akzentH]),
        akzent: hex([w.akzentL, w.akzentC, w.akzentH]), aufAkzent: WEISS, zart: hex([0.925, Math.min(0.055, w.wandC * 0.75), h]),
        rot: hex([0.51, 0.18, 26]), gruen: hex([0.45, 0.115, 150]), stifte,
      }
  speicher.set(schluessel, f)
  return f
}

const namen: Record<Exclude<keyof Farben, 'stifte'>, string> = {
  wand: '--wand', wand2: '--wand2', blatt: '--blatt', blatt2: '--blatt2', linie: '--linie', tinte: '--tinte', tinte2: '--tinte2',
  akzent: '--akzent', aufAkzent: '--auf-akzent', zart: '--zart', rot: '--rot', gruen: '--gruen',
}

/** Schreibt die Farben als CSS-Variablen – für die ganze Seite oder nur einen Ausschnitt (Vorschau). */
export function alsVariablen(f: Farben): Record<string, string> {
  const aus: Record<string, string> = {}
  for (const [k, name] of Object.entries(namen)) aus[name] = f[k as keyof typeof namen]
  for (const s of STIFTFARBEN) {
    aus[`--${s}-f`] = f.stifte[s].flaeche
    aus[`--${s}-s`] = f.stifte[s].schrift
    aus[`--${s}-k`] = f.stifte[s].kraft
  }
  return aus
}

export function wendeFarbenAn(welt: Farbwelt, dunkel: boolean): void {
  const f = farben(welt, dunkel)
  const wurzel = document.documentElement
  for (const [k, v] of Object.entries(alsVariablen(f))) wurzel.style.setProperty(k, v)
  wurzel.style.colorScheme = dunkel ? 'dark' : 'light'
  wurzel.dataset.modus = dunkel ? 'dunkel' : 'hell'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', f.wand)
  try {
    // für den ersten Moment beim nächsten Öffnen (siehe index.html)
    localStorage.setItem('arbeitskalender.vorab', JSON.stringify([f.wand, dunkel ? 'dark' : 'light']))
  } catch {
    /* ohne Speicher eben nicht */
  }
}
