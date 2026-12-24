// Eigene Schichten (Stifte) anlegen, ändern, sortieren
import { useState } from 'react'
import { heute } from '../kern/zeit.ts'
import { dauer, zeitraum } from '../kern/format.ts'
import { kennung, type Vorlage } from '../kern/modell.ts'
import { hatZeiten, pausenVorschlag, uhrDauer, vorlagenDauer } from '../kern/schicht.ts'
import type { Datum } from '../kern/datum.ts'
import type { Tag } from '../kern/modell.ts'
import { aendereTage, jetztZustand, loescheVorlage, melde, speichereVorlagen, useZustand } from '../daten/speicher.ts'
import { Farbwahl, Fenster, Frage, Marke, Stift, Zeitfeld } from '../ui/teile.tsx'
import { Symbol } from '../ui/Symbol.tsx'
import { Pausenfeld } from '../ui/TagFeld.tsx'
import { Unterseite } from '../ui/Unterseite.tsx'
import { geheZu, zurueck } from '../ui/weg.ts'
import { alsStifte } from './Plan.tsx'

/** Zeiten, die aus einem Tag als neuer Stift übernommen werden sollen */
let entwurf: { von: number; bis: number; pause: number; name: string } | null = null
export function ladeEntwurf(e: { von: number | null; bis: number | null; pause: number; name: string }): void {
  entwurf = hatZeiten(e) ? { von: e.von, bis: e.bis, pause: e.pause, name: e.name } : null
}

export function Schichten() {
  const z = useZustand()
  const jobs = z.jobs.filter((j) => !j.archiv)
  const stifte = alsStifte(z.vorlagen, jobs)
  const tausche = (a: Vorlage | undefined, b: Vorlage | undefined) => {
    if (!a || !b) return
    const neu = stifte.map((v) => (v.id === a.id ? b : v.id === b.id ? a : v))
    speichereVorlagen(neu.map((v, reihe) => ({ ...v, reihe })))
  }
  const gruppe = (liste: Vorlage[]) => (
    <ul className="liste">
      {liste.map((v, i) => (
        <li key={v.id} className="zeile" style={{ gap: 0 }}>
          <a href={`#/mehr/schichten/${v.id}`} style={{ flex: 1 }} onClick={(e) => { e.preventDefault(); geheZu(`/mehr/schichten/${v.id}`) }}>
            <Marke kuerzel={v.kuerzel} farbe={v.farbe} />
            <span>{v.name}<small>{hatZeiten(v) ? `${zeitraum(v.von, v.bis)}, ${dauer(vorlagenDauer(v) ?? 0)} Std` : v.art === 'frei' ? 'Kein Dienst' : 'Ganzer Tag'}{jobs.length > 1 && v.jobId ? `, ${jobs.find((j) => j.id === v.jobId)?.name}` : ''}</small></span>
          </a>
          {liste.length > 1 ? <button className="rundknopf" disabled={i === 0} style={i === 0 ? { opacity: 0.25 } : undefined} aria-label={`${v.name} nach vorn`} onClick={() => tausche(v, liste[i - 1])}><span style={{ transform: 'rotate(180deg)' }}><Symbol name="unten" /></span></button> : null}
        </li>
      ))}
    </ul>
  )
  return (
    <Unterseite titel="Meine Schichten">
      <p style={{ padding: '0 4px' }}>Jede Schicht ist ein Stift unter dem Monatsblatt. Die Reihenfolge hier ist auch dort die Reihenfolge.</p>
      {gruppe(stifte.filter((v) => v.art === 'arbeit'))}
      <button className="knopf" onClick={() => geheZu('/mehr/schichten/neu')}><Symbol name="plus" />Neue Schicht</button>
      {gruppe(stifte.filter((v) => v.art !== 'arbeit'))}
    </Unterseite>
  )
}

export function SchichtBearbeiten({ id }: { id: string }) {
  const z = useZustand()
  const da = z.vorlagen.find((v) => v.id === id)
  const jobs = z.jobs.filter((j) => !j.archiv)
  const [v, setV] = useState<Vorlage>(() => {
    if (da) return da
    const e = entwurf
    entwurf = null
    const benutzt = new Set(z.vorlagen.filter((x) => !x.archiv).map((x) => x.farbe))
    return {
      id: kennung(), jobId: jobs[0]?.id ?? '', art: 'arbeit', name: e?.name ?? '', kuerzel: e?.name ? (Array.from(e.name)[0] ?? '').toUpperCase() : '',
      farbe: (['lagune', 'mandarine', 'flieder', 'himmel', 'minze', 'sand', 'beere', 'tanne', 'sonne', 'koralle'] as const).find((f) => !benutzt.has(f)) ?? 'himmel',
      von: e?.von ?? 540, bis: e?.bis ?? 1020, pause: e?.pause ?? 30, reihe: Math.max(-1, ...z.vorlagen.filter((x) => x.art === 'arbeit').map((x) => x.reihe)) + 1,
    }
  })
  const [kuerzelEigen, setKuerzelEigen] = useState(da !== undefined)
  const [pauseEigen, setPauseEigen] = useState(da !== undefined)
  const [fehler, setFehler] = useState(false)
  const [fenster, setFenster] = useState<'loeschen' | { betroffen: Datum[]; neu: Vorlage } | null>(null)
  const setze = (teil: Partial<Vorlage>) => setV((x) => ({ ...x, ...teil }))
  const setzeZeit = (teil: { von?: number; bis?: number }) => setV((x) => {
    const n = { ...x, ...teil }
    return !pauseEigen && hatZeiten(n) ? { ...n, pause: pausenVorschlag(uhrDauer(n.von, n.bis)) } : n
  })
  if (!da && id !== 'neu') return <Unterseite titel="Schicht" hoch="/mehr/schichten"><section className="bogen"><p>Diese Schicht gibt es nicht mehr.</p></section></Unterseite>

  const fertig = (neu: Vorlage, text: string) => {
    speichereVorlagen([neu])
    melde(text)
    zurueck('/mehr/schichten')
  }
  const speichere = () => {
    const name = v.name.trim()
    if (!name) return setFehler(true)
    const neu: Vorlage = { ...v, name, kuerzel: v.kuerzel.trim() || (Array.from(name)[0] ?? 'A').toUpperCase() }
    if (da && hatZeiten(neu) && (da.von !== neu.von || da.bis !== neu.bis || da.pause !== neu.pause)) {
      const h = heute(Date.now())
      const betroffen = [...z.tage.values()].filter((t) => t.datum >= h && t.eintraege.some((e) => e.vorlageId === da.id && !e.ist && e.von === da.von && e.bis === da.bis)).map((t) => t.datum)
      if (betroffen.length > 0) return setFenster({ betroffen, neu })
    }
    fertig(neu, da ? 'Schicht gespeichert' : `„${name}“ liegt jetzt bei den Stiften`)
  }
  const uebernimm = (betroffen: Datum[], neu: Vorlage) => {
    const tage = new Map<Datum, Tag>()
    for (const d of betroffen) {
      const t = jetztZustand().tage.get(d)
      if (t && da) tage.set(d, { ...t, eintraege: t.eintraege.map((e) => (e.vorlageId === da.id && !e.ist && e.von === da.von && e.bis === da.bis ? { ...e, von: neu.von, bis: neu.bis, pause: neu.pause } : e)) })
    }
    aendereTage(tage, '', { still: true })
  }
  const benutzt = da ? [...z.tage.values()].some((t) => t.eintraege.some((e) => e.vorlageId === da.id)) : false
  return (
    <Unterseite titel={da ? da.name : 'Neue Schicht'} hoch="/mehr/schichten">
      <section className="bogen">
        <div style={{ display: 'flex', gap: 14, alignItems: 'flex-end' }}>
          <div style={{ height: 78, overflow: 'hidden', flex: 'none' }}><div style={{ transform: 'translateY(-2px)' }}><Stift v={{ ...v, name: v.name || 'Name' }} /></div></div>
          <div className="feld" style={{ flex: 1 }}>
            <label htmlFor="schichtname">Name</label>
            <input id="schichtname" type="text" value={v.name} maxLength={30} placeholder="z. B. Mittelschicht" autoComplete="off" aria-invalid={fehler || undefined}
              onChange={(e) => { const name = e.target.value; setFehler(false); setze(kuerzelEigen ? { name } : { name, kuerzel: (Array.from(name.trim())[0] ?? '').toUpperCase() }) }} />
            {fehler ? <small className="minus" role="alert">Gib der Schicht einen Namen.</small> : null}
          </div>
        </div>
        {v.art === 'arbeit' && hatZeiten(v) ? (
          <>
            <div className="nebeneinander">
              <Zeitfeld text="Beginn" wert={v.von} setze={(von) => setzeZeit({ von })} />
              <Zeitfeld text="Ende" wert={v.bis} setze={(bis) => setzeZeit({ bis })} />
            </div>
            {v.bis <= v.von ? <p className="hinweis">Endet am nächsten Tag.</p> : null}
            <Pausenfeld pause={v.pause} anwesend={uhrDauer(v.von, v.bis)} setze={(pause) => { setPauseEigen(true); setze({ pause }) }} />
            <p><b>{dauer(vorlagenDauer(v) ?? 0)} Std</b> Arbeitszeit ohne Pause</p>
          </>
        ) : null}
        <div className="feld">
          <label htmlFor="kuerzel">Kürzel im Kalender (höchstens 3 Zeichen)</label>
          <input id="kuerzel" type="text" value={v.kuerzel} maxLength={3} autoComplete="off" style={{ width: 110 }} onChange={(e) => { setKuerzelEigen(true); setze({ kuerzel: e.target.value }) }} />
        </div>
        <div className="feld"><span>Farbe</span><Farbwahl farbe={v.farbe} setze={(farbe) => setze({ farbe })} /></div>
        {v.art === 'arbeit' && jobs.length > 1 ? (
          <label className="feld"><span>Job</span><select value={v.jobId ?? ''} onChange={(e) => setze({ jobId: e.target.value })}>{jobs.map((j) => <option key={j.id} value={j.id}>{j.name}</option>)}</select></label>
        ) : null}
      </section>
      <button className="knopf" onClick={speichere}>{da ? 'Speichern' : 'Schicht anlegen'}</button>
      {da && da.art === 'arbeit' ? <button className="knopf weg" onClick={() => setFenster('loeschen')}><Symbol name="papierkorb" groesse={20} />Schicht löschen</button> : null}
      {fenster === 'loeschen' && da ? (
        <Frage titel={`„${da.name}“ löschen?`} ja="Löschen" zu={() => setFenster(null)}
          text={benutzt ? 'Der Stift verschwindet. Schon eingetragene Tage bleiben, wie sie sind.' : 'Der Stift verschwindet. Er ist an keinem Tag eingetragen.'}
          tu={() => { if (benutzt) speichereVorlagen([{ ...da, archiv: true }]); else loescheVorlage(da.id); melde(`„${da.name}“ gelöscht`); zurueck('/mehr/schichten') }} />
      ) : null}
      {fenster && typeof fenster === 'object' ? (
        <Fenster titel="Auch schon eingetragene Tage ändern?" zu={() => setFenster(null)}>
          <div className="felder">
            <p>Ab heute steht diese Schicht schon an {fenster.betroffen.length === 1 ? 'einem Tag' : `${fenster.betroffen.length} Tagen`} mit der alten Zeit.</p>
            <button className="knopf" onClick={() => { uebernimm(fenster.betroffen, fenster.neu); fertig(fenster.neu, 'Schicht und eingetragene Tage geändert') }}>Ja, dort auch ändern</button>
            <button className="knopf zweit" onClick={() => fertig(fenster.neu, 'Schicht gespeichert')}>Nein, nur für neue Tage</button>
          </div>
        </Fenster>
      ) : null}
    </Unterseite>
  )
}
