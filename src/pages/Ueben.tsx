import { useMemo, useState } from 'react'
import { fachStil } from '../components/fach'
import Karteikasten from '../components/Karteikasten'
import { Kaertchen, Leer, Titel, Zeile } from '../components/Teile'
import { datumKey, FAECHER, fachById, type Fach } from '../faecher'
import { BESTANDEN, falscheFragen, fragenPool, leseFragen } from '../fragen'
import { LUECKEN, useAlleZettel, useBegriffe } from '../inhalte'
import { laufendeFaecher } from '../klausur'
import { kastenStand } from '../luecken'
import { pfad } from '../router'
import { useZustand } from '../speicher'
import { platz, reihenfolge, type Zettel } from '../zettel'

export default function Ueben({ fach: id }: { fach?: string }) {
  const alle = useAlleZettel()
  const z = useZustand()
  const laufend = laufendeFaecher(z, new Date())
  const gewaehlt = id ? fachById(id) : undefined
  const reiter = gewaehlt && !laufend.includes(gewaehlt) ? [...laufend, gewaehlt] : laufend
  const fach = gewaehlt ?? laufend[0]
  const andere = FAECHER.filter((f) => !reiter.includes(f) && alle.some((x) => x.fach === f.id))

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-32 lg:pb-12">
      <header className="sicher-oben">
        <h1 className="pt-6 pb-4 text-3xl font-extrabold">Üben</h1>
      </header>
      {fach ? (
        <>
          <div role="tablist" aria-label="Fach" className="flex items-end gap-1 overflow-x-auto">
            {reiter.map((f) => (
              <a key={f.id} href={pfad.ueben(f.id)} role="tab" aria-selected={f.id === fach.id} {...fachStil(f, 'reiter')}>
                {reiter.length > 2 ? f.kurz : f.name}
              </a>
            ))}
          </div>
          <FachUeben key={fach.id} fach={fach} alle={alle} erster={fach.id === reiter[0].id} />
        </>
      ) : (
        <Leer>Gerade steht keine Klausur an. Unten kannst du trotzdem alles wiederholen.</Leer>
      )}

      {andere.length > 0 && (
        <>
          <Titel>Andere Fächer</Titel>
          <div className="trenner">
            {andere.map((f) => (
              <Zeile key={f.id} href={pfad.ueben(f.id)} links={<Kaertchen icon={f.zeichen} fach={f} />} titel={f.name} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function FachUeben({ fach, alle, erster }: { fach: Fach; alle: Zettel[]; erster: boolean }) {
  const z = useZustand()
  const begriffe = useBegriffe(fach.id)
  const [alleTests, setAlleTests] = useState(false)
  const tag = datumKey(new Date())
  const zettel = useMemo(() => reihenfolge(alle, fach.id), [alle, fach.id])
  const pool = useMemo(() => fragenPool(zettel), [zettel])
  const saetze = useMemo(() => (LUECKEN[fach.id]?.themen ?? []).flatMap((t) => t.saetze), [fach.id])
  const kasten = kastenStand(saetze, z.luecken, tag)
  const falsch = falscheFragen(pool, z.fragen).length
  const abschluss = z.tests[`fach:${fach.id}`]
  const tests = zettel.filter((x) => leseFragen(x.inhalt).fragen.length)
  // Was noch nicht sitzt, steht oben; danach in Lese-Reihenfolge
  const sortiert = [...tests].sort((a, b) => Number((z.tests[a.id]?.beste ?? 0) >= BESTANDEN) - Number((z.tests[b.id]?.beste ?? 0) >= BESTANDEN))

  return (
    <div {...fachStil(fach)}>
      <section className={`karte p-4 ${erster ? '' : 'rounded-tl-[0.8rem]'}`}>
        {saetze.length ? (
          <>
            <h2 className="text-[1.6rem] leading-tight font-extrabold">Lückentexte</h2>
            <p className="mt-1 mb-4">
              {kasten.faellig ? `${kasten.faellig} ${kasten.faellig === 1 ? 'Satz ist' : 'Sätze sind'} heute wieder dran` : kasten.neu === kasten.gesamt ? `${kasten.gesamt} Sätze mit Fachbegriffen` : 'Heute ist nichts fällig'}
              {kasten.neu > 0 && kasten.neu < kasten.gesamt && `, ${kasten.neu} sind noch neu`}.
            </p>
            <Karteikasten stand={kasten} />
            <a href={pfad.luecken(fach.id)} className="knopf knopf-voll mt-4 min-h-14 w-full">
              Lückentexte üben
            </a>
          </>
        ) : (
          <>
            <h2 className="text-[1.6rem] leading-tight font-extrabold">{fach.name}</h2>
            <p className="mt-1">{pool.length ? `${pool.length} Testfragen zum Wiederholen.` : 'Hier gibt es noch nichts zum Üben.'}</p>
          </>
        )}
      </section>

      {pool.length > 0 && (
        <>
          <Titel>Testfragen</Titel>
          <div className="trenner">
            {falsch > 0 && (
              <Zeile href={pfad.falsche(fach.id)} links={<Kaertchen icon="wiederholen" fach={fach} />} titel="Falsche Fragen wiederholen" text={`${falsch} ${falsch === 1 ? 'Frage war' : 'Fragen waren'} zuletzt falsch`} />
            )}
            <Zeile
              href={pfad.abschluss(fach.id)}
              links={<Kaertchen icon="ziel" fach={fach} />}
              titel="Abschlusstest"
              text={`gemischt aus allen ${pool.length} Fragen${abschluss ? `, bestes Ergebnis ${Math.round(abschluss.beste * 100)} %` : ''}`}
            />
          </div>
        </>
      )}

      {tests.length > 0 && (
        <>
          <Titel>Test je Lernzettel</Titel>
          <div className="trenner">
            {(alleTests ? sortiert : sortiert.slice(0, 5)).map((x) => {
              const t = z.tests[x.id]
              return (
                <Zeile
                  key={x.id}
                  href={pfad.test(x.id)}
                  titel={x.titel}
                  text={platz(x)}
                  rechts={<span className={`shrink-0 text-right text-[0.95rem] ${!t ? 'text-weich' : t.beste >= BESTANDEN ? 'font-bold text-gruen' : 'font-bold text-gelb'}`}>{t ? `${Math.round(t.beste * 100)} %` : 'offen'}</span>}
                />
              )
            })}
          </div>
          {tests.length > 5 && (
            <button type="button" onClick={() => setAlleTests(!alleTests)} className="mt-1 min-h-11 font-semibold text-fach underline underline-offset-4">
              {alleTests ? 'Weniger zeigen' : `Alle ${tests.length} zeigen`}
            </button>
          )}
        </>
      )}

      {zettel.length > 0 && (
        <>
          <Titel>Nachschlagen</Titel>
          <div className="trenner">
            <Zeile href={pfad.wichtig(fach.id)} links={<Kaertchen icon="merke" fach={fach} />} titel="Alles Wichtige" text="Merksätze, Definitionen und Formeln auf einer Seite" />
            {begriffe.length > 0 && <Zeile href={pfad.begriffe(fach.id)} links={<Kaertchen icon="lexikon" fach={fach} />} titel="Fachbegriffe" text={`${begriffe.length} Begriffe, einfach erklärt`} />}
          </div>
        </>
      )}
    </div>
  )
}
