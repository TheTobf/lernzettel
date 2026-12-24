// Wochenmuster: ein paar Wochen (oder einen freien Rhythmus) malen und über Monate eintragen – mit Vorschau.
import { useMemo, useState } from 'react'
import { istDatum, kalenderwoche, letzterVon, monatPlus, monatVon, montagVon, plusTage, WOCHENTAGE, WOCHENTAGE_KURZ, wochentag, type Datum } from '../kern/datum.ts'
import { anzahl, datumMitTag, monatLang } from '../kern/format.ts'
import { wendeMusterAn } from '../kern/malen.ts'
import { heute } from '../kern/zeit.ts'
import { aendereTage, speichereMuster, useZustand } from '../daten/speicher.ts'
import { Monatsblatt } from '../ui/Monatsblatt.tsx'
import { Symbol } from '../ui/Symbol.tsx'
import { Auswahl, Schalter, Stift, stiftStil } from '../ui/teile.tsx'
import { Unterseite } from '../ui/Unterseite.tsx'
import { geheZu } from '../ui/weg.ts'
import { alsStifte } from './Plan.tsx'

export function MusterSeite() {
  const z = useZustand()
  const h = heute(Date.now())
  const jobs = z.jobs.filter((j) => !j.archiv)
  const stifte = alsStifte(z.vorlagen, jobs)
  const letztes = z.muster.find((m) => m.id === 'letztes')
  const [art, setArt] = useState<'wochen' | 'rhythmus'>(letztes && letztes.felder.length % 7 !== 0 ? 'rhythmus' : 'wochen')
  const [felder, setFelder] = useState<(string | null)[]>(() => letztes?.felder.map((f) => (stifte.some((s) => s.id === f) ? f : null)) ?? Array.from({ length: 7 }, () => null))
  const [stift, setStift] = useState<string | null>(stifte[0]?.id ?? null)
  const [start, setStart] = useState<Datum>(montagVon(plusTage(h, 7)))
  const [bis, setBis] = useState<Datum>(letzterVon(monatPlus(monatVon(h), 3)))
  const [feiertageAuslassen, setFeiertage] = useState(z.einstellungen.arbeitsweise !== 'schichten')
  const [vorhandenes, setVorhandenes] = useState<'ersetzen' | 'behalten'>('ersetzen')
  const [monat, setMonat] = useState(monatVon(start))
  const ersterJob = jobs[0]?.id ?? ''
  const nachId = useMemo(() => new Map(z.vorlagen.map((v) => [v.id, v])), [z.vorlagen])
  const anker = art === 'wochen' ? montagVon(start) : start
  const ergebnis = useMemo(
    () => wendeMusterAn({ felder, start: anker, von: start, bis, feiertageAuslassen, vorhandenes }, z.tage, z.vorlagen, ersterJob, z.feiertag),
    [felder, anker, start, bis, feiertageAuslassen, vorhandenes, z.tage, z.vorlagen, z.feiertag, ersterJob],
  )
  const vorschau = useMemo(() => {
    const t = new Map(z.tage)
    for (const [d, x] of ergebnis.tage) {
      if (x) t.set(d, x)
      else t.delete(d)
    }
    return t
  }, [z.tage, ergebnis])
  const leer = felder.every((f) => f === null)
  const wochen = Math.ceil(felder.length / 7)
  const tippe = (i: number) => setFelder(felder.map((f, n) => (n === i ? (f === stift ? null : stift) : f)))
  const laenge = (n: number) => setFelder(Array.from({ length: n }, (_, i) => felder[i] ?? null))
  const feld = (i: number, name: string) => {
    const v = felder[i] ? nachId.get(felder[i]) : undefined
    return (
      <button key={i} type="button" className={v ? 'an' : ''} style={v ? stiftStil(v.farbe) : undefined} aria-label={`${name}: ${v?.name ?? 'nichts'}`} onClick={() => tippe(i)}>
        {v ? <span>{v.kuerzel}</span> : <small>{art === 'wochen' ? '' : i + 1}</small>}
      </button>
    )
  }
  const eintragen = () => {
    speichereMuster({ id: 'letztes', name: 'Zuletzt benutzt', felder })
    aendereTage(ergebnis.tage, `${anzahl(ergebnis.schichten, 'Schicht', 'Schichten')} eingetragen`)
    geheZu('/', { ersetzen: true })
  }
  const verdreht = bis < start
  return (
    <Unterseite titel="Wochenmuster" hoch="/">
      <section className="bogen">
        <Auswahl name="Art des Musters" wert={art} setze={(a) => { setArt(a); laenge(a === 'wochen' ? Math.max(7, Math.ceil(felder.length / 7) * 7) : Math.min(felder.length, 14)) }} werte={[['wochen', 'Nach Wochen'], ['rhythmus', 'Freier Rhythmus']]} />
        <p>{art === 'wochen' ? 'Nimm einen Stift und tippe auf die Wochentage. Für einen Wechsel, zum Beispiel jede zweite Woche Spät, stell mehr Wochen ein.' : 'Für Pläne, die nicht zur Woche passen, zum Beispiel 4 Tage Arbeit und 2 Tage frei. Der Rhythmus beginnt nach dem letzten Tag von vorn.'}</p>
        <div className="stifte" style={{ background: 'none', margin: '0 -16px', padding: '4px 16px 0', height: 84, borderBottom: '2px solid var(--linie)' }} role="toolbar" aria-label="Stifte">
          {stifte.map((v) => <Stift key={v.id} v={v} an={stift === v.id} onClick={() => setStift(v.id)} />)}
        </div>
        {art === 'wochen' ? (
          <div className="felder" style={{ gap: 8 }}>
            <div className="musterwoche klein leise" aria-hidden="true">{WOCHENTAGE_KURZ.map((t) => <span key={t} style={{ textAlign: 'center' }}>{t}</span>)}</div>
            {Array.from({ length: wochen }, (_, w) => (
              <div key={w}>
                {wochen > 1 ? <p className="klein leise">Woche {w + 1}</p> : null}
                <div className="musterwoche">{WOCHENTAGE.map((t, i) => feld(w * 7 + i, wochen > 1 ? `Woche ${w + 1}, ${t}` : t))}</div>
              </div>
            ))}
          </div>
        ) : <div className="musterwoche">{felder.map((_, i) => feld(i, `Tag ${i + 1}`))}</div>}
        <div className="zeile zwischen">
          <span className="beschriftung">{art === 'wochen' ? (wochen === 1 ? 'Jede Woche gleich' : `Wechsel über ${wochen} Wochen`) : `Wiederholt sich nach ${felder.length} Tagen`}</span>
          <span className="zeile" style={{ gap: 4 }}>
            <button className="rundknopf" style={{ background: 'var(--blatt2)', fontSize: 24, fontWeight: 700 }} aria-label="Weniger" disabled={felder.length <= (art === 'wochen' ? 7 : 2)} onClick={() => laenge(felder.length - (art === 'wochen' ? 7 : 1))}>−</button>
            <button className="rundknopf" style={{ background: 'var(--blatt2)' }} aria-label="Mehr" disabled={felder.length >= 56} onClick={() => laenge(felder.length + (art === 'wochen' ? 7 : 1))}><Symbol name="plus" /></button>
          </span>
        </div>
      </section>
      <section className="bogen">
        <div className="nebeneinander">
          <label className="feld"><span>Ab</span><input type="date" value={start} onChange={(e) => { if (istDatum(e.target.value)) { setStart(e.target.value); setMonat(monatVon(e.target.value)) } }} /></label>
          <label className="feld"><span>Bis</span><input type="date" value={bis} min={start} onChange={(e) => { if (istDatum(e.target.value)) setBis(e.target.value) }} /></label>
        </div>
        {art === 'wochen' && wochentag(start) !== 0 ? <p className="hinweis">Die erste Woche beginnt am {datumMitTag(start)}, mitten in KW {kalenderwoche(start).kw}.</p> : null}
        {verdreht ? <p className="minus">Das Ende liegt vor dem Anfang.</p> : null}
        <Schalter text="Feiertage frei lassen" an={feiertageAuslassen} setze={setFeiertage} />
        <Schalter text="Vorhandene Schichten ersetzen" dazu="Urlaub, krank und gestempelte Tage bleiben immer stehen." an={vorhandenes === 'ersetzen'} setze={(x) => setVorhandenes(x ? 'ersetzen' : 'behalten')} />
      </section>
      {!leer && !verdreht ? (
        <section className="papier" style={{ borderRadius: 14, overflow: 'hidden' }} aria-label="Vorschau">
          <div className="monatskopf">
            <button className="rundknopf" aria-label="Monat davor" onClick={() => setMonat(monatPlus(monat, -1))}><Symbol name="links" /></button>
            <h2 style={{ fontSize: 20 }}>Vorschau {monatLang(monat)}</h2>
            <button className="rundknopf" aria-label="Monat danach" onClick={() => setMonat(monatPlus(monat, 1))}><Symbol name="rechts" /></button>
          </div>
          <Monatsblatt monat={monat} tage={vorschau} vorlagen={nachId} feiertag={z.feiertag} heute={h} />
        </section>
      ) : null}
      <div style={{ position: 'sticky', bottom: 'calc(var(--nav) + var(--unten) + 10px)', zIndex: 5 }}>
        <button className="knopf voll" disabled={leer || verdreht || ergebnis.tage.size === 0} onClick={eintragen}>
          {leer ? 'Erst Tage antippen' : `${anzahl(ergebnis.schichten, 'Schicht', 'Schichten')} eintragen`}
        </button>
      </div>
      {ergebnis.feiertage > 0 && !leer ? <p className="hinweis" style={{ padding: '0 4px' }}>{anzahl(ergebnis.feiertage, 'Feiertag bleibt', 'Feiertage bleiben')} frei.</p> : null}
    </Unterseite>
  )
}
