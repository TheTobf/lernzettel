// Eigene Strich-Symbole, alle auf 24 × 24 gezeichnet
import type { ReactNode } from 'react'
import type { Symbol_ } from '../kern/modell.ts'

const P: Record<string, ReactNode> = {
  plan: <><path d="M4 6.5h16v13H4z" /><path d="M4 10.5h16M8 3.5v4M16 3.5v4" /><path d="M8 15h3.5" /></>,
  stunden: <><circle cx="12" cy="12" r="8.2" /><path d="M12 7.4V12l3.2 2" /></>,
  teilen: <><path d="M20 4 10.5 13.5M20 4l-6 16-3.5-6.5L4 10z" /></>,
  mehr: <><path d="M4.5 7h15M4.5 12h15M4.5 17h9" /></>,
  links: <path d="m14.5 5.5-6.5 6.5 6.5 6.5" />,
  rechts: <path d="m9.5 5.5 6.5 6.5-6.5 6.5" />,
  unten: <path d="m6 9.5 6 6 6-6" />,
  zu: <path d="m6 6 12 12M18 6 6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  haken: <path d="m5 12.5 4.5 4.5L19 7" />,
  suche: <><circle cx="10.8" cy="10.8" r="6" /><path d="m15.4 15.4 4.6 4.6" /></>,
  punkte: <><path d="M5.5 12h.01M12 12h.01M18.5 12h.01" strokeWidth="3.2" /></>,
  tausch: <><path d="M4 9h13l-3.5-3.5M20 15H7l3.5 3.5" /></>,
  rueck: <path d="M8.5 5 4.5 9l4 4M5 9h9a5 5 0 0 1 0 10H9" />,
  halb: <><circle cx="12" cy="12" r="8.2" /><path d="M12 3.8v16.4a8.2 8.2 0 0 0 0-16.4z" fill="currentColor" stroke="none" /></>,
  notiz: <><path d="M5 4.5h14v10l-5 5H5z" /><path d="M14 19.5v-5h5M8.5 9h7M8.5 12.5h3" /></>,
  papierkorb: <><path d="M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7M10.3 10.5v5.5M13.7 10.5v5.5" /></>,
  muster: <><path d="M4 7h4M10 7h4M16 7h4M4 12h4M16 12h4M10 12h4M4 17h4M10 17h4" /></>,
  kopieren: <><path d="M9 9h10.5v10.5H9z" /><path d="M15 9V4.5H4.5V15H9" /></>,
  sicherung: <><path d="M12 4v10.5M8 10.5l4 4 4-4M5 19.5h14" /></>,
  laden: <><path d="M12 15V4.5M8 8.5l4-4 4 4M5 19.5h14" /></>,
  farbe: <><path d="m13 4.5 6.5 6.5-8.5 8.5H4.5V13z" /><path d="m10.5 7 6.5 6.5" /></>,
  handy: <><path d="M7 3.5h10v17H7z" /><path d="M11 17.5h2" /></>,
  job: <><path d="M4 8.5h16v11H4zM9 8.5V5h6v3.5M4 13h16" /></>,
  bild: <><path d="M4 5h16v14H4z" /><path d="m4 16 4.5-4.5 4 4 3-3L20 17" /><circle cx="15.5" cy="9" r="1.3" /></>,
  link: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1" /></>,
  drucken: <><path d="M7 9V4.5h10V9M7 16.5H4.5V9h15v7.5H17" /><path d="M7 14h10v5.5H7z" /></>,
  wecker: <><circle cx="12" cy="13" r="6.8" /><path d="M12 9.5V13l2.3 1.5M5 6.5 7.5 4.5M19 6.5 16.5 4.5" /></>,
  info: <><circle cx="12" cy="12" r="8.2" /><path d="M12 11v5M12 7.8v.1" /></>,
  schloss: <><path d="M6 11h12v8.5H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3" /></>,
  radierer: <><path d="m8 19-4-4 9.5-9.5 6 6L12 19z" /><path d="m9 10 6 6M8 19h11" /></>,
  geburtstag: <><path d="M5 12h14v7.5H5zM5 15.5c2.3 1.6 4.7 1.6 7 0s4.7-1.6 7 0M12 12V8.5M12 6.2V5" /></>,
  arzt: <path d="M9.5 4.5h5v5h5v5h-5v5h-5v-5h-5v-5h5z" />,
  herz: <path d="M12 19.5C6 15 4 12 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 3-2 6-8 10.5z" />,
  stern: <path d="m12 4 2.4 5.2 5.6.7-4.2 3.9 1.1 5.7-4.9-2.8-4.9 2.8 1.1-5.7L4 9.9l5.6-.7z" />,
  reise: <><path d="M5 8.5h14v10H5zM9 8.5V5h6v3.5M9 8.5v10M15 8.5v10" /></>,
  fest: <><path d="M6 4.5h12l-6 7.5zM12 12v7M8.5 19.5h7" /></>,
  lernen: <><path d="M12 7C9.5 5 7 5 4 5.5v12.5c3-.5 5.5-.5 8 1.5 2.5-2 5-2 8-1.5V5.5c-3-.5-5.5-.5-8 1.5zM12 7v12.5" /></>,
  wichtig: <path d="M12 4.5v9.5M12 18.5v.1" strokeWidth="2.8" />,
}

export type SymbolName = keyof typeof P

export function Symbol({ name, groesse = 24, dicke = 2 }: { name: string; groesse?: number; dicke?: number }) {
  return (
    <svg width={groesse} height={groesse} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={dicke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {P[name]}
    </svg>
  )
}

export const SYMBOL_NAMEN: Record<Symbol_, string> = {
  geburtstag: 'Geburtstag', arzt: 'Arzt', herz: 'Verabredung', stern: 'Besonderes', reise: 'Reise', fest: 'Feier', lernen: 'Lernen', wichtig: 'Wichtig',
}
