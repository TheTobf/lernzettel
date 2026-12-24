import { useEffect, useState, useSyncExternalStore } from 'react'
import type { Kontext } from '../kern/auswertung.ts'
import type { Zustand } from '../daten/speicher.ts'

/** Aktuelle Zeit; tickt jede halbe Minute und sofort, wenn die App wieder in den Vordergrund kommt. */
export function useJetzt(alleMs = 30_000): number {
  const [t, setT] = useState(() => Date.now())
  useEffect(() => {
    const tick = () => setT(Date.now())
    const uhr = setInterval(tick, alleMs)
    const sichtbar = () => {
      if (document.visibilityState === 'visible') tick()
    }
    document.addEventListener('visibilitychange', sichtbar)
    window.addEventListener('focus', tick)
    return () => {
      clearInterval(uhr)
      document.removeEventListener('visibilitychange', sichtbar)
      window.removeEventListener('focus', tick)
    }
  }, [alleMs])
  return t
}

export function useMedia(frage: string): boolean {
  return useSyncExternalStore(
    (f) => {
      const m = matchMedia(frage)
      m.addEventListener('change', f)
      return () => m.removeEventListener('change', f)
    },
    () => matchMedia(frage).matches,
  )
}

export const kontextVon = (z: Zustand, jetzt: number): Kontext => ({ tage: z.tage, jobs: z.jobs, vorlagen: z.vorlagen, feiertag: z.feiertag, jetzt })
