const ZEICHEN: Record<string, string> = {
  cdot: '·', times: '×', pm: '±', le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠', approx: '≈', infty: '∞',
  neg: '¬', land: '∧', lor: '∨', forall: '∀', exists: '∃', nexists: '∄', blacksquare: '∎',
  Rightarrow: '⇒', Longrightarrow: '⇒', nRightarrow: '⇏', Leftrightarrow: '⇔', Longleftrightarrow: '⇔', iff: '⇔', leftrightarrow: '↔', to: '→', mapsto: '↦',
  in: '∈', notin: '∉', subset: '⊂', subseteq: '⊆', nsubseteq: '⊈', cap: '∩', bigcap: '⋂', cup: '∪', bigcup: '⋃', setminus: '∖', emptyset: '∅',
  mid: '|', lvert: '|', rvert: '|', dots: '…', ldots: '…', cdots: '…', sum: '∑', pi: 'π', Omega: 'Ω',
}
/** Namen, die auch als Text lesbar sind */
const WOERTER = new Set(['log', 'lg', 'ln', 'sin', 'cos', 'tan', 'lim', 'exp', 'max', 'min'])
const ZAHLENMENGEN: Record<string, string> = { N: 'ℕ', Z: 'ℤ', Q: 'ℚ', R: 'ℝ', C: 'ℂ' }
const HOCH = '⁰¹²³⁴⁵⁶⁷⁸⁹'
const TIEF = '₀₁₂₃₄₅₆₇₈₉'

const einzeln = (t: string) => /^[^\s+\-·/=]+$/.test(t.trim())
const klammere = (t: string) => (einzeln(t) ? t.trim() : `(${t.trim()})`)
const ziffern = (t: string, vorrat: string) => t.replace(/\d/g, (z) => vorrat[Number(z)])

/** Formel (LaTeX) als lesbarer Text für Suche und Vorschau: „M \subseteq \mathbb{N}“ → „M ⊆ ℕ“ */
export function formelText(tex: string): string {
  let t = tex.replace(/\\\{/g, '\u0002').replace(/\\\}/g, '\u0003').replace(/\\(begin|end)\{[^}]*\}(\{[^}]*\})?/g, ' ').replace(/\\\\|&/g, ' ')
  // Von innen nach außen, damit auch verschachtelte Brüche und Wurzeln klappen
  for (let vorher = ''; vorher !== t; ) {
    vorher = t
    t = t
      .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, z: string, n: string) => `${klammere(z)}/${klammere(n)}`)
      .replace(/\\sqrt(?:\[([^\]]*)\])?\{([^{}]*)\}/g, (_, n: string | undefined, x: string) => `${n ? (/^\d+$/.test(n) ? ziffern(n, HOCH) : n) : ''}√${klammere(x)}`)
      .replace(/\\mathbb\{([^{}]*)\}/g, (_, m: string) => ZAHLENMENGEN[m] ?? m)
      .replace(/\\overline\{([^{}]*)\}/g, (_, x: string) => (x.trim().length === 1 ? `${x.trim()}\u0304` : x))
      .replace(/\\(?:text|mathcal|mathbf|mathrm|tilde|underbrace|operatorname)\{([^{}]*)\}/g, '$1')
      .replace(/\^(?:\{([^{}]*)\}|([^\s\\{]))/g, (_, a?: string, b?: string) => {
        const h = a ?? b ?? ''
        return /^\d+$/.test(h) ? ziffern(h, HOCH) : h === 'n' ? 'ⁿ' : `^${klammere(h)}`
      })
      .replace(/_(?:\{([^{}]*)\}|([^\s\\{]))/g, (_, a?: string, b?: string) => {
        const x = a ?? b ?? ''
        return /^[\d,]+$/.test(x) ? ziffern(x, TIEF) : `_${x}`
      })
  }
  return t
    .replace(/\\([a-zA-Z]+)/g, (_, name: string) => (ZEICHEN[name] ? ` ${ZEICHEN[name]} ` : WOERTER.has(name) ? ` ${name} ` : ' '))
    .replace(/\\([^a-zA-Z])/g, (_, z: string) => (/[,;:! ]/.test(z) ? ' ' : z))
    .replace(/[{}]/g, '')
    .replace(/\u0002/g, '{')
    .replace(/\u0003/g, '}')
    .replace(/\s+/g, ' ')
    .replace(/¬ /g, '¬')
    .replace(/ ([,;)])/g, '$1')
    .replace(/([(√]) /g, '$1')
    .replace(/ ([₀-₉⁰¹²³⁴-⁹])/g, '$1')
    .trim()
}
