import { useMemo } from 'react'
import { fachStil } from '../components/fach'
import Icon from '../components/Icon'
import Kopf from '../components/Kopf'
import { Kaertchen, Leer, Segmente, Titel, Zeile } from '../components/Teile'
import ZettelZeile, { segmentStand } from '../components/ZettelZeile'
import { fachAktiv, fachById, type Fach } from '../faecher'
import { fragenPool } from '../fragen'
import { LUECKEN, useAlleZettel, useBegriffe } from '../inhalte'
import { istGeschrieben, klausurDatum } from '../klausur'
import { anzahlAufgaben } from '../markdown'
import { planZettel } from '../plan'
import { pfad } from '../router'
import { aufgabenStand, setzeGeschrieben, setzeKlausur, useZustand } from '../speicher'
import { datumLang, tageBis } from '../woche'
import { gliedereFach, type Zettel } from '../zettel'
import { countdown } from './Start'

/** Klausurtermin zum Antippen: Das unsichtbare Datumsfeld liegt über dem Text und öffnet direkt die Auswahl. */
export function KlausurTermin({ fach, kurz }: { fach: Fach; kurz?: boolean }) {
  const z = useZustand()
  const datum = klausurDatum(fach, z)
  return (
    <label className="relative inline-flex min-h-11 cursor-pointer items-center gap-2 font-semibold">
      <Icon name="plan" />
      <span className="underline decoration-dotted underline-offset-4">{datum ? `${kurz ? '' : 'Klausur am '}${datumLang(datum)}` : 'Klausurtermin eintragen'}</span>
      <input
        type="date"
        value={datum ?? ''}
        onChange={(e) => setzeKlausur(fach.id, e.target.value)}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        aria-label={`Klausurtermin ${fach.name}`}
      />
    </label>
  )
}

export default function FachSeite({ id }: { id: string }) {
  const fach = fachById(id)
  const alle = useAlleZettel()
  const z = useZustand()
  const begriffe = useBegriffe(fach?.id)
  const fragen = useMemo(() => fragenPool(alle.filter((x) => x.fach === id)).length, [alle, id])
  if (!fach) {
    return (
      <div className="p-6">
        Dieses Fach gibt es nicht. <a href={pfad.start()} className="underline">Zur Übersicht</a>
      </div>
    )
  }
  const heute = new Date()
  const g = gliedereFach(alle, fach.id)
  const leer = !g.klausur.length && !g.uebungen.length && !g.extra.length
  const geschrieben = istGeschrieben(fach, z, heute)
  const datum = klausurDatum(fach, z)
  const tage = datum ? tageBis(heute, datum) : undefined
  const staende = planZettel(alle, fach.id).map((x) => segmentStand(z, x))
  const saetze = (LUECKEN[fach.id]?.themen ?? []).reduce((n, t) => n + t.saetze.length, 0)
  const abschluss = z.tests[`fach:${fach.id}`]

  function blattText(x: Zettel): string {
    const anzahl = anzahlAufgaben(x.inhalt)
    const st = aufgabenStand(z, x.id, anzahl)
    const t = x.termin ? tageBis(heute, x.termin) : undefined
    const wann = t === undefined || t < 0 ? '' : t === 0 ? ', Übung heute' : t === 1 ? ', Übung morgen' : `, Übung am ${datumLang(x.termin!)}`
    return `${st.gerechnet} von ${anzahl} Aufgaben gerechnet${st.verglichen ? `, ${st.richtig} stimmen` : ''}${wann}`
  }

  return (
    <div {...fachStil(fach, 'pb-32 lg:pb-12')}>
      <Kopf titel="" zurueck={pfad.start()} />
      <div className="mx-auto max-w-2xl px-4">
        <span className="reiter text-lg">{fach.name}</span>
        <section className="karte px-4 pt-4 pb-3">
          <h1 className="text-[1.6rem] leading-tight font-extrabold">{geschrieben ? 'Klausur geschrieben' : tage === undefined ? fach.name : countdown(tage)}</h1>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4">
            <KlausurTermin fach={fach} kurz />
            <button type="button" onClick={() => setzeGeschrieben(fach.id, !geschrieben)} className="min-h-11 text-[0.95rem] underline underline-offset-4">
              {geschrieben ? 'Wieder lernen' : 'Schon geschrieben'}
            </button>
          </div>
          {staende.length > 0 && (
            <div className="mt-2 pb-2">
              <Segmente staende={staende} />
              <p className="mt-2 text-[0.95rem]">
                {staende.filter((s) => s !== 'offen').length} von {staende.length} gelesen, bei {staende.filter((s) => s === 'sitzt').length} sitzt auch der Test
              </p>
            </div>
          )}
        </section>

        {!fachAktiv(fach, heute) && fach.ab && <p className="mt-4 text-weich">Startet am {datumLang(fach.ab)}. Ab dann erscheinen hier die Lernzettel zu den Übungen.</p>}

        {!leer && (
          <div className="mt-5 grid grid-cols-2 gap-x-2">
            {saetze > 0 && <Werkzeug href={pfad.luecken(fach.id)} icon="luecke" fach={fach} titel="Lückentexte" text={`${saetze} Sätze`} />}
            <Werkzeug href={pfad.wichtig(fach.id)} icon="merke" fach={fach} titel="Alles Wichtige" text="alle Merkkästen" />
            {begriffe.length > 0 && <Werkzeug href={pfad.begriffe(fach.id)} icon="lexikon" fach={fach} titel="Fachbegriffe" text={`${begriffe.length} Begriffe`} />}
            {fragen > 0 && <Werkzeug href={pfad.abschluss(fach.id)} icon="ziel" fach={fach} titel="Abschlusstest" text={abschluss ? `bisher ${Math.round(abschluss.beste * 100)} %` : `${fragen} Fragen`} />}
          </div>
        )}

        {g.klausur.length > 0 && (
          <>
            <Titel>Für die Klausur</Titel>
            <div className="trenner">
              {g.klausur.map((k) => (
                <ZettelZeile key={k.id} zettel={k} />
              ))}
            </div>
          </>
        )}

        {g.uebungen.map((u) => (
          <section key={u.nr}>
            <Titel>Übung {u.nr}</Titel>
            <div className="trenner">
              {u.zettel.map((x) =>
                x.typ === 'blatt' ? (
                  <Zeile key={x.id} href={pfad.zettel(x.id)} links={<Icon name="aufgabe" className="mx-[-1px] text-[1.15rem] text-fach" />} titel={x.titel} text={blattText(x)} />
                ) : (
                  <ZettelZeile key={x.id} zettel={x} />
                ),
              )}
            </div>
          </section>
        ))}

        {g.extra.length > 0 && (
          <>
            <Titel>{g.uebungen.length ? 'Weitere Lernzettel' : 'Lernzettel'}</Titel>
            <div className="trenner">
              {g.extra.map((x) => (
                <ZettelZeile key={x.id} zettel={x} />
              ))}
            </div>
          </>
        )}

        {leer && (
          <div className="mt-6">
            <Leer>
              Hier erscheinen die Lernzettel, sobald Unterlagen da sind: Schick Claude dein Übungsblatt, die Lösungen und die Folien (Foto oder PDF), oder füge unter{' '}
              <a href={pfad.neu()} className="underline">
                Mehr, Einfügen
              </a>{' '}
              einen fertigen Lernzettel ein.
            </Leer>
          </div>
        )}
      </div>
    </div>
  )
}

function Werkzeug({ href, icon, fach, titel, text }: { href: string; icon: 'luecke' | 'merke' | 'lexikon' | 'ziel'; fach: Fach; titel: string; text: string }) {
  return (
    <a href={href} className="flex min-h-14 items-center gap-2 rounded-lg py-1.5 active:bg-blatt-2 sm:gap-3">
      <Kaertchen icon={icon} fach={fach} />
      <span className="min-w-0">
        <span className="block leading-tight font-bold max-[380px]:text-[0.95rem]">{titel}</span>
        <span className="block text-[0.9rem] leading-tight text-weich">{text}</span>
      </span>
    </a>
  )
}
