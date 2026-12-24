import { useEffect, useRef, type ReactNode } from 'react'
import Icon from './Icon'

interface Props {
  titel: ReactNode
  schliessen: () => void
  children: ReactNode
  /** feste Knöpfe am unteren Rand */
  unten?: ReactNode
}

/** Fenster, das von unten kommt (Inhalt, Fachbegriff). Escape, Tippen daneben und Seitenwechsel schließen es. */
export default function BodenFenster({ titel, schliessen, children, unten }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const zu = useRef(schliessen)
  zu.current = schliessen

  useEffect(() => {
    const vorher = document.activeElement as HTMLElement | null
    const alt = document.body.style.overflow
    const taste = (e: KeyboardEvent) => e.key === 'Escape' && zu.current()
    const wechsel = () => zu.current()
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', taste)
    window.addEventListener('hashchange', wechsel)
    ref.current?.focus()
    return () => {
      document.body.style.overflow = alt
      window.removeEventListener('keydown', taste)
      window.removeEventListener('hashchange', wechsel)
      vorher?.focus({ preventScroll: true })
    }
  }, [])

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={typeof titel === 'string' ? titel : undefined}>
      <button type="button" className="ausblenden absolute inset-0 bg-black/45" onClick={schliessen} aria-label="Schließen" tabIndex={-1} />
      <div ref={ref} tabIndex={-1} style={{ outline: 'none' }} className="hochfahren sicher-unten absolute inset-x-0 bottom-0 mx-auto flex max-h-[82dvh] max-w-2xl flex-col rounded-t-2xl bg-blatt lg:left-52">
        <div className="flex items-start gap-3 px-5 pt-4 pb-2">
          <h2 className="min-w-0 flex-1 pt-1.5 text-2xl leading-tight font-extrabold">{titel}</h2>
          <button type="button" onClick={schliessen} className="grid size-11 shrink-0 place-items-center rounded-lg bg-blatt-2 text-xl" aria-label="Schließen">
            <Icon name="kreuz" />
          </button>
        </div>
        <div className="min-h-0 overflow-y-auto px-5 pb-4">{children}</div>
        {unten && <div className="flex gap-2 px-5 pt-2 pb-2">{unten}</div>}
      </div>
    </div>
  )
}
