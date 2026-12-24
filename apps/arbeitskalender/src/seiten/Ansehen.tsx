// Geteilten Plan ansehen: nur lesen, auf Wunsch behalten. Ohne eigenen Kalender und ohne etwas zu speichern.
import { useMemo, useState } from 'react'
import { monatPlus, monatVon, plusTage, type Datum, type Monat } from '../kern/datum.ts'
import { feiertagSuche } from '../kern/feiertage.ts'
import { anzahl, datumLang, datumMitTag, datumZahl, monatLang, zeitraum } from '../kern/format.ts'
import { fremdeTermine, icsDatei } from '../kern/ics.ts'
import { alsTage, entpackePlan } from '../kern/teilen.ts'
import { heute } from '../kern/zeit.ts'
import { melde, speicherePlan, useZustand } from '../daten/speicher.ts'
import { speichereDatei } from '../bild/ausgabe.ts'
import { useJetzt } from '../ui/haken.ts'
import { Heute } from '../ui/Heute.tsx'
import { Monatsblatt } from '../ui/Monatsblatt.tsx'
import { Symbol } from '../ui/Symbol.tsx'
import { Marke } from '../ui/teile.tsx'
import { geheZu } from '../ui/weg.ts'
import { KalenderHilfe } from './Teilen.tsx'

const GRUENDE = {
  unvollstaendig: ['Der Link ist nicht vollständig', 'Beim Verschicken ist wahrscheinlich etwas abgeschnitten worden. Lass ihn dir noch einmal schicken und tippe ihn direkt an.'],
  zuneu: ['Dieser Plan braucht eine neuere Fassung', 'Lade die Seite neu und öffne den Link dann noch einmal.'],
  unlesbar: ['Dieser Link lässt sich nicht lesen', 'Vielleicht ist es ein anderer Link. Lass dir den Plan noch einmal schicken.'],
} as const

export function Ansehen({ inhalt }: { inhalt: string }) {
  const z = useZustand()
  const jetzt = useJetzt()
  const h = heute(jetzt)
  const erg = useMemo(() => entpackePlan(inhalt), [inhalt])
  const plan = erg.ok ? erg.plan : null
  const daten = useMemo(() => (plan ? alsTage(plan) : null), [plan])
  const vorlagen = useMemo(() => new Map(daten?.vorlagen.map((v) => [v.id, v]) ?? []), [daten])
  const feiertag = useMemo(() => feiertagSuche(plan?.land ?? 'BB'), [plan])
  const [monat, setMonatRoh] = useState<Monat>(() => {
    if (!plan || !daten) return monatVon(h)
    return h < plan.start ? monatVon(plan.start) : h > daten.bis ? monatVon(daten.bis) : monatVon(h)
  })
  const [richtung, setRichtung] = useState(0)
  const [tag, setTag] = useState<Datum | null>(null)
  if (!erg.ok || !plan || !daten) {
    const [t, u] = GRUENDE[erg.ok ? 'unlesbar' : erg.grund]
    return (
      <div className="start"><span /><div className="inhalt"><h1>{t}</h1><p>{u}</p></div>
        <button className="knopf" onClick={() => geheZu('/', { ersetzen: true })}>Zum eigenen Kalender</button></div>
    )
  }
  const setMonat = (n: 1 | -1) => { setRichtung(n); setMonatRoh(monatPlus(monat, n)); setTag(null) }
  const da = z.plaene.find((p) => p.id === plan.id)
  const eigener = plan.id === z.einstellungen.planId
  const aktuell = da && da.stand >= plan.stand && JSON.stringify(da.tage) === JSON.stringify(plan.tage)
  const termine = fremdeTermine(plan, h)
  const eintrag = tag ? daten.tage.get(tag) : undefined
  const behalte = () => {
    speicherePlan({ ...plan, gespeichert: Date.now() })
    melde(da ? 'Plan erneuert' : 'Plan behalten. Du findest ihn auf der Startseite.')
  }
  return (
    <div className="haupt plan">
      <div style={{ gridColumn: '1 / -1' }}>
        <div style={{ padding: 'calc(16px + var(--oben)) 16px 0' }}>
          <h1 style={{ fontSize: 30, fontWeight: 800, letterSpacing: '-0.012em', lineHeight: 1.15 }}>{plan.name ? `Plan von ${plan.name}` : 'Geteilter Arbeitsplan'}</h1>
          <p className="leise">Stand {datumZahl(plan.stand)}, nur zum Ansehen</p>
        </div>
        <Heute tage={daten.tage} vorlagen={vorlagen} jetzt={jetzt} stempeluhr={false} leer="In diesem Plan steht keine kommende Schicht mehr." />
      </div>
      <div className="links">
        <div className="papier">
          <div className="monatskopf">
            <button className="rundknopf" aria-label="Monat davor" onClick={() => setMonat(-1)}><Symbol name="links" /></button>
            <h2 style={{ minHeight: 44, display: 'grid', alignItems: 'center' }}>{monatLang(monat)}</h2>
            <button className="rundknopf" aria-label="Monat danach" onClick={() => setMonat(1)}><Symbol name="rechts" /></button>
          </div>
          <Monatsblatt monat={monat} tage={daten.tage} vorlagen={vorlagen} feiertag={feiertag} heute={h} gewaehlt={tag} richtung={richtung} onBlaettern={setMonat} onTag={(d) => setTag(d === tag ? null : d)} />
          <div className="unterm-blatt">
            {tag ? (
              <div className="felder" style={{ gap: 6 }}>
                <p><b>{datumLang(tag)}</b>{feiertag(tag) ? <span className="fei">, {feiertag(tag)?.name}</span> : null}</p>
                {eintrag ? eintrag.eintraege.map((e) => {
                  const v = e.vorlageId ? vorlagen.get(e.vorlageId) : undefined
                  return <p key={e.id} className="zeile">{v && e.von !== null && e.bis !== null ? <><Marke kuerzel={v.kuerzel} farbe={v.farbe} />{v.name}, {zeitraum(e.von, e.bis)} Uhr</> : e.art === 'urlaub' ? 'Urlaub' : 'Frei'}</p>
                }) : <p className="leise">Nichts eingetragen</p>}
              </div>
            ) : <p className="leise">Der Plan geht vom {datumZahl(plan.start)} bis zum {datumZahl(daten.bis > plan.start ? daten.bis : plan.start)}. Tippe auf einen Tag für die genauen Zeiten.</p>}
          </div>
        </div>
      </div>
      <div className="seite" style={{ paddingTop: 12, paddingBottom: 'calc(28px + var(--unten))' }}>
        <section className="bogen">
          {eigener ? <p>Das ist dein eigener Plan, so wie andere ihn sehen.</p> : aktuell ? <p>Diesen Plan hast du schon behalten.</p> : (
            <>
              <h2>{da ? 'Neuer Stand' : 'Plan behalten?'}</h2>
              <p>{da ? `Du hast schon einen Stand vom ${datumMitTag(da.stand)}. Dieser hier ersetzt ihn.` : 'Dann findest du ihn hier wieder, auch ohne den Link und ohne Internet. Gespeichert wird nur auf deinem Gerät.'}</p>
              <button className="knopf" onClick={behalte}>{da ? 'Plan erneuern' : 'Plan behalten'}</button>
            </>
          )}
          <button className={`knopf${eigener || aktuell ? '' : ' zweit'}`} onClick={() => geheZu('/')}>{z.jobs.length ? 'Zum eigenen Kalender' : z.plaene.length ? 'Zur Startseite' : 'Eigenen Kalender anlegen'}</button>
        </section>
        {termine.length > 0 ? (
          <details className="bogen falt"><summary>In den eigenen Handy-Kalender<Symbol name="unten" groesse={20} /></summary><div>
            <p>{anzahl(termine.length, 'kommende Schicht', 'kommende Schichten')} als Termine, ohne Erinnerung.</p>
            <button className="knopf zweit" onClick={() => speichereDatei(new Blob([icsDatei(termine, { name: plan.name ? `Plan von ${plan.name}` : 'Geteilter Plan', erinnerung: 'keine', jetzt: Date.now() })], { type: 'text/calendar;charset=utf-8' }), `plan-ab-${plusTage(h, 0)}.ics`)}><Symbol name="wecker" />Kalenderdatei laden</button>
            <KalenderHilfe />
          </div></details>
        ) : null}
      </div>
    </div>
  )
}
