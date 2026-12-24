import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, ArrowRight, Flame, X } from 'lucide-react'
import type { Word } from '../types'
import { AKZENTE, einfuegen } from '../text'
import { useFokus } from '../fokus'

/** Seitentitel: Deutsch groß, darunter das französische Wort in Schulschrift. */
export function Titel({ de, fr, children }: { de: string; fr: string; children?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <h1 className="text-[2.1rem] leading-none font-extrabold tracking-tight">
        {de}
        <span lang="fr" className="block pt-1 font-hand text-base leading-loose font-normal tracking-normal text-akzent">{fr}</span>
      </h1>
      {children}
    </div>
  )
}

/** Artikel in der Farbe des Geschlechts (blau/rot) + Wort. */
export function ArtikelWort({ w }: { w: Pick<Word, 'surface' | 'artikel' | 'genus'> }) {
  const farbe = w.genus === 'f' ? 'text-weiblich' : 'text-maennlich'
  return <span lang="fr">{w.artikel && <><span className={farbe}>{w.artikel}</span>{w.artikel.endsWith('’') ? '' : ' '}</>}{w.surface}</span>
}

export const GENUS: Record<string, string> = { m: 'männlich', f: 'weiblich', mf: 'männlich oder weiblich' }
export const artText = (w: Word) => (w.genus && w.artikel ? `Nomen, ${w.artikel === 'les' ? 'Mehrzahl, ' : ''}${GENUS[w.genus]}` : w.pos)

/** Lautschrift in eckigen Klammern; das weiche sch ist unterstrichen. */
export function Laut({ children, className = '' }: { children?: string; className?: string }) {
  if (!children) return null
  return <span className={`whitespace-pre-wrap ${className}`}>[{children.split('ʒ').map((t, i) => <span key={i}>{i > 0 && <span className="weich">sch</span>}{t}</span>)}]</span>
}

/** Kopf einer Übung: beenden, Fortschritt, Serie. Blendet das Menü aus. */
export function UebungsKopf({ i, n, combo = 0, onQuit, zurueck, vor, zurueckAus }: {
  i: number; n: number; combo?: number; onQuit: () => void; zurueck?: () => void; vor?: () => void; zurueckAus?: boolean
}) {
  useFokus()
  return (
    <div className="flex items-center gap-1.5">
      <button onClick={onQuit} className="knopf min-h-11 min-w-11 px-0" aria-label="Übung beenden"><X size={24} /></button>
      {zurueck && <button onClick={zurueck} disabled={zurueckAus} className="knopf min-h-11 min-w-11 px-0" aria-label="Eine Karte zurück"><ArrowLeft size={22} /></button>}
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-blatt-2" role="progressbar" aria-valuenow={i} aria-valuemin={0} aria-valuemax={n} aria-label="Fortschritt">
        <div className="h-full rounded-full bg-akzent transition-[width]" style={{ width: `${(100 * i) / Math.max(1, n)}%` }} />
      </div>
      {vor && <button onClick={vor} className="knopf min-h-11 min-w-11 px-0" aria-label="Eine Karte vor"><ArrowRight size={22} /></button>}
      {combo >= 2
        ? <span key={combo} className="pop-in flex min-w-10 items-center justify-end gap-0.5 font-bold text-gold tabular-nums"><Flame size={18} /> {combo}</span>
        : <span className="min-w-8 text-right text-sm text-leise tabular-nums">{Math.max(0, n - i)}</span>}
    </div>
  )
}

/** Eingabe mit Akzent-Tasten darunter. */
export function AkzentEingabe({ wert, setWert, onSubmit, eingabe, platzhalter }: {
  wert: string; setWert: (s: string) => void; onSubmit: () => void; eingabe: React.RefObject<HTMLInputElement | null>; platzhalter: string
}) {
  const taste = (z: string) => {
    const el = eingabe.current
    const r = einfuegen(wert, z, el?.selectionStart ?? null, el?.selectionEnd ?? null)
    setWert(r.wert)
    requestAnimationFrame(() => { el?.focus(); el?.setSelectionRange(r.marke, r.marke) })
  }
  return (
    <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); if (wert.trim()) onSubmit() }}>
      <div className="flex gap-2">
        <input ref={eingabe} lang="fr" value={wert} onChange={(e) => setWert(e.target.value)} placeholder={platzhalter} aria-label="Deine Antwort"
          autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} enterKeyHint="done"
          className="min-h-13 min-w-0 flex-1 rounded-[12px] border-2 border-linie bg-blatt px-4 text-xl outline-none focus:border-akzent" />
        <button className="knopf-haupt" disabled={!wert.trim()}>Prüfen</button>
      </div>
      <div className="grid grid-cols-7 gap-1.5" aria-label="Zeichen mit Akzent">
        {AKZENTE.map((z) => (
          <button key={z} type="button" lang="fr" onPointerDown={(e) => e.preventDefault()} onClick={() => taste(z)}
            className="min-h-11 rounded-[10px] bg-blatt-2 text-xl font-semibold active:scale-95">{z}</button>
        ))}
      </div>
    </form>
  )
}

/** Fenster von unten (Handy) bzw. in der Mitte. */
export function Fenster({ titel, onClose, children }: { titel: ReactNode; onClose: () => void; children: ReactNode }) {
  const zu = useRef<HTMLButtonElement>(null)
  const schliessen = useRef(onClose)
  useEffect(() => { schliessen.current = onClose })
  // Solange das Fenster offen ist: Seite dahinter steht still, Tasten gelten nur hier, Escape schließt.
  useEffect(() => {
    const vorher = document.activeElement as HTMLElement | null
    const o = document.body.style.overflow
    document.body.dataset.modal = '1'
    document.body.style.overflow = 'hidden'
    zu.current?.focus({ preventScroll: true })
    const taste = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); schliessen.current() } }
    document.addEventListener('keydown', taste)
    return () => { document.removeEventListener('keydown', taste); delete document.body.dataset.modal; document.body.style.overflow = o; vorher?.focus?.({ preventScroll: true }) }
  }, [])
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 md:items-center md:p-4" role="dialog" aria-modal="true"
      onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); onClose() }}>
      <div className="pop-in max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[20px] bg-blatt p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:rounded-[20px]" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="text-xl font-bold">{titel}</div>
          <button ref={zu} onClick={onClose} className="knopf min-h-11 min-w-11 px-0" aria-label="Schließen"><X size={24} /></button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  )
}

export const Leer = ({ children }: { children: ReactNode }) => <div className="blatt space-y-3 p-6 text-center">{children}</div>
