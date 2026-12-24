// Welches Gerät, welcher Browser? Nur, um die passende Anleitung zu zeigen.
import { useSyncExternalStore } from 'react'

export type Geraet = 'iphone' | 'samsung' | 'android' | 'firefox-android' | 'rechner'

export function geraet(ua = navigator.userAgent, punkte = navigator.maxTouchPoints): Geraet {
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && punkte > 1)) return 'iphone'
  if (/Android/.test(ua)) return /SamsungBrowser/.test(ua) ? 'samsung' : /Firefox/.test(ua) ? 'firefox-android' : 'android'
  return 'rechner'
}

/** Browser innerhalb einer anderen App (Instagram & Co.): dort bleiben Daten oft nicht erhalten. */
export const inFremderApp = (ua = navigator.userAgent): boolean => /FBAN|FBAV|Instagram|Snapchat|TikTok|musical_ly|Line\/|; wv\)/.test(ua)
/** Auf dem iPhone kann nur Safari (und wenige andere) auf den Home-Bildschirm legen. */
export const iphoneOhneSafari = (ua = navigator.userAgent): boolean => /CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(ua)

export const istInstalliert = (): boolean =>
  matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true

interface InstallEreignis extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}
let angebot: InstallEreignis | null = null
const hoerer = new Set<() => void>()
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    angebot = e as InstallEreignis
    for (const f of hoerer) f()
  })
  window.addEventListener('appinstalled', () => {
    angebot = null
    for (const f of hoerer) f()
  })
}
export const useInstallAngebot = (): InstallEreignis | null =>
  useSyncExternalStore((f) => {
    hoerer.add(f)
    return () => hoerer.delete(f)
  }, () => angebot)
