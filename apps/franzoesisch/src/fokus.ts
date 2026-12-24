/** Während einer Übung sind Kopfzeile und Menü ausgeblendet: mehr Platz, keine Fehltipper. */
import { useEffect, useSyncExternalStore } from 'react'

let n = 0
const hoerer = new Set<() => void>()
const melde = () => hoerer.forEach((h) => h())

export function useFokus(an = true) {
  useEffect(() => {
    if (!an) return
    n++; melde()
    return () => { n--; melde() }
  }, [an])
}
export const useIstFokus = () => useSyncExternalStore((h) => { hoerer.add(h); return () => { hoerer.delete(h) } }, () => n > 0)
