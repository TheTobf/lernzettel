import { useEffect, useMemo, useRef, useState } from 'react'
import type { Begriff } from '../begriffe'
import { fachStil } from '../components/fach'
import Icon from '../components/Icon'
import Kopf from '../components/Kopf'
import Markdown from '../components/Markdown'
import { Leer } from '../components/Teile'
import { datumKey, fachById } from '../faecher'
import { bewertung, falscheFragen, fragenPool, mische, waehleFragen, type PoolFrage } from '../fragen'
import { useAlleZettel, useBegriffe } from '../inhalte'
import { rendere, rendereInline } from '../markdown'
import { pfad } from '../router'
import { beantworte, speichereTest, useZustand } from '../speicher'
import { platz, reihenfolge } from '../zettel'

interface TestFrage extends PoolFrage {
  /** Reihenfolge der Antworten (gemischt) */
  reihe: number[]
}

interface Lauf {
  fragen: TestFrage[]
  pos: number
  /** gewählte Antwort (Index in frage.antworten) pro Frage */
  gewaehlt: (number | null)[]
  /** zählt fürs Ergebnis (nicht bei „Falsche nochmal“) */
  voll: boolean
}

function neuerLauf(fragen: PoolFrage[], voll: boolean): Lauf {
  return {
    fragen: fragen.map((f) => ({ ...f, reihe: mische(f.frage.antworten.map((_, i) => i)) })),
    pos: 0,
    gewaehlt: fragen.map(() => null),
    voll,
  }
}

function istRichtig(f: TestFrage, wahl: number | null): boolean {
  return wahl !== null && f.frage.antworten[wahl]?.richtig === true
}

const BUCHSTABEN = ['A', 'B', 'C', 'D', 'E', 'F']
/** So viele falsche Fragen kommen höchstens in eine Runde */
const HOECHSTENS = 20

interface Props {
  /** Test eines Lernzettels, Abschlusstest des Fachs oder Runde mit den zuletzt falschen Fragen */
  art: 'zettel' | 'fach' | 'falsche'
  /** Lernzettel-ID, sonst Fach-ID */
  id: string
}

export default function Test({ art, id }: Props) {
  const alle = useAlleZettel()
  const z = useZustand()
  const zettel = art === 'zettel' ? alle.find((x) => x.id === id) : undefined
  const fachId = art === 'zettel' ? zettel?.fach : id
  const fach = fachId ? fachById(fachId) : undefined
  const testId = art === 'zettel' ? id : `${art}:${id}`
  const begriffe = useBegriffe(fachId)
  const pool = useMemo(() => fragenPool(art === 'zettel' ? alle.filter((x) => x.id === id) : reihenfolge(alle, id)), [alle, art, id])
  const falscheRunde = () => waehleFragen(falscheFragen(pool, z.fragen), z.fragen, HOECHSTENS)

  const [lauf, setLauf] = useState<Lauf | null>(() => {
    if (art === 'fach') return null
    const fragen = art === 'zettel' ? pool : falscheRunde()
    return fragen.length ? neuerLauf(fragen, true) : null
  })
  const zurueckZu = art === 'zettel' ? pfad.zettel(id) : pfad.ueben(id)
  const titel = art === 'fach' ? 'Abschlusstest' : art === 'falsche' ? 'Falsche Fragen' : `Test${zettel ? `, ${platz(zettel)}` : ''}`
  const stand = z.tests[testId]
  const offenFalsch = art === 'falsche' ? falscheFragen(pool, z.fragen).length : 0

  if (!pool.length || (art === 'falsche' && !lauf)) {
    return (
      <div {...fachStil(fach)}>
        <Kopf titel={titel} zurueck={zurueckZu} />
        <div className="mx-auto max-w-2xl px-4 pt-4">
          <Leer>
            {art === 'zettel' ? 'Dieser Lernzettel hat noch keinen Test.' : !pool.length ? 'Für dieses Fach gibt es noch keine Testfragen.' : 'Gerade ist keine Frage offen, die du zuletzt falsch hattest.'}
          </Leer>
        </div>
      </div>
    )
  }

  return (
    <div {...fachStil(fach, 'pb-36', { '--zettel-schrift': z.schrift })}>
      <Kopf titel={titel} zurueck={zurueckZu} />
      <div className="mx-auto max-w-2xl px-4">
        {!lauf ? (
          <Start
            fachName={fach?.name ?? ''}
            anzahl={pool.length}
            lernzettel={new Set(pool.map((p) => p.zettel.id)).size}
            beste={stand?.beste}
            starte={(n) => setLauf(neuerLauf(waehleFragen(pool, z.fragen, n), true))}
          />
        ) : lauf.pos < lauf.fragen.length ? (
          <FrageAnsicht
            key={`${lauf.fragen[lauf.pos].key}-${lauf.pos}`}
            lauf={lauf}
            mitHerkunft={art !== 'zettel'}
            begriffe={begriffe}
            waehle={(wahl) => {
              const f = lauf.fragen[lauf.pos]
              beantworte(f.key, istRichtig(f, wahl))
              setLauf({ ...lauf, gewaehlt: lauf.gewaehlt.map((g, i) => (i === lauf.pos ? wahl : g)) })
            }}
            weiter={() => {
              const naechste = lauf.pos + 1
              if (naechste >= lauf.fragen.length && lauf.voll) {
                const richtig = lauf.fragen.filter((f, i) => istRichtig(f, lauf.gewaehlt[i])).length
                speichereTest(testId, richtig, lauf.fragen.length, datumKey(new Date()))
              }
              setLauf({ ...lauf, pos: naechste })
              window.scrollTo(0, 0)
            }}
          />
        ) : (
          <Ergebnis
            lauf={lauf}
            begriffe={begriffe}
            beste={art === 'falsche' ? undefined : stand?.beste}
            zurueckZu={zurueckZu}
            zurueckText={art === 'zettel' ? 'Zum Lernzettel' : 'Zurück zum Üben'}
            neuText={art === 'falsche' ? (offenFalsch ? `Nächste Runde (${offenFalsch} noch falsch)` : undefined) : 'Neuer Durchgang'}
            nochmal={(nurFalsche) => {
              if (nurFalsche) setLauf(neuerLauf(mische(lauf.fragen.filter((f, i) => !istRichtig(f, lauf.gewaehlt[i]))), false))
              else if (art === 'fach') setLauf(null)
              else setLauf(neuerLauf(art === 'falsche' ? falscheRunde() : pool, true))
              window.scrollTo(0, 0)
            }}
          />
        )}
      </div>
    </div>
  )
}

function Start({ fachName, anzahl, lernzettel, beste, starte }: { fachName: string; anzahl: number; lernzettel: number; beste?: number; starte: (n: number) => void }) {
  const optionen = [10, 20].filter((n) => n < anzahl)
  return (
    <section className="pt-1">
      <span className="reiter text-lg">{fachName}</span>
      <div className="karte p-4">
        <h1 className="text-[1.8rem] leading-tight font-extrabold">Wie viele Fragen?</h1>
        <p className="mt-1.5">
          Gemischt aus {lernzettel} {lernzettel === 1 ? 'Lernzettel' : 'Lernzetteln'}. Was du zuletzt falsch hattest, kommt zuerst dran.
        </p>
        {beste !== undefined && <p className="mt-2 font-bold">Bestes Ergebnis bisher: {Math.round(beste * 100)} %</p>}
        <div className="mt-5 grid grid-cols-1 gap-2.5">
          {optionen.map((n) => (
            <button key={n} type="button" onClick={() => starte(n)} className={`knopf min-h-14 ${n === optionen[0] ? 'knopf-voll' : 'knopf-rand'}`}>
              {n} Fragen
            </button>
          ))}
          <button type="button" onClick={() => starte(anzahl)} className={`knopf min-h-14 ${optionen.length ? 'knopf-rand' : 'knopf-voll'}`}>
            Alle {anzahl} Fragen
          </button>
        </div>
      </div>
    </section>
  )
}

interface FrageProps {
  lauf: Lauf
  mitHerkunft: boolean
  begriffe: Begriff[]
  waehle: (wahl: number) => void
  weiter: () => void
}

function FrageAnsicht({ lauf, mitHerkunft, begriffe, waehle, weiter }: FrageProps) {
  const f = lauf.fragen[lauf.pos]
  const wahl = lauf.gewaehlt[lauf.pos]
  const beantwortet = wahl !== null
  const fragenHtml = useMemo(() => rendere(f.frage.frage).html, [f])
  const erklaerungHtml = useMemo(() => rendere(f.frage.erklaerung).html, [f])
  const antwortenHtml = useMemo(() => f.frage.antworten.map((a) => rendereInline(a.text)), [f])
  const letzte = lauf.pos === lauf.fragen.length - 1
  const erklaerungRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Erklärung nicht hinter dem „Weiter“-Knopf verstecken
    if (beantwortet) erklaerungRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [beantwortet])

  return (
    <>
      <div className="flex gap-[2px] pt-1" role="img" aria-label={`Frage ${lauf.pos + 1} von ${lauf.fragen.length}`}>
        {lauf.fragen.map((x, i) => (
          <span key={i} className={`h-2 min-w-0 flex-1 rounded-[2px] ${lauf.gewaehlt[i] !== null ? (istRichtig(x, lauf.gewaehlt[i]) ? 'bg-gruen' : 'bg-rot') : i === lauf.pos ? 'bg-tinte' : 'bg-tinte/14'}`} />
        ))}
      </div>
      <section className="einblenden pt-3">
        <p className="mb-3 text-[0.95rem] leading-snug text-weich">
          Frage {lauf.pos + 1} von {lauf.fragen.length}
          {mitHerkunft && `, aus „${f.zettel.titel}“`}
        </p>
        <div className="font-semibold [&_.zettel]:text-[calc(1.2rem*var(--zettel-schrift,1))] [&_.zettel]:leading-normal">
          <Markdown html={fragenHtml} />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-2.5">
          {f.reihe.map((idx, i) => {
            const a = f.frage.antworten[idx]
            const richtig = beantwortet && a.richtig
            const falsch = beantwortet && !a.richtig && idx === wahl
            return (
              <button
                key={idx}
                type="button"
                disabled={beantwortet}
                onClick={() => waehle(idx)}
                className={`flex min-h-14 items-center gap-3 rounded-lg px-3 py-3 text-left ${
                  richtig
                    ? 'bg-gruen/12 shadow-[inset_0_0_0_2px_var(--gruen)]'
                    : falsch
                      ? 'bg-rot/10 shadow-[inset_0_0_0_2px_var(--rot)]'
                      : `bg-blatt shadow-[inset_0_0_0_1.5px_var(--linie)] ${beantwortet ? 'text-weich [&_.zettel]:text-weich' : 'cursor-pointer active:bg-blatt-2'}`
                }`}
              >
                <span className={`grid size-8 shrink-0 place-items-center rounded-md font-bold ${richtig ? 'bg-gruen text-auf' : falsch ? 'bg-rot text-auf' : 'bg-karton'}`}>
                  {richtig ? <Icon name="haken" label="Richtige Antwort" /> : falsch ? <Icon name="kreuz" label="Deine Antwort, falsch" /> : BUCHSTABEN[i]}
                </span>
                <span className="zettel min-w-0 flex-1 !leading-snug" dangerouslySetInnerHTML={{ __html: antwortenHtml[idx] }} />
              </button>
            )
          })}
        </div>

        {beantwortet && (
          <div ref={erklaerungRef} className="einblenden mt-5 scroll-mb-28" role="status">
            <div className={`callout ${f.frage.antworten[wahl].richtig ? 'callout-richtig' : 'callout-achtung'}`}>
              <div className="callout-titel">{f.frage.antworten[wahl].richtig ? 'Richtig' : 'Nicht richtig'}</div>
              <div className="callout-inhalt">
                <Markdown html={erklaerungHtml} begriffe={begriffe} />
              </div>
            </div>
          </div>
        )}
      </section>
      {/* außerhalb der animierten section, sonst klebt der Knopf nicht am unteren Rand */}
      {beantwortet && (
        <div className="sicher-unten fixed inset-x-0 bottom-0 z-30 bg-grund/92 px-4 pt-3 backdrop-blur-md lg:left-52">
          <button type="button" onClick={weiter} className="knopf knopf-voll mx-auto mb-1 flex min-h-14 w-full max-w-2xl">
            {letzte ? 'Zur Auswertung' : 'Weiter'}
          </button>
        </div>
      )}
    </>
  )
}

interface ErgebnisProps {
  lauf: Lauf
  begriffe: Begriff[]
  beste?: number
  zurueckZu: string
  zurueckText: string
  /** ohne Text kein Knopf für einen neuen Durchgang */
  neuText?: string
  nochmal: (nurFalsche: boolean) => void
}

function Ergebnis({ lauf, begriffe, beste, zurueckZu, zurueckText, neuText, nochmal }: ErgebnisProps) {
  const falsch = lauf.fragen.map((f, i) => ({ f, wahl: lauf.gewaehlt[i] })).filter(({ f, wahl }) => !istRichtig(f, wahl))
  const richtig = lauf.fragen.length - falsch.length
  const quote = richtig / lauf.fragen.length

  return (
    <section className="einblenden pt-3">
      <h1 className="text-[2rem] leading-tight font-extrabold">
        {richtig} von {lauf.fragen.length} richtig
      </h1>
      <div className="mt-3 flex gap-[2px]" aria-hidden="true">
        {lauf.fragen.map((f, i) => (
          <span key={i} className={`h-3 min-w-0 flex-1 rounded-[2px] ${istRichtig(f, lauf.gewaehlt[i]) ? 'bg-gruen' : 'bg-rot'}`} />
        ))}
      </div>
      <p className="mt-3">
        {Math.round(quote * 100)} %. {lauf.voll ? bewertung(quote) : falsch.length ? 'Ein paar fehlen noch.' : 'Jetzt stimmen alle.'}
      </p>
      {lauf.voll && beste !== undefined && beste > quote + 0.001 && <p className="mt-1 text-weich">Dein bestes Ergebnis: {Math.round(beste * 100)} %</p>}

      <div className="mt-5 grid grid-cols-1 gap-2.5">
        {falsch.length > 0 && (
          <button type="button" onClick={() => nochmal(true)} className="knopf knopf-voll min-h-14">
            <Icon name="wiederholen" /> {falsch.length === 1 ? 'Die falsche Frage noch einmal' : `Die ${falsch.length} falschen noch einmal`}
          </button>
        )}
        {neuText && (
          <button type="button" onClick={() => nochmal(false)} className="knopf knopf-rand min-h-14">
            {neuText}
          </button>
        )}
        <a href={zurueckZu} className="knopf knopf-rand min-h-14">
          {zurueckText}
        </a>
      </div>

      {falsch.length > 0 && (
        <div className="mt-9">
          <h2 className="mb-1 text-xl font-extrabold">Noch einmal ansehen</h2>
          <div className="trenner">
            {falsch.map(({ f, wahl }) => (
              <FalschKarte key={f.key} f={f} wahl={wahl} begriffe={begriffe} />
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

function FalschKarte({ f, wahl, begriffe }: { f: TestFrage; wahl: number | null; begriffe: Begriff[] }) {
  const html = useMemo(
    () => ({
      frage: rendere(f.frage.frage).html,
      richtig: rendereInline(f.frage.antworten.find((a) => a.richtig)?.text ?? ''),
      gewaehlt: wahl !== null ? rendereInline(f.frage.antworten[wahl].text) : '',
      erklaerung: rendere(f.frage.erklaerung).html,
    }),
    [f, wahl],
  )
  return (
    <article className="py-5">
      <div className="font-bold">
        <Markdown html={html.frage} />
      </div>
      <div className="mt-3 grid grid-cols-1 gap-1.5">
        {html.gewaehlt && (
          <div className="flex gap-2 text-rot">
            <Icon name="kreuz" label="Deine Antwort" className="mt-1" />
            <span className="zettel !text-rot" dangerouslySetInnerHTML={{ __html: html.gewaehlt }} />
          </div>
        )}
        <div className="flex gap-2 font-bold text-gruen">
          <Icon name="haken" label="Richtig ist" className="mt-1" />
          <span className="zettel !text-gruen" dangerouslySetInnerHTML={{ __html: html.richtig }} />
        </div>
      </div>
      <div className="mt-2">
        <Markdown html={html.erklaerung} begriffe={begriffe} />
      </div>
      <a href={pfad.zettel(f.zettel.id)} className="flex min-h-11 items-center gap-2 text-[0.95rem] font-semibold text-fach">
        <Icon name="lesen" /> <span className="underline underline-offset-4">Nachlesen: {f.zettel.titel}</span>
      </a>
    </article>
  )
}
