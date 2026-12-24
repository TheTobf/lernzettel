import type { Role, Sentence } from '../types'

const ROLLE: Record<Role, string> = { subjekt: 'text-(--rolle-s)', verb: 'text-(--rolle-v)', objekt: 'text-(--rolle-o)', artikel: '', sonst: '' }

/** Französischer Satz mit hervorgehobenem Zielwort, Lücke oder Rollenfarben. */
export default function SentenceText({ sentence, roles = false, hideTarget = false, luecke, className = '' }: {
  sentence: Sentence
  roles?: boolean
  hideTarget?: boolean
  /** Lücke für eine Token-Folge (Artikel-Übung) */
  luecke?: { i: number; l: number }
  className?: string
}) {
  const strich = <span className="mx-0.5 inline-block min-w-14 border-b-[3px] border-akzent">&nbsp;</span>
  const erstes = sentence.tokens.findIndex((t) => t.target)
  return (
    <p lang="fr" className={`leading-relaxed ${className}`}>
      {sentence.tokens.map((t, i) => {
        if (luecke && i >= luecke.i && i < luecke.i + luecke.l) return i === luecke.i ? <span key={i}>{strich}{sentence.tokens[luecke.i + luecke.l - 1].n}</span> : null
        if (t.target && hideTarget) return i === erstes ? <span key={i}>{strich}{sentence.tokens.filter((x) => x.target).at(-1)?.n}</span> : null
        const cls = roles && t.role ? ROLLE[t.role] : t.target && !roles ? 'font-bold text-akzent' : ''
        return <span key={i}><span className={cls}>{t.s}</span>{t.n}</span>
      })}
    </p>
  )
}

export function Legende() {
  return (
    <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold">
      <span className="text-(--rolle-s)">Wer? (Subjekt)</span>
      <span className="text-(--rolle-v)">Tut was? (Verb)</span>
      <span className="text-(--rolle-o)">Wen, was, wie?</span>
    </p>
  )
}
