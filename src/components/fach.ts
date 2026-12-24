import type { CSSProperties } from 'react'
import type { Fach } from '../faecher'

/** Setzt die Farbe eines Fachs; aus ihr leitet index.css (.fach) Karten-, Schrift- und Knopffarbe ab. */
export function fachStil(fach: Fach | undefined, dazu = '', stil: Record<string, string | number> = {}): { className: string; style: CSSProperties } {
  return { className: `fach ${dazu}`, style: { '--fach': fach?.farbe ?? '#526168', ...stil } as CSSProperties }
}
