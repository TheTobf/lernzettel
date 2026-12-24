import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import BodenFenster from '../components/BodenFenster'
import { fachStil } from '../components/fach'
import Icon from '../components/Icon'
import Kopf from '../components/Kopf'
import Markdown from '../components/Markdown'
import { fachById } from '../faecher'
import { leseFragen } from '../fragen'
import { zeigeHinweis } from '../hinweis'
import { useAlleZettel, useBegriffe } from '../inhalte'
import { rendere, type Abschnitt } from '../markdown'
import { geheZu, pfad } from '../router'
import {
  aufgabenKey,
  aufgabenStand,
  hakenKey,
  istGelesen,
  leseposition,
  loescheEigenen,
  merkePosition,
  merkeZuletzt,
  setzeAufgabe,
  setzeGelesen,
  setzeHaken,
  setzeSchrift,
  useZustand,
  zuletztGelesen,
  type AufgabenStatus,
} from '../speicher'
import { datumLang, kwLabel, tageBis, wochenKey } from '../woche'
import { alsMarkdown, dateiname, lesezeit, platz, reihenfolge } from '../zettel'

function springe(marke: string, weich = true) {
  const el = document.getElementById(marke)
  if (!el) return
  el.scrollIntoView({ behavior: weich ? 'smooth' : 'auto', block: 'start' })
  el.classList.remove('aufleuchten')
  void el.offsetWidth
  el.classList.add('aufleuchten')
}

interface Props {
  id: string
  /** an der letzten Leseposition öffnen */
  weiter?: boolean
  /** Überschrift oder Kasten, zu dem gesprungen wird (aus Suche und „Alles Wichtige“) */
  marke?: string
}

export default function Leser({ id, weiter, marke }: Props) {
  const alle = useAlleZettel()
  const z = useZustand()
  const zettel = alle.find((x) => x.id === id)
  const gerendert = useMemo(() => (zettel ? rendere(zettel.inhalt) : null), [zettel])
  const anzahlFragen = useMemo(() => (zettel ? leseFragen(zettel.inhalt).fragen.length : 0), [zettel])
  const begriffe = useBegriffe(zettel?.fach)
  const [inhaltOffen, setInhaltOffen] = useState(false)
  const [vorher] = useState(() => leseposition(id))
  const [gesprungen, setGesprungen] = useState(false)
  const textRef = useRef<HTMLDivElement>(null)
  const { fortschritt, aktuell } = useLesen(id, gerendert?.abschnitte, textRef)

  useEffect(() => {
    if (zettel) merkeZuletzt(zettel.id)
  }, [zettel])

  // Nach dem ersten Zeichnen zur gesuchten Stelle (nach App.tsx, das neue Seiten oben beginnen lässt)
  useLayoutEffect(() => {
    const ziel = marke ?? (weiter ? vorher?.h : undefined)
    if (!ziel) return
    const t = setTimeout(() => {
      springe(ziel, false)
      setGesprungen(true)
    }, 60)
    return () => clearTimeout(t)
  }, [marke, weiter, vorher])

  if (!zettel || !gerendert) {
    return (
      <div className="mx-auto max-w-2xl p-6">
        <p className="mb-4">Diesen Lernzettel gibt es nicht mehr.</p>
        <a href={pfad.start()} className="knopf knopf-rand">
          Zur Übersicht
        </a>
      </div>
    )
  }

  const fach = fachById(zettel.fach)
  const heute = new Date()
  const woche = wochenKey(heute)
  const fertig = istGelesen(z, zettel.id, woche)
  const zuletzt = zuletztGelesen(z, zettel.id)
  const haken = z.haken[hakenKey(woche, zettel.id)] ?? []
  const test = z.tests[zettel.id]
  const istBlatt = zettel.typ === 'blatt'
  const staende: Record<number, AufgabenStatus> = {}
  for (let i = 0; i < gerendert.aufgaben; i++) {
    const st = z.aufgaben[aufgabenKey(zettel.id, i)]
    if (st) staende[i] = st
  }
  const stand = aufgabenStand(z, zettel.id, gerendert.aufgaben)
  const terminTage = zettel.termin ? tageBis(heute, zettel.termin) : undefined
  const folge = reihenfolge(alle, zettel.fach)
  const pos = folge.findIndex((x) => x.id === zettel.id)
  const davor = pos > 0 ? folge[pos - 1] : undefined
  const danach = pos >= 0 && pos < folge.length - 1 ? folge[pos + 1] : undefined

  function hake(nr: number, an: boolean) {
    setzeHaken(zettel!.id, woche, nr, an)
    const anzahl = new Set(an ? [...haken, nr] : haken.filter((n) => n !== nr)).size
    if (an && gerendert!.haken > 0 && anzahl >= gerendert!.haken && !fertig) {
      setzeGelesen(zettel!.id, woche, true)
      zeigeHinweis('Checkliste komplett, für diese Woche abgehakt')
    }
  }

  function teilen() {
    const datei = new File([alsMarkdown(zettel!)], dateiname(zettel!), { type: 'text/markdown' })
    if (navigator.canShare?.({ files: [datei] })) {
      navigator.share({ files: [datei], title: zettel!.titel }).catch(() => {})
      return
    }
    const url = URL.createObjectURL(datei)
    const a = document.createElement('a')
    a.href = url
    a.download = datei.name
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  function loeschen() {
    if (!confirm(`„${zettel!.titel}“ von diesem Gerät löschen?`)) return
    loescheEigenen(zettel!.id)
    geheZu(pfad.fach(zettel!.fach))
  }

  const inhaltsListe = (
    <ol className="-mx-2">
      {gerendert.abschnitte.map((a) => (
        <li key={a.id}>
          <button
            type="button"
            aria-current={aktuell === a.id || undefined}
            onClick={() => {
              setInhaltOffen(false)
              springe(a.id)
            }}
            className={`flex min-h-11 w-full items-center rounded-lg px-2 py-1.5 text-left leading-snug ${aktuell === a.id ? 'bg-karton font-bold' : ''}`}
          >
            {a.text}
          </button>
        </li>
      ))}
      {anzahlFragen > 0 && (
        <li>
          <button type="button" onClick={() => { setInhaltOffen(false); springe('zum-test') }} className="flex min-h-11 w-full items-center rounded-lg px-2 text-left font-bold text-fach">
            Test
          </button>
        </li>
      )}
    </ol>
  )

  return (
    <div {...fachStil(fach, 'min-h-dvh bg-lese pb-28', { '--zettel-schrift': z.schrift, '--grund': 'var(--lese)' })}>
      <Kopf
        titel={<span className="text-base font-semibold text-weich">{platz(zettel)}</span>}
        zurueck={pfad.fach(zettel.fach)}
        rechts={fertig && <Icon name="loesung" label="Diese Woche durchgearbeitet" className="mr-2 text-2xl text-gruen" />}
      />
      <div className="fixed top-[calc(env(safe-area-inset-top)+3.4rem)] left-0 z-30 h-[3px] bg-fach lg:left-52" style={{ width: `calc(${fortschritt} * (100% - var(--rand, 0px)))` }} />

      <div className="mx-auto max-w-2xl px-4 xl:grid xl:max-w-5xl xl:grid-cols-[minmax(0,42rem)_1fr] xl:gap-12">
        <article className="min-w-0">
          <header className="pt-3 pb-5">
            <a href={pfad.fach(zettel.fach)} className="reiter">
              {fach?.name}
            </a>
            <div className="karte p-4">
              <h1 className="text-[1.65rem] leading-[1.15] font-extrabold">{zettel.titel}</h1>
              {zettel.kurz && <p className="mt-2 leading-snug">{zettel.kurz}</p>}
              <p className="mt-2.5 text-[0.95rem] leading-snug opacity-85">
                {[
                  zettel.termin && `Übung ${terminTage === 0 ? 'heute' : terminTage === 1 ? 'morgen' : `am ${datumLang(zettel.termin)}`}`,
                  !istBlatt && `etwa ${lesezeit(zettel)} Minuten`,
                  gerendert.aufgaben > 0 && `${stand.gerechnet} von ${gerendert.aufgaben} Aufgaben gerechnet`,
                  zettel.lokal && 'nur auf diesem Gerät',
                  !fertig && zuletzt && `zuletzt in ${kwLabel(zuletzt)}`,
                  zettel.datum && !istBlatt && `Stand ${datumLang(zettel.datum)}`,
                ]
                  .filter(Boolean)
                  .join(', ')}
              </p>
            </div>
            {vorher && !gesprungen && !marke && fortschritt < 0.03 && (
              <button type="button" onClick={() => { springe(vorher.h); setGesprungen(true) }} className="knopf knopf-rand mt-3 w-full justify-between">
                <span className="truncate">Weiter bei „{vorher.text}“</span>
                <Icon name="runter" />
              </button>
            )}
          </header>

          {istBlatt && stand.gerechnet === 0 && (
            <p className="mb-5 rounded-lg bg-blatt p-4 leading-snug">
              Rechne die Aufgaben vor der Übung auf Papier und tippe jeweils auf <b>Gerechnet</b>. In der Übung vergleichst du und markierst <b>Stimmt</b> oder <b>Falsch</b>. Tipp und Lösungsvorschlag sind zugeklappt.
            </p>
          )}

          <div ref={textRef}>
            <Markdown html={gerendert.html} haken={haken} onHaken={hake} begriffe={begriffe} aufgaben={staende} onAufgabe={(nr, st) => setzeAufgabe(zettel.id, nr, st)} />
          </div>

          <section id="zum-test" className="mt-12 scroll-mt-20">
            <h2 className="text-xl font-extrabold">{istBlatt ? `Dein Stand bei Übungsblatt ${zettel.uebung}` : 'Zum Abschluss'}</h2>
            {istBlatt && (
              <p className="mt-2">
                {stand.gerechnet} von {gerendert.aufgaben} gerechnet, {stand.richtig} stimmen, {stand.verglichen - stand.richtig} falsch.
              </p>
            )}
            <div className="mt-3 grid grid-cols-1 gap-2.5">
              {anzahlFragen > 0 && (
                <a href={pfad.test(zettel.id)} className="knopf knopf-voll min-h-14 justify-between">
                  <span>{test ? 'Test wiederholen' : 'Test machen'}</span>
                  <span className="text-[0.95rem] font-normal">{test ? `bestes Ergebnis ${Math.round(test.beste * 100)} %` : `${anzahlFragen} Fragen`}</span>
                </a>
              )}
              {!istBlatt && (
                <button
                  type="button"
                  aria-pressed={fertig}
                  onClick={() => {
                    setzeGelesen(zettel.id, woche, !fertig)
                    if (!fertig) {
                      merkePosition(zettel.id, null)
                      zeigeHinweis('Für diese Woche abgehakt')
                    }
                  }}
                  className={`knopf min-h-14 ${fertig ? 'bg-gruen text-auf' : 'knopf-rand'}`}
                >
                  <Icon name="haken" />
                  {fertig ? 'Diese Woche durchgearbeitet' : 'Als durchgearbeitet abhaken'}
                </button>
              )}
              {danach && (
                <a href={pfad.zettel(danach.id)} className="knopf knopf-rand min-h-16 justify-between py-2 text-left">
                  <span className="min-w-0">
                    <span className="block text-[0.95rem] font-normal text-weich">Weiter mit {platz(danach)}</span>
                    <span className="block leading-snug">{danach.titel}</span>
                  </span>
                  <Icon name="weiter" />
                </a>
              )}
              {davor && (
                <a href={pfad.zettel(davor.id)} className="flex min-h-11 items-center gap-1.5 text-[0.95rem] text-weich">
                  <Icon name="zurueck" /> <span className="truncate">Davor: {davor.titel}</span>
                </a>
              )}
            </div>
          </section>

          {zettel.lokal && (
            <section className="mt-6 grid grid-cols-3 gap-2 text-[0.95rem]">
              <a href={pfad.neu(zettel.id)} className="knopf knopf-rand px-2">
                <Icon name="bearbeiten" /> Ändern
              </a>
              <button type="button" onClick={teilen} className="knopf knopf-rand px-2">
                <Icon name="teilen" /> Teilen
              </button>
              <button type="button" onClick={loeschen} className="knopf knopf-rand px-2 text-rot">
                <Icon name="loeschen" /> Löschen
              </button>
            </section>
          )}
        </article>

        {gerendert.abschnitte.length > 2 && (
          <aside className="hidden xl:block">
            <div className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto pt-3 text-[0.95rem]">
              <h2 className="mb-2 font-bold">Inhalt</h2>
              {inhaltsListe}
            </div>
          </aside>
        )}
      </div>

      <button
        type="button"
        onClick={() => setInhaltOffen(true)}
        className="knopf fixed right-4 bottom-[calc(env(safe-area-inset-bottom)+1rem)] z-30 rounded-full bg-tinte text-lese shadow-lg xl:hidden"
      >
        <Icon name="inhalt" /> Inhalt
      </button>
      {inhaltOffen && (
        <BodenFenster titel="Inhalt" schliessen={() => setInhaltOffen(false)}>
          <div className="mb-3 flex items-center justify-between gap-3">
            <span>Schriftgröße {Math.round(z.schrift * 100)} %</span>
            <span className="flex gap-2">
              <button type="button" className="knopf knopf-rand w-14 px-0" onClick={() => setzeSchrift(z.schrift - 0.1)} aria-label="Schrift kleiner">
                A−
              </button>
              <button type="button" className="knopf knopf-rand w-14 px-0 text-xl" onClick={() => setzeSchrift(z.schrift + 0.1)} aria-label="Schrift größer">
                A+
              </button>
            </span>
          </div>
          {inhaltsListe}
        </BodenFenster>
      )}
    </div>
  )
}

/** Lesefortschritt (0 … 1) und aktueller Abschnitt; merkt sich dabei die Position für das nächste Mal. */
function useLesen(id: string, abschnitte: Abschnitt[] | undefined, textRef: React.RefObject<HTMLDivElement | null>) {
  const [fortschritt, setFortschritt] = useState(0)
  const [aktuell, setAktuell] = useState<string>()
  useEffect(() => {
    let rahmen = 0
    let speichern: ReturnType<typeof setTimeout> | undefined
    const messen = () => {
      const text = textRef.current?.getBoundingClientRect()
      if (!text) return
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.5 - text.top) / text.height))
      const gelesen = window.scrollY < 40 ? 0 : p
      let hier: Abschnitt | undefined
      for (const a of abschnitte ?? []) if ((document.getElementById(a.id)?.getBoundingClientRect().top ?? Infinity) < 160) hier = a
      setFortschritt(gelesen)
      setAktuell(hier?.id)
      clearTimeout(speichern)
      speichern = setTimeout(() => {
        if (gelesen >= 0.97) merkePosition(id, null)
        else if (hier && hier !== abschnitte?.[0]) merkePosition(id, { h: hier.id, text: hier.text, p: Math.round(gelesen * 100) / 100, zeit: Date.now() })
      }, 700)
    }
    const beiScroll = () => {
      cancelAnimationFrame(rahmen)
      rahmen = requestAnimationFrame(messen)
    }
    window.addEventListener('scroll', beiScroll, { passive: true })
    window.addEventListener('resize', beiScroll)
    return () => {
      cancelAnimationFrame(rahmen)
      clearTimeout(speichern)
      window.removeEventListener('scroll', beiScroll)
      window.removeEventListener('resize', beiScroll)
    }
  }, [id, abschnitte, textRef])
  return { fortschritt, aktuell }
}
