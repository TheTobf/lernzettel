import { useState } from 'react'
import { fachStil } from '../components/fach'
import Icon from '../components/Icon'
import { Leer, Titel, Umschalter } from '../components/Teile'
import ZettelZeile from '../components/ZettelZeile'
import { datumKey, type Fach } from '../faecher'
import { planFuer } from '../heute'
import { useAlleZettel } from '../inhalte'
import { klausurDatum, laufendeFaecher } from '../klausur'
import { istFrei, planText, planZettel, type PlanEinstellung, type PlanStand } from '../plan'
import { geheZu, pfad } from '../router'
import { istGelesen, setzePlan, useZustand } from '../speicher'
import { kalenderwoche, plusTage, tageZwischen, tagKurz, tagLang, tagNah, wochenKey, wochenSpanne, wochentag } from '../woche'
import { platz, wochenListe, type Zettel } from '../zettel'
import { KlausurTermin } from './FachSeite'

/** Montag zuerst, wie im Kalender */
const WOCHENTAGE = [1, 2, 3, 4, 5, 6, 0]
const KUERZEL = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa']

export default function Plan({ fach, woche }: { fach?: string; woche?: boolean }) {
  const alle = useAlleZettel()
  const z = useZustand()
  const heute = new Date()
  const laufend = laufendeFaecher(z, heute)
  const vorn = laufend.find((f) => f.id === fach) ?? laufend[0]

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-32 lg:pb-12">
      <header className="sicher-oben">
        <h1 className="pt-6 pb-4 text-3xl font-extrabold">Plan</h1>
      </header>
      <Umschalter
        label="Ansicht"
        wert={woche ? 'woche' : 'plan'}
        wahl={[
          { wert: 'plan', text: 'Bis zur Klausur' },
          { wert: 'woche', text: 'Diese Woche' },
        ]}
        setze={(w) => geheZu(w === 'woche' ? pfad.woche() : pfad.plan())}
      />
      {!laufend.length ? (
        <div className="mt-6">
          <Leer>Gerade steht keine Klausur an. Trägst du unter „Mehr“ einen neuen Termin ein, kannst du hier einen Lernplan anlegen.</Leer>
        </div>
      ) : woche ? (
        <WochenCheck laufend={laufend} alle={alle} heute={heute} />
      ) : (
        <section className="mt-6">
          <div role="tablist" aria-label="Fach" className="flex items-end gap-1 overflow-x-auto">
            {laufend.map((f) => (
              <a key={f.id} href={pfad.plan(f.id)} role="tab" aria-selected={f.id === vorn.id} {...fachStil(f, 'reiter')}>
                {laufend.length > 2 ? f.kurz : f.name}
              </a>
            ))}
          </div>
          <FachPlan key={vorn.id} fach={vorn} alle={alle} heute={heute} erster={vorn.id === laufend[0].id} />
        </section>
      )}
    </div>
  )
}

function FachPlan({ fach, alle, heute, erster }: { fach: Fach; alle: Zettel[]; heute: Date; erster: boolean }) {
  const z = useZustand()
  const tag = datumKey(heute)
  const klausur = klausurDatum(fach, z)
  const e = z.plan[fach.id]
  const plan = planFuer(fach, alle, z, heute)
  const anzahl = planZettel(alle, fach.id).length
  const [frei, setFrei] = useState<number[]>([0])
  const [alleZeigen, setAlleZeigen] = useState(false)
  const tage = klausur ? tageZwischen(tag, klausur) : 0

  return (
    <div {...fachStil(fach)}>
      <div className={`karte px-4 pt-4 pb-3 ${erster ? '' : 'rounded-tl-[0.8rem]'}`}>
        {plan ? (
          <>
            <h2 className="text-[1.6rem] leading-tight font-extrabold">{planText(plan)}</h2>
            <p className="mt-1">
              {plan.fertig} von {plan.gesamt} Lernzetteln geschafft, noch {tage} {tage === 1 ? 'Tag' : 'Tage'} bis zur Klausur.
              {plan.hinterher > 0 && ' Der Rest ist ab heute neu verteilt.'}
            </p>
          </>
        ) : (
          <>
            <h2 className="text-[1.6rem] leading-tight font-extrabold">{klausur && tage > 0 ? `${anzahl} Lernzettel in ${tage} Tagen` : 'Lernplan'}</h2>
            <p className="mt-1">{klausur && tage > 0 ? 'Der Plan verteilt sie auf deine Lerntage und lässt am Ende Zeit zum Wiederholen.' : 'Dafür braucht es einen Klausurtermin in der Zukunft.'}</p>
          </>
        )}
        <KlausurTermin fach={fach} />
      </div>

      {klausur && tage > 0 && !anzahl && (
        <div className="mt-4">
          <Leer>Sobald es Lernzettel für dieses Fach gibt, kannst du hier den Plan anlegen.</Leer>
        </div>
      )}

      {klausur && tage > 0 && anzahl > 0 && !e && (
        <div className="mt-5">
          <h3 className="mb-2 font-bold">An welchen Tagen lernst du nicht?</h3>
          <Wochentage frei={frei} setze={setFrei} />
          <button type="button" onClick={() => setzePlan(fach.id, { start: tag, wochentage: frei, tage: [] })} className="knopf knopf-voll mt-4 min-h-14 w-full">
            Lernplan anlegen
          </button>
        </div>
      )}

      {plan && e && (
        <>
          <Titel>Als Nächstes</Titel>
          {plan.offen.length ? (
            <div className="trenner">
              {(alleZeigen ? plan.offen : plan.offen.slice(0, 5)).map(({ zettel, datum }) => (
                <a key={zettel.id} href={pfad.zettel(zettel.id)} className="flex min-h-14 items-center gap-3 rounded-lg py-2.5 active:bg-blatt-2">
                  <span className={`w-[4.6rem] shrink-0 font-bold ${datum <= tag ? 'text-fach' : 'text-weich'}`}>{tagNah(datum, tag)}</span>
                  <span className="min-w-0 flex-1 leading-snug">
                    <span className="font-bold">{zettel.titel}</span>
                    <span className="block text-[0.95rem] text-weich">{platz(zettel)}</span>
                  </span>
                  <Icon name="weiter" className="text-weich" />
                </a>
              ))}
            </div>
          ) : (
            <p className="text-weich">Alle Lernzettel sind geschafft. Jetzt helfen der Abschlusstest, die falschen Fragen und Lückentexte.</p>
          )}
          {plan.offen.length > 5 && (
            <button type="button" onClick={() => setAlleZeigen(!alleZeigen)} className="mt-1 min-h-11 font-semibold text-fach underline underline-offset-4">
              {alleZeigen ? 'Weniger zeigen' : `Alle ${plan.offen.length} zeigen`}
            </button>
          )}

          <Titel>Deine Tage</Titel>
          <Kalender tag={tag} klausur={klausur!} plan={plan} e={e} schalte={(t) => setzePlan(fach.id, { ...e, tage: e.tage.includes(t) ? e.tage.filter((x) => x !== t) : [...e.tage, t] })} />

          <h3 className="mt-6 mb-2 font-bold">Jede Woche frei</h3>
          <Wochentage frei={e.wochentage} setze={(w) => setzePlan(fach.id, { ...e, wochentage: w })} />
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            <button type="button" onClick={() => setzePlan(fach.id, { ...e, start: tag })} className="knopf knopf-rand">
              Ab heute neu planen
            </button>
            <button type="button" onClick={() => confirm('Lernplan löschen? Was du schon gelesen hast, bleibt gespeichert.') && setzePlan(fach.id, null)} className="knopf text-weich">
              Lernplan löschen
            </button>
          </div>
        </>
      )}
    </div>
  )
}

function Wochentage({ frei, setze }: { frei: number[]; setze: (w: number[]) => void }) {
  return (
    <div className="grid grid-cols-7 gap-1.5" role="group" aria-label="Freie Wochentage">
      {WOCHENTAGE.map((w) => (
        <button
          key={w}
          type="button"
          aria-pressed={frei.includes(w)}
          onClick={() => setze(frei.includes(w) ? frei.filter((x) => x !== w) : [...frei, w])}
          className={`grid min-h-12 place-items-center rounded-lg font-semibold ${frei.includes(w) ? 'bg-tinte text-grund' : 'knopf-rand'}`}
        >
          {KUERZEL[w]}
        </button>
      ))}
    </div>
  )
}

/** Wochenraster bis zur Klausur. Tippen macht einen Tag frei oder wieder zum Lerntag. */
function Kalender({ tag, klausur, plan, e, schalte }: { tag: string; klausur: string; plan: PlanStand; e: PlanEinstellung; schalte: (tag: string) => void }) {
  const montag = plusTage(tag, -((wochentag(tag) + 6) % 7))
  const zellen = Array.from({ length: Math.ceil((tageZwischen(montag, klausur) + 1) / 7) * 7 }, (_, i) => plusTage(montag, i))
  return (
    <>
      <div className="grid grid-cols-7 gap-1 text-center">
        {WOCHENTAGE.map((w) => (
          <span key={w} className="pb-0.5 text-sm text-weich">
            {KUERZEL[w]}
          </span>
        ))}
        {zellen.map((t) => {
          if (t < tag || t > klausur) return <span key={t} />
          const nr = Number(t.slice(8))
          const zahl = nr === 1 || t === tag ? `${nr}.${Number(t.slice(5, 7))}.` : nr
          if (t === klausur) {
            return (
              <span key={t} className="grid min-h-12 place-items-center rounded-lg bg-tinte text-sm leading-tight font-bold text-grund" aria-label={`${tagLang(t)}, Klausur`}>
                <Icon name="ziel" className="text-lg" />
                {zahl}
              </span>
            )
          }
          const frei = istFrei(t, e)
          const dran = plan.offen.filter((o) => o.datum === t)
          const fest = e.wochentage.includes(wochentag(t))
          return (
            <button
              key={t}
              type="button"
              disabled={fest}
              onClick={() => schalte(t)}
              aria-label={`${tagKurz(t)} ${frei ? 'frei' : dran.length ? `${dran.length} Lernzettel` : plan.wiederholenAb && t >= plan.wiederholenAb ? 'Wiederholen' : 'Lerntag'}`}
              className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg text-[0.95rem] ${t === tag ? 'outline-2 outline-tinte' : ''} ${
                frei ? 'text-weich line-through decoration-1 opacity-60' : dran.length ? 'bg-karton font-bold' : 'bg-blatt'
              }`}
            >
              {zahl}
              <span className="flex h-1.5 gap-0.5">
                {dran.slice(0, 4).map((o) => (
                  <span key={o.zettel.id} className="size-1.5 rounded-full bg-fach" />
                ))}
                {!dran.length && !frei && plan.wiederholenAb && t >= plan.wiederholenAb && <span className="h-1.5 w-4 rounded-full border-[1.5px] border-fach" />}
              </span>
            </button>
          )
        })}
      </div>
      <p className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.95rem] text-weich">
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-fach" /> Lernzettel
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-4 rounded-full border-[1.5px] border-fach" /> Wiederholen
        </span>
        <span>Tippe auf einen Tag, um ihn frei zu nehmen.</span>
      </p>
    </>
  )
}

function WochenCheck({ laufend, alle, heute }: { laufend: Fach[]; alle: Zettel[]; heute: Date }) {
  const z = useZustand()
  const woche = wochenKey(heute)
  const listen = laufend.map((f) => ({ fach: f, liste: wochenListe(alle, f.id, heute) }))
  const alles = listen.flatMap((l) => l.liste)
  const fertig = alles.filter((x) => istGelesen(z, x.id, woche)).length
  const verlauf = Array.from({ length: 8 }, (_, i) => {
    const d = new Date(heute)
    d.setDate(d.getDate() - 7 * (7 - i))
    const key = wochenKey(d)
    return { key, kw: kalenderwoche(d), anzahl: Object.values(z.gelesen).filter((w) => w.includes(key)).length }
  })
  const max = Math.max(1, ...verlauf.map((v) => v.anzahl))

  return (
    <>
      <h2 className="mt-6 text-2xl leading-tight font-extrabold">
        {!alles.length ? 'Noch nichts abzuhaken' : fertig >= alles.length ? 'Alles für diese Woche geschafft' : `Noch ${alles.length - fertig} von ${alles.length} für diese Woche`}
      </h2>
      <p className="mt-1 text-weich">
        Kalenderwoche {kalenderwoche(heute)}, {wochenSpanne(heute)} Einmal pro Woche alles durchgehen, dann sitzt es zur Klausur.
      </p>
      {listen.map(({ fach, liste }) => (
        <section key={fach.id} {...fachStil(fach, 'mt-6')}>
          <h3 className="font-schrift text-lg">{fach.name}</h3>
          {liste.length ? (
            <div className="trenner">
              {liste.map((x) => (
                <ZettelZeile key={x.id} zettel={x} abhaken />
              ))}
            </div>
          ) : (
            <p className="mt-1 text-weich">Noch keine Lernzettel.</p>
          )}
        </section>
      ))}

      {verlauf.some((v) => v.anzahl > 0) && (
        <section className="mt-9">
          <h2 className="mb-3 font-bold">Durchgearbeitete Lernzettel pro Woche</h2>
          <div className="flex items-end gap-2" role="img" aria-label={verlauf.map((v) => `Woche ${v.kw}: ${v.anzahl}`).join(', ')}>
            {verlauf.map((v) => (
              <div key={v.key} className="flex flex-1 flex-col items-center">
                <span className="h-6 text-[0.95rem] font-bold">{v.anzahl || ''}</span>
                <span className={`w-full max-w-10 rounded-t-[4px] ${v.key === woche ? 'bg-tinte' : 'bg-tinte/35'}`} style={{ height: `${v.anzahl ? Math.max(6, (v.anzahl / max) * 72) : 2}px` }} />
                <span className="mt-1 text-sm text-weich">{v.kw}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
