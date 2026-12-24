import { useEffect, useMemo, useState } from 'react'
import { zeigeBegriff } from '../begriffAnzeige'
import { sammleBegriffe } from '../begriffe'
import { fachStil } from '../components/fach'
import Icon from '../components/Icon'
import { Kaertchen, Titel, Zeile } from '../components/Teile'
import { FAECHER, fachById } from '../faecher'
import { useAlleZettel, WOERTERBUCH } from '../inhalte'
import { rendereInline } from '../markdown'
import { pfad } from '../router'
import { sucheBegriffe, sucheZettel, type Ausschnitt } from '../suche'
import { platz } from '../zettel'

/** Beim Zurückkommen aus einem Treffer steht die Suche noch da. */
let letzteFrage = ''

export default function Suche() {
  const alle = useAlleZettel()
  const [frage, setFrageRoh] = useState(letzteFrage)
  const [mehr, setMehr] = useState(false)
  const begriffe = useMemo(() => FAECHER.map((f) => ({ fach: f, liste: sammleBegriffe(WOERTERBUCH[f.id]?.begriffe ?? [], alle, f.id) })), [alle])
  const treffer = useMemo(() => sucheZettel(alle, frage), [alle, frage])
  const woerter = useMemo(() => begriffe.flatMap(({ liste }) => sucheBegriffe(liste, frage).map((b) => ({ b, liste }))).slice(0, 6), [begriffe, frage])
  const gesucht = frage.trim().length > 0

  function setFrage(f: string) {
    letzteFrage = f
    setFrageRoh(f)
    setMehr(false)
  }
  useEffect(() => {
    if (!letzteFrage) document.getElementById('suchfeld')?.focus()
  }, [])

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-32 lg:pb-12">
      <header className="sicher-oben sticky top-0 z-20 -mx-4 bg-grund/92 px-4 pb-3 backdrop-blur-md">
        <h1 className="pt-6 pb-3 text-3xl font-extrabold">Suchen</h1>
        <label className="relative block">
          <Icon name="suche" className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-xl text-weich" />
          <input id="suchfeld" type="search" value={frage} onChange={(e) => setFrage(e.target.value)} placeholder="Thema, Begriff oder Formelname" className="feld min-h-13 pl-12" autoComplete="off" enterKeyHint="search" aria-label="Suchen" />
        </label>
      </header>

      {!gesucht ? (
        <>
          <Titel>Nachschlagen</Titel>
          <div className="trenner">
            {begriffe
              .filter(({ liste }) => liste.length)
              .map(({ fach, liste }) => (
                <div key={fach.id} className="flex items-center gap-3 py-3">
                  <Kaertchen icon={fach.zeichen} fach={fach} />
                  <div {...fachStil(fach, 'min-w-0 flex-1')}>
                    <h3 className="leading-snug font-bold">{fach.name}</h3>
                    <p className="flex flex-wrap gap-x-5">
                      <a href={pfad.begriffe(fach.id)} className="flex min-h-11 items-center text-fach underline underline-offset-4">
                        {liste.length} Begriffe
                      </a>
                      <a href={pfad.wichtig(fach.id)} className="flex min-h-11 items-center text-fach underline underline-offset-4">
                        Alles Wichtige
                      </a>
                    </p>
                  </div>
                </div>
              ))}
          </div>
        </>
      ) : (
        <>
          {!treffer.length && !woerter.length && <p className="mt-6 text-weich">Nichts gefunden. Versuch es mit einem kürzeren Wort oder nur dem Wortanfang.</p>}
          {woerter.length > 0 && (
            <>
              <Titel>Fachbegriffe</Titel>
              <div className="trenner">
                {woerter.map(({ b, liste }) => (
                  <Zeile
                    key={`${b.fach}-${b.id}`}
                    onClick={() => zeigeBegriff(b, liste)}
                    links={<Kaertchen icon="lexikon" fach={fachById(b.fach)} />}
                    titel={b.begriff}
                    text={<span className="zettel line-clamp-2 !text-[1em] !leading-snug !text-weich" dangerouslySetInnerHTML={{ __html: rendereInline(b.erklaerung.split(/\n\s*\n/)[0]) }} />}
                  />
                ))}
              </div>
            </>
          )}
          {treffer.length > 0 && (
            <>
              <Titel>{treffer.length} Lernzettel</Titel>
              <div className="trenner">
                {(mehr ? treffer : treffer.slice(0, 12)).map(({ zettel, stellen }) => {
                  const fach = fachById(zettel.fach)
                  return (
                    <article key={zettel.id} {...fachStil(fach, 'py-3')}>
                      <a href={pfad.zettel(zettel.id)} className="flex min-h-11 items-center">
                        <h3 className="leading-snug font-bold">
                          <span className="block text-sm font-semibold text-fach">
                            {fach?.kurz}, {platz(zettel)}
                          </span>
                          {zettel.titel}
                        </h3>
                      </a>
                      {stellen.map((s, i) => (
                        <a key={i} href={pfad.zettel(zettel.id, s.marke ? { marke: s.marke } : undefined)} className="mt-1.5 block rounded-lg bg-blatt px-3 py-2.5 leading-snug active:bg-blatt-2">
                          {s.abschnitt && <span className="block text-[0.95rem] font-semibold">{s.abschnitt}</span>}
                          <span className="text-[0.95rem] text-weich">
                            <Hervorgehoben {...s} />
                          </span>
                        </a>
                      ))}
                    </article>
                  )
                })}
              </div>
              {treffer.length > 12 && !mehr && (
                <button type="button" onClick={() => setMehr(true)} className="knopf knopf-rand mt-2 w-full">
                  Alle {treffer.length} zeigen
                </button>
              )}
            </>
          )}
        </>
      )}
    </div>
  )
}

function Hervorgehoben({ teile }: Ausschnitt) {
  return teile.map((t, i) => (t.treffer ? <mark key={i} className="rounded-[3px] bg-karton px-0.5 font-semibold text-tinte">{t.text}</mark> : t.text))
}
