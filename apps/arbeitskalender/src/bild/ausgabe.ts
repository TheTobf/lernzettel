// Dateien weitergeben: über das Teilen-Menü des Handys, sonst als Download. Drucken über ein verstecktes Bild.
import { alsBlob, type Brett } from './malbrett.ts'
import { machePdf } from './pdf.ts'

export async function pdfAus(bretter: Brett[], titel: string): Promise<Blob> {
  const seiten = await Promise.all(bretter.map(async (b) => ({
    jpeg: new Uint8Array(await (await alsBlob(b, 'image/jpeg')).arrayBuffer()), breite: b.canvas.width, hoehe: b.canvas.height,
  })))
  return new Blob([machePdf(seiten, titel)], { type: 'application/pdf' })
}

export function speichereDatei(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

export function kannDateienTeilen(): boolean {
  try {
    return typeof navigator.canShare === 'function' && navigator.canShare({ files: [new File(['x'], 'x.png', { type: 'image/png' })] })
  } catch {
    return false
  }
}

/** true = geteilt oder gespeichert, false = abgebrochen */
export async function teileDatei(blob: Blob, name: string, titel: string): Promise<'geteilt' | 'gespeichert' | 'abgebrochen'> {
  const datei = new File([blob], name, { type: blob.type })
  if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [datei] })) {
    try {
      await navigator.share({ files: [datei], title: titel })
      return 'geteilt'
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return 'abgebrochen'
    }
  }
  speichereDatei(blob, name)
  return 'gespeichert'
}

export async function drucke(bretter: Brett[], quer: boolean): Promise<void> {
  document.querySelector('.nur-druck')?.remove()
  const kasten = document.createElement('div')
  kasten.className = 'nur-druck'
  const stil = document.createElement('style')
  stil.textContent = `@page { size: A4 ${quer ? 'landscape' : 'portrait'}; margin: 0 }`
  kasten.append(stil)
  const urls: string[] = []
  for (const b of bretter) {
    const url = URL.createObjectURL(await alsBlob(b, 'image/png'))
    urls.push(url)
    const bild = new Image()
    bild.src = url
    bild.alt = ''
    kasten.append(bild)
    await bild.decode().catch(() => undefined)
  }
  document.body.append(kasten)
  window.print()
  // Auf dem iPhone kehrt print() sofort zurück – erst später aufräumen
  setTimeout(() => {
    kasten.remove()
    for (const u of urls) URL.revokeObjectURL(u)
  }, 60_000)
}
