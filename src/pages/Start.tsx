import { useMemo, useState } from 'react'
import { fachStil } from '../components/fach'
import Icon from '../components/Icon'
import Tagesstreifen from '../components/Tagesstreifen'
import { Kaertchen, Segmente, Titel, Zeile } from '../components/Teile'
import { segmentStand } from '../components/ZettelZeile'
import { datumKey, type Fach } from '../faecher'
import { heuteDran, planFuer } from '../heute'
import { LUECKEN, useAlleZettel } from '../inhalte'
import { geschaffteFaecher, klausurDatum, laufendeFaecher } from '../klausur'
import { planText, planZettel } from '../plan'
import { pfad } from '../router'
import { useZustand } from '../speicher'
import { datumLang, tageZwischen, tagLang } from '../woche'
import type { Zettel } from '../zettel'

export function countdown(tage: number): string {
  if (tage < 0) return 'Die Klausur ist vorbei'
  if (tage === 0) return 'Heute ist Klausur'
  if (tage === 1) return 'Morgen ist Klausur'
  return `Noch ${tage} Tage bis zur Klausur`
}

export default function Start() {
  const alle = useAlleZettel()
  const z = useZustand()
  const tag = datumKey(new Date())
  const heute = useMemo(() => new Date(), [tag])
  const laufend = laufendeFaecher(z, heute)
  const geschafft = geschaffteFaecher(z, heute)
  const [wahl, setWahl] = useState<string>()
  const vorn = laufend.find((f) => f.id === wahl) ?? laufend[0]
  const schritte = useMemo(() => heuteDran(alle, z, LUECKEN, heute), [alle, z, heute])
  const offen = schritte.filter((s) => !s.fertig).length

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-32 lg:max-w-5xl lg:pb-12">
      <header className="sicher-oben">
        <h1 className="pt-5 pb-3 text-weich">{tagLang(tag)}</h1>
      </header>
      <div className="lg:grid lg:grid-cols-[1.15fr_1fr] lg:gap-10">
        <div>
          {vorn && <KlausurKarte laufend={laufend} fach={vorn} waehle={setWahl} alle={alle} heute={heute} />}

          <Titel>{schritte.length && !offen ? 'Für heute geschafft' : 'Heute dran'}</Titel>
          {schritte.length ? (
            <div className="trenner">
              {schritte.map((s) => (
                <Zeile key={s.id} href={s.href} links={<Kaertchen icon={s.icon} fach={s.fach} erledigt={s.fertig} />} titel={s.titel} text={`${s.fach.kurz}: ${s.text}`} erledigt={s.fertig} />
              ))}
            </div>
          ) : (
            <p className="text-weich">{laufend.length ? 'Heute ist lernfrei. Wenn du trotzdem magst, findest du unter „Üben“ Lückentexte und Tests.' : 'Gerade steht keine Klausur an.'}</p>
          )}
        </div>

        <div>
          {laufend.length > 0 && <Titel>Fächer</Titel>}
          <div className="trenner">
            {laufend.map((f) => (
              <FachZeile key={f.id} fach={f} alle={alle} />
            ))}
          </div>

          {geschafft.length > 0 && (
            <section className="mt-6">
              <h2 className="font-bold text-weich">Geschafft</h2>
              {geschafft.map((f) => {
                const datum = klausurDatum(f, z)
                return (
                  <a key={f.id} href={pfad.fach(f.id)} className="flex min-h-12 items-center gap-2.5 rounded-lg py-1.5 active:bg-blatt-2">
                    <Icon name="haken" className="text-gruen" />
                    <span className="min-w-0 flex-1 leading-snug">
                      {f.name}
                      {datum && <span className="text-weich">, geschrieben am {datumLang(datum)}</span>}
                    </span>
                  </a>
                )
              })}
            </section>
          )}
        </div>
      </div>
    </div>
  )
}

/** Die Karteikarte der Klausur; weitere Fächer stehen als Reiter dahinter. */
function KlausurKarte({ laufend, fach, waehle, alle, heute }: { laufend: Fach[]; fach: Fach; waehle: (id: string) => void; alle: Zettel[]; heute: Date }) {
  const z = useZustand()
  const tag = datumKey(heute)
  const datum = klausurDatum(fach, z)
  const plan = planFuer(fach, alle, z, heute)
  const tage = datum ? tageZwischen(tag, datum) : undefined
  return (
    <section {...fachStil(fach)}>
      <div role="tablist" aria-label="Klausuren" className="flex items-end gap-1 overflow-x-auto">
        {laufend.map((f) => (
          <button key={f.id} type="button" role="tab" aria-selected={f.id === fach.id} onClick={() => waehle(f.id)} {...fachStil(f, 'reiter cursor-pointer')}>
            {laufend.length > 2 ? f.kurz : f.name}
          </button>
        ))}
      </div>
      <a href={pfad.plan(fach.id)} role="tabpanel" className={`karte block p-4 pt-5 ${fach.id === laufend[0].id ? '' : 'rounded-tl-[0.8rem]'}`}>
        <h2 className="text-[1.8rem] leading-[1.1] font-extrabold">{tage === undefined ? 'Noch kein Klausurtermin' : countdown(tage)}</h2>
        <p className="mt-1.5">{datum ? tagLang(datum) : 'Tippe hier, um ihn einzutragen.'}</p>
        {datum && tage! > 0 && (
          <>
            <div className="mt-4">
              <Tagesstreifen heute={tag} klausur={datum} plan={plan} einstellung={z.plan[fach.id]} />
            </div>
            <p className="mt-2.5 flex items-center justify-between gap-3 font-bold">
              {plan ? (
                <span>
                  {planText(plan)}
                  <span className="font-normal">, {plan.fertig} von {plan.gesamt} Lernzetteln geschafft</span>
                </span>
              ) : (
                <span>Lernplan anlegen</span>
              )}
              <Icon name="weiter" />
            </p>
          </>
        )}
      </a>
    </section>
  )
}

function FachZeile({ fach, alle }: { fach: Fach; alle: Zettel[] }) {
  const z = useZustand()
  const staende = planZettel(alle, fach.id).map((x) => segmentStand(z, x))
  const gelesen = staende.filter((s) => s !== 'offen').length
  return (
    <a href={pfad.fach(fach.id)} {...fachStil(fach, 'flex items-center gap-3 rounded-lg py-3.5 active:bg-blatt-2')}>
      <Kaertchen icon={fach.zeichen} fach={fach} />
      <span className="min-w-0 flex-1">
        <span className="block font-bold">{fach.name}</span>
        <span className="mt-0.5 mb-2 block text-[0.95rem] text-weich">{staende.length ? `${gelesen} von ${staende.length} Lernzetteln gelesen` : 'Noch keine Lernzettel'}</span>
        {staende.length > 0 && <Segmente staende={staende} />}
      </span>
      <Icon name="weiter" className="text-weich" />
    </a>
  )
}
