import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { THEMEN } from './motivation'
import { ALLE_BELOHNUNGEN } from './content/pass'

const wurzel = fileURLToPath(new URL('..', import.meta.url))
const css = readFileSync(`${wurzel}src/index.css`, 'utf8')

const leuchte = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const kontrast = (a: string, b: string) => { const [x, y] = [leuchte(a), leuchte(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
const farben = (block: string) => Object.fromEntries([...css.slice(css.indexOf(block), css.indexOf('}', css.indexOf(block))).matchAll(/--([\w-]+): (#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]))

describe('Lesbarkeit', () => {
  for (const [name, block, art] of [['hell', ':root {', 'hell'], ['dunkel', ':root.dark {', 'dunkel']] as const) {
    const f = farben(block)
    it(`${name}: Texte auf allen Flächen mindestens 4,5:1`, () => {
      for (const text of ['tinte', 'leise', 'akzent', 'maennlich', 'weiblich', 'falsch', 'richtig', 'gold'])
        for (const flaeche of ['grund', 'blatt', 'blatt-2'])
          expect(kontrast(f[text], f[flaeche]), `${text} auf ${flaeche}`).toBeGreaterThanOrEqual(4.5)
    })
    it(`${name}: jede Farbe zum Freischalten bleibt lesbar`, () => {
      for (const t of [...THEMEN, ...ALLE_BELOHNUNGEN.filter((b) => b.art === 'farbe')]) {
        const c = t[art]!
        expect(kontrast(c, f.grund), `${t.name} auf Grund`).toBeGreaterThanOrEqual(4.5)
        expect(kontrast(f['auf-akzent'], c), `Schrift auf ${t.name}`).toBeGreaterThanOrEqual(4.5)
      }
    })
  }
})

describe('Eigenständig und offline', () => {
  const dateien = (dir: string): string[] => readdirSync(`${wurzel}${dir}`, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? dateien(`${dir}/${e.name}`) : [`${dir}/${e.name}`]))
  const text = [...dateien('src'), ...dateien('public'), 'index.html', 'vite.config.ts', 'package.json'].filter((n) => /\.(ts|tsx|css|json|html|svg|js)$/.test(n))
  it('keine japanischen Zeichen in Code, Daten und Seiten', () => {
    expect(text.filter((n) => /[\u3040-\u30ff\u3400-\u9fff\uff66-\uff9f]/.test(readFileSync(wurzel + n, 'utf8')))).toEqual([])
  })
  it('lädt beim Start nichts von fremden Servern', () => {
    const start = [...dateien('src').filter((n) => /\.(css|tsx?)$/.test(n) && !n.includes('.test.')), 'index.html']
    const funde = start.flatMap((n) => [...readFileSync(wurzel + n, 'utf8').matchAll(/(?:src=|@import\s|url\(|fetch\()["'(]?(https?:[^"')\s]+)/g)].map((m) => `${n}: ${m[1]}`))
    expect(funde).toEqual([])
  })
})
