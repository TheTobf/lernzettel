// Bausteine: Fenster, Schalter, Auswahl, Felder, Stifte
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { WOCHENTAGE, WOCHENTAGE_KURZ } from '../kern/datum.ts'
import { STIFT_NAMEN } from '../farben/farben.ts'
import { STIFTFARBEN, type StiftFarbe, type Vorlage } from '../kern/modell.ts'
import { hatZeiten } from '../kern/schicht.ts'
import { zeitraumKnapp } from '../kern/format.ts'
import { Symbol } from './Symbol.tsx'

export const stiftStil = (f: StiftFarbe): CSSProperties => ({ '--f': `var(--${f}-f)`, '--s': `var(--${f}-s)`, '--k': `var(--${f}-k)` }) as CSSProperties

export function Fenster({ titel, zu, children, klasse = '' }: { titel: string; zu: () => void; children: ReactNode; klasse?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const zuRef = useRef(zu)
  useEffect(() => { zuRef.current = zu }, [zu])
  useEffect(() => {
    const vorher = document.activeElement as HTMLElement | null
    ref.current?.focus({ preventScroll: true })
    const wurzel = document.getElementById('wurzel')
    wurzel?.setAttribute('inert', '')
    document.body.style.overflow = 'hidden'
    const taste = (e: KeyboardEvent) => {
      if (e.key === 'Escape') zuRef.current()
    }
    document.addEventListener('keydown', taste)
    return () => {
      document.removeEventListener('keydown', taste)
      wurzel?.removeAttribute('inert')
      document.body.style.overflow = ''
      vorher?.focus?.({ preventScroll: true })
    }
  }, [])
  return createPortal(
    <>
      <div className="fenster-grund" onClick={zu} aria-hidden="true" />
      <div className={`fenster ${klasse}`} role="dialog" aria-modal="true" aria-label={titel} tabIndex={-1} ref={ref}>
        <div className="fensterkopf">
          <h2>{titel}</h2>
          <button className="rundknopf" onClick={zu} aria-label="Schließen"><Symbol name="zu" /></button>
        </div>
        {children}
      </div>
    </>,
    document.getElementById('fenster') ?? document.body,
  )
}

export function Frage({ titel, text, ja, tu, zu, schlimm = true }: { titel: string; text: ReactNode; ja: string; tu: () => void; zu: () => void; schlimm?: boolean }) {
  return (
    <Fenster titel={titel} zu={zu}>
      <div className="felder">
        <div>{text}</div>
        <div className="knoepfe">
          <button className="knopf zweit" onClick={zu}>Abbrechen</button>
          <button className="knopf" style={schlimm ? { background: 'var(--rot)', color: 'var(--blatt)' } : undefined} onClick={() => { zu(); tu() }}>{ja}</button>
        </div>
      </div>
    </Fenster>
  )
}

export function Schalter({ an, setze, text, dazu }: { an: boolean; setze: (x: boolean) => void; text: string; dazu?: ReactNode }) {
  return (
    <label className="schalter">
      <span>
        <span className="beschriftung">{text}</span>
        {dazu ? <small className="hinweis">{dazu}</small> : null}
      </span>
      <input type="checkbox" role="switch" aria-checked={an} checked={an} onChange={(e) => setze(e.target.checked)} />
      <i aria-hidden="true" />
    </label>
  )
}

export function Auswahl<T extends string>({ wert, setze, werte, name }: { wert: T; setze: (x: T) => void; werte: readonly (readonly [T, string])[]; name: string }) {
  return (
    <div className="wahl" role="group" aria-label={name}>
      {werte.map(([w, t]) => <button key={w} type="button" aria-pressed={w === wert} onClick={() => setze(w)}>{t}</button>)}
    </div>
  )
}

/** Textfeld, das beim Verlassen prüft; ungültige Eingaben bleiben sichtbar und werden markiert. */
export function Eingabe({ text, wert, lies, einheit, hinweis, platzhalter, tastatur = 'text', fehler }: {
  text: string; wert: string; lies: (s: string) => boolean; einheit?: string; hinweis?: ReactNode; platzhalter?: string
  tastatur?: 'text' | 'decimal' | 'numeric'; fehler?: string
}) {
  const id = useId()
  const [entwurf, setEntwurf] = useState(wert)
  const [falsch, setFalsch] = useState(false)
  const [alt, setAlt] = useState(wert)
  if (alt !== wert) {
    setAlt(wert)
    if (!falsch) setEntwurf(wert)
  }
  return (
    <div className="feld">
      <label htmlFor={id}>{text}</label>
      <div className={einheit ? 'einheit' : undefined}>
        <input
          id={id} type="text" inputMode={tastatur} autoComplete="off" value={entwurf} placeholder={platzhalter} aria-invalid={falsch || undefined}
          onChange={(e) => {
            setEntwurf(e.target.value)
            if (falsch) setFalsch(false)
          }}
          onBlur={() => {
            if (entwurf === wert) return setFalsch(false)
            setFalsch(!lies(entwurf))
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur()
          }}
        />
        {einheit ? <span>{einheit}</span> : null}
      </div>
      {falsch ? <small className="minus" role="alert">{fehler ?? 'Das konnte ich nicht lesen.'}</small> : hinweis ? <small>{hinweis}</small> : null}
    </div>
  )
}

const zwei = (n: number) => String(n).padStart(2, '0')
export function Zeitfeld({ text, wert, setze, versteckt = false }: { text: string; wert: number; setze: (m: number) => void; versteckt?: boolean }) {
  const id = useId()
  const soll = `${zwei(Math.floor(wert / 60) % 24)}:${zwei(wert % 60)}`
  const [entwurf, setEntwurf] = useState(soll)
  const [alt, setAlt] = useState(soll)
  if (alt !== soll) {
    setAlt(soll)
    setEntwurf(soll)
  }
  return (
    <div className="feld">
      <label htmlFor={id} className={versteckt ? 'nur-vorlesen' : undefined}>{text}</label>
      <input
        id={id} type="time" value={entwurf}
        onChange={(e) => {
          setEntwurf(e.target.value)
          const m = /^(\d{2}):(\d{2})/.exec(e.target.value)
          if (m) setze(Number(m[1]) * 60 + Number(m[2]))
        }}
        onBlur={() => setEntwurf(soll)}
      />
    </div>
  )
}

export function Tagwahl({ tage, setze, name }: { tage: number[]; setze: (t: number[]) => void; name: string }) {
  return (
    <div className="tagwahl" role="group" aria-label={name}>
      {WOCHENTAGE_KURZ.map((t, i) => (
        <button key={t} type="button" aria-pressed={tage.includes(i)} aria-label={WOCHENTAGE[i]}
          onClick={() => setze(tage.includes(i) ? tage.filter((x) => x !== i) : [...tage, i].sort((a, b) => a - b))}>{t}</button>
      ))}
    </div>
  )
}

export function Farbwahl({ farbe, setze }: { farbe: StiftFarbe; setze: (f: StiftFarbe) => void }) {
  return (
    <div className="farbreihe" role="group" aria-label="Farbe">
      {STIFTFARBEN.map((f) => (
        <button key={f} type="button" style={stiftStil(f)} aria-label={STIFT_NAMEN[f]} aria-pressed={f === farbe} onClick={() => setze(f)}>
          {f === farbe ? <Symbol name="haken" dicke={3} /> : null}
        </button>
      ))}
    </div>
  )
}

export function Stift({ v, an, onClick }: { v: Pick<Vorlage, 'name' | 'kuerzel' | 'farbe' | 'von' | 'bis' | 'art'>; an?: boolean; onClick?: () => void }) {
  const inhalt = (
    <>
      <span className="spitze" /><span className="kragen" />
      <span className="koerper"><b>{v.name}</b>{hatZeiten(v) ? <i>{zeitraumKnapp(v.von, v.bis)}</i> : null}</span>
    </>
  )
  if (!onClick) return <span className="stift" style={stiftStil(v.farbe)} aria-hidden="true">{inhalt}</span>
  return <button type="button" className="stift" style={stiftStil(v.farbe)} aria-pressed={an ?? false} onClick={onClick}>{inhalt}</button>
}

export function Marke({ kuerzel, farbe }: { kuerzel: string; farbe: StiftFarbe }) {
  return <span className="marke" style={stiftStil(farbe)} aria-hidden="true">{kuerzel}</span>
}
