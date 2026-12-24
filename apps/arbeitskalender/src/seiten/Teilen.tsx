// Mitnehmen und teilen: Link, Bild/PDF, Handy-Kalender, Stundenzettel
import { useEffect, useMemo, useState } from 'react'
import { ersterVon, letzterVon, monatPlus, monatVon, type Datum, type Monat } from '../kern/datum.ts'
import { stundenzettel, zettelAlsCsv } from '../kern/csv.ts'
import { anzahl, datumMitTag, monatLang, monatName } from '../kern/format.ts'
import { eigeneTermine, icsDatei } from '../kern/ics.ts'
import type { Einstellungen } from '../kern/modell.ts'
import { packePlan, planZumTeilen } from '../kern/teilen.ts'
import { heute } from '../kern/zeit.ts'
import { aendereEinstellungen, loeschePlan, melde, useZustand } from '../daten/speicher.ts'
import { drucke, pdfAus, speichereDatei, teileDatei } from '../bild/ausgabe.ts'
import { alsBlob, type Brett } from '../bild/malbrett.ts'
import { zeichneMonat } from '../bild/monatsbild.ts'
import { zeichneZettel } from '../bild/zettelbild.ts'
import { kontextVon, useJetzt } from '../ui/haken.ts'
import { geraet } from '../ui/geraet.ts'
import { Symbol } from '../ui/Symbol.tsx'
import { Auswahl, Eingabe, Fenster, Frage, Schalter } from '../ui/teile.tsx'
import { Monatswahl } from './Plan.tsx'

const dateiMonat = (m: Monat) => `${monatName(m).toLowerCase().replace('ä', 'ae')}-${m.slice(0, 4)}`
const fehlgeschlagen = (e: unknown) => {
  console.error(e)
  melde('Das hat nicht geklappt. Versuch es noch einmal.', { schlecht: true })
}

export const adresse = (inhalt: string): string => `${location.origin}${location.pathname}#/p/${inhalt}`

export function KalenderHilfe() {
  const g = geraet()
  return (
    <div className="kasten">
      {g === 'iphone' ? <p>Auf dem iPhone: Datei laden, dann in der App „Dateien“ antippen und „Alle hinzufügen“ wählen.</p>
        : g === 'rechner' ? <p>Am Rechner: Datei in deinen Kalender importieren, bei Google unter „Einstellungen“ und „Importieren“.</p>
          : <p>Auf Android: geladene Datei antippen und mit deinem Kalender öffnen, zum Beispiel Google oder Samsung Kalender.</p>}
      <p className="hinweis">Manche Kalender, etwa der von Google, nehmen statt dieser Erinnerung ihre eigene Einstellung. Änderst du später etwas, lade die Datei neu.</p>
    </div>
  )
}

export function Teilen() {
  const z = useZustand()
  const jetzt = useJetzt(60_000)
  const h = heute(jetzt)
  const e = z.einstellungen
  const [monat, setMonat] = useState<Monat>(() => {
    // Der Monat, um den es wahrscheinlich geht: der laufende, sonst der nächste mit Einträgen
    const m = monatVon(h)
    const hat = (x: Monat) => [...z.tage.values()].some((t) => monatVon(t.datum) === x && t.datum >= h && t.eintraege.length > 0)
    return hat(m) || !hat(monatPlus(m, 1)) ? m : monatPlus(m, 1)
  })
  const [wahl, setWahl] = useState(false)
  const [linkFenster, setLinkFenster] = useState(false)
  const [weite, setWeite] = useState<'1' | '3' | 'alles'>('3')
  const [krank, setKrank] = useState(false)
  const [notizen, setNotizen] = useState(false)
  const [kalWeite, setKalWeite] = useState<'monat' | 'alles'>('alles')
  const [kalNotizen, setKalNotizen] = useState(false)
  const [bild, setBild] = useState<string | null>(null)
  const [arbeitet, setArbeitet] = useState(false)
  const [wegPlan, setWegPlan] = useState<string | null>(null)
  const jobs = z.jobs.filter((j) => !j.archiv)
  const [jobId, setJobId] = useState(jobs[0]?.id ?? '')
  const job = jobs.find((j) => j.id === jobId) ?? jobs[0]
  const letzterEintrag = useMemo(() => [...z.tage.values()].reduce<Datum>((m, t) => (t.eintraege.length && t.datum > m ? t.datum : m), h), [z.tage, h])

  const auftrag = { monat, tage: z.tage, vorlagen: z.vorlagen, feiertag: z.feiertag, welt: e.farbwelt, name: e.teilenName, stand: h, krankZeigen: krank, notizenZeigen: notizen }
  useEffect(() => {
    let url: string | null = null
    let gilt = true
    void zeichneMonat({ monat, tage: z.tage, vorlagen: z.vorlagen, feiertag: z.feiertag, welt: e.farbwelt, name: e.teilenName, stand: h, krankZeigen: krank, notizenZeigen: notizen }, 'hoch')
      .then((b) => alsBlob(b, 'image/png')).then((b) => {
        if (!gilt) return
        url = URL.createObjectURL(b)
        setBild(url)
      }).catch(fehlgeschlagen)
    return () => {
      gilt = false
      if (url) setTimeout(() => URL.revokeObjectURL(url as string), 3000)
    }
  }, [monat, z.tage, z.vorlagen, z.feiertag, e.farbwelt, e.teilenName, h, krank, notizen])

  const von = ersterVon(weite === 'alles' ? monatVon(h) : monat)
  const bis = weite === '1' ? letzterVon(monat) : weite === '3' ? letzterVon(monatPlus(monat, 2)) : letzterEintrag
  const plan = planZumTeilen({ planId: e.planId, name: e.teilenName, land: e.land, stand: h, von, bis, urlaubZeigen: e.urlaubTeilen }, z.tage, z.vorlagen, z.jobs)
  const schichten = plan.tage.reduce((s, t) => s + (t.art === 'arbeit' ? t.schichten.length : 0), 0)
  const link = adresse(packePlan(plan))
  const kannTeilen = typeof navigator.share === 'function'
  const hatEintraege = [...z.tage.values()].some((t) => t.eintraege.length > 0)

  const tu = (f: () => Promise<unknown>) => async () => {
    if (arbeitet) return
    setArbeitet(true)
    try {
      await f()
    } catch (x) {
      fehlgeschlagen(x)
    } finally {
      setArbeitet(false)
    }
  }
  const kopiere = async () => {
    try {
      await navigator.clipboard.writeText(link)
      melde('Link kopiert. Füg ihn in eine Nachricht ein.')
      setLinkFenster(false)
    } catch {
      melde('Kopieren ging nicht. Markiere den Link und kopiere ihn von Hand.', { schlecht: true })
    }
  }
  const teileLink = async () => {
    try {
      await navigator.share({ title: 'Mein Arbeitsplan', text: e.teilenName ? `Arbeitsplan von ${e.teilenName}` : 'Mein Arbeitsplan', url: link })
      setLinkFenster(false)
    } catch (x) {
      if (!(x instanceof DOMException && x.name === 'AbortError')) await kopiere()
    }
  }
  const bilddatei = async () => {
    const b = await alsBlob(await zeichneMonat(auftrag, 'hoch'), 'image/png')
    if ((await teileDatei(b, `arbeitsplan-${dateiMonat(monat)}.png`, `Arbeitsplan ${monatLang(monat)}`)) === 'gespeichert') melde('Bild gespeichert')
  }
  const pdfdatei = async () => {
    const b = await pdfAus([await zeichneMonat(auftrag, 'quer')], `Arbeitsplan ${monatLang(monat)}`)
    if ((await teileDatei(b, `arbeitsplan-${dateiMonat(monat)}.pdf`, `Arbeitsplan ${monatLang(monat)}`)) === 'gespeichert') melde('PDF gespeichert')
  }
  const zettel = () => {
    if (!job) throw new Error('kein Job')
    return stundenzettel(monat, job, kontextVon(z, Date.now()))
  }
  const zettelBrett = (): Promise<Brett> => zeichneZettel(zettel(), { monat, name: e.teilenName, job: jobs.length > 1 || job?.name !== 'Mein Job' ? (job?.name ?? '') : '', stand: h })
  const kalender = async () => {
    const termine = eigeneTermine(z.tage, z.vorlagen, {
      von: kalWeite === 'monat' ? ersterVon(monat) : h, bis: kalWeite === 'monat' ? letzterVon(monat) : letzterEintrag, mitUrlaub: true, mitNotizen: kalNotizen,
      jobNamen: jobs.length > 1 ? new Map(jobs.map((j) => [j.id, j.name])) : null,
    })
    if (termine.length === 0) return melde('In diesem Zeitraum steht nichts, das in den Kalender könnte.')
    speichereDatei(new Blob([icsDatei(termine, { name: 'Arbeit', erinnerung: e.erinnerung, jetzt: Date.now() })], { type: 'text/calendar;charset=utf-8' }), `arbeitsplan-${kalWeite === 'monat' ? dateiMonat(monat) : 'ab-heute'}.ics`)
    melde(`${anzahl(termine.length, 'Termin', 'Termine')} in der Datei`)
  }

  return (
    <div className="seite zwei">
      <header className="seitenkopf ganz"><h1>Teilen</h1></header>
      <div className="monatsschritt ganz">
        <button className="rundknopf" aria-label="Monat davor" onClick={() => setMonat(monatPlus(monat, -1))}><Symbol name="links" /></button>
        <button onClick={() => setWahl(true)}>{monatLang(monat)}</button>
        <button className="rundknopf" aria-label="Monat danach" onClick={() => setMonat(monatPlus(monat, 1))}><Symbol name="rechts" /></button>
      </div>
      <section className="bogen">
        <h2>Plan als Link verschicken</h2>
        <p>Wer den Link öffnet, sieht deinen Plan und kann ihn behalten. Eine App oder ein Konto braucht niemand.</p>
        <button className="knopf" disabled={!hatEintraege} onClick={() => setLinkFenster(true)}><Symbol name="link" />Link erstellen</button>
        {!hatEintraege ? <p className="hinweis">Trag zuerst ein paar Schichten ein.</p> : null}
      </section>
      <section className="bogen">
        <h2>Bild oder PDF</h2>
        {bild ? <img className="vorschaubild" src={bild} alt={`Arbeitsplan ${monatLang(monat)} als Bild`} width={1080} height={1350} style={{ height: 'auto' }} /> : <div style={{ aspectRatio: '1080 / 1300', background: 'var(--blatt2)', borderRadius: 10 }} />}
        <div className="knoepfe">
          <button className="knopf" disabled={arbeitet} onClick={tu(bilddatei)}><Symbol name="bild" />Bild</button>
          <button className="knopf zweit" disabled={arbeitet} onClick={tu(pdfdatei)}><Symbol name="notiz" />PDF</button>
          <button className="knopf zweit" disabled={arbeitet} onClick={tu(async () => drucke([await zeichneMonat(auftrag, 'quer')], true))}><Symbol name="drucken" />Drucken</button>
        </div>
        <p className="hinweis">PDF und Druck sind im Querformat A4, passend für den Kühlschrank. Lohn steht nie darauf.</p>
        <details className="falt"><summary>Was soll drauf sein?<Symbol name="unten" groesse={20} /></summary><div>
          <Eingabe text="Name auf dem Plan (freiwillig)" wert={e.teilenName} platzhalter="z. B. dein Vorname" lies={(s) => { aendereEinstellungen({ teilenName: s.trim().slice(0, 40) }); return true }} />
          <Schalter text="Kranktage als „krank“ zeigen" dazu="Sonst steht dort „frei“." an={krank} setze={setKrank} />
          <Schalter text="Notizen auf PDF und Druck" an={notizen} setze={setNotizen} />
        </div></details>
      </section>
      <section className="bogen">
        <h2>In den Handy-Kalender</h2>
        <p>Deine Schichten als Termine, mit Erinnerung.</p>
        <Auswahl name="Zeitraum" wert={kalWeite} setze={setKalWeite} werte={[['alles', 'Alles ab heute'], ['monat', monatLang(monat)]]} />
        <label className="feld"><span>Erinnerung</span>
          <select value={e.erinnerung} onChange={(x) => aendereEinstellungen({ erinnerung: x.target.value as Einstellungen['erinnerung'] })}>
            <option value="keine">keine</option><option value="30">30 Minuten vorher</option><option value="60">1 Stunde vorher</option><option value="120">2 Stunden vorher</option><option value="vorabend">am Abend davor um 20 Uhr</option>
          </select>
        </label>
        <Schalter text="Notizen mitnehmen" an={kalNotizen} setze={setKalNotizen} />
        <button className="knopf" disabled={arbeitet || !hatEintraege} onClick={tu(kalender)}><Symbol name="wecker" />Kalenderdatei laden</button>
        <KalenderHilfe />
      </section>
      <section className="bogen">
        <h2>Stundenzettel</h2>
        <p>{monatLang(monat)} mit Beginn, Ende, Pause und Summe, zum Abgeben oder Vergleichen mit der Abrechnung.</p>
        {jobs.length > 1 ? <label className="feld"><span>Job</span><select value={job?.id} onChange={(x) => setJobId(x.target.value)}>{jobs.map((j) => <option key={j.id} value={j.id}>{j.name}</option>)}</select></label> : null}
        <div className="knoepfe">
          <button className="knopf" disabled={arbeitet} onClick={tu(async () => { if ((await teileDatei(await pdfAus([await zettelBrett()], `Stundenzettel ${monatLang(monat)}`), `stundenzettel-${dateiMonat(monat)}.pdf`, `Stundenzettel ${monatLang(monat)}`)) === 'gespeichert') melde('PDF gespeichert') })}><Symbol name="notiz" />PDF</button>
          <button className="knopf zweit" disabled={arbeitet} onClick={tu(async () => drucke([await zettelBrett()], false))}><Symbol name="drucken" />Drucken</button>
          <button className="knopf zweit" disabled={arbeitet} onClick={tu(async () => { speichereDatei(new Blob([zettelAlsCsv(zettel(), (d) => z.tage.get(d)?.notiz)], { type: 'text/csv;charset=utf-8' }), `stundenzettel-${dateiMonat(monat)}.csv`); melde('Tabelle gespeichert') })}><Symbol name="muster" />Excel (CSV)</button>
        </div>
      </section>
      {z.plaene.length > 0 ? (
        <section className="bogen">
          <h2>Pläne von anderen</h2>
          <div className="werte">{z.plaene.map((p) => <div key={p.id} style={{ alignItems: 'center' }}><span>{p.name || 'Ohne Namen'}<small className="hinweis" style={{ display: 'block' }}>Stand {datumMitTag(p.stand)}</small></span><button className="knopf weg klein" onClick={() => setWegPlan(p.id)}>Entfernen</button></div>)}</div>
          <p className="hinweis">Zum Ansehen auf der Seite „Plan“ oben umschalten.</p>
        </section>
      ) : null}
      {wegPlan ? <Frage titel="Plan entfernen?" ja="Entfernen" text="Er verschwindet nur von deinem Gerät." zu={() => setWegPlan(null)} tu={() => loeschePlan(wegPlan)} /> : null}
      {wahl ? <Monatswahl monat={monat} setze={setMonat} zu={() => setWahl(false)} /> : null}
      {linkFenster ? (
        <Fenster titel="Plan als Link" zu={() => setLinkFenster(false)}>
          <div className="felder">
            <Auswahl name="Zeitraum" wert={weite} setze={setWeite} werte={[['1', monatName(monat)], ['3', '3 Monate'], ['alles', 'Alles ab jetzt']]} />
            <Eingabe text="Dein Name (freiwillig)" wert={e.teilenName} platzhalter="Damit klar ist, wessen Plan das ist" lies={(s) => { aendereEinstellungen({ teilenName: s.trim().slice(0, 40) }); return true }} />
            <Schalter text="Urlaub als Urlaub zeigen" dazu="Sonst steht dort „frei“." an={e.urlaubTeilen} setze={(urlaubTeilen) => aendereEinstellungen({ urlaubTeilen })} />
            <div className="kasten">
              <p><b>Das ist drin:</b> {anzahl(schichten, 'Schicht', 'Schichten')} mit Name und Uhrzeit, freie Tage{e.urlaubTeilen ? ', Urlaub' : ''}{e.teilenName ? `, dein Name „${e.teilenName}“` : ''}, dein Bundesland für die Feiertage.</p>
              <p><b>Das ist nicht drin:</b> Lohn, Stunden, Notizen, Tausch. Kranktage stehen als „frei“ da.</p>
            </div>
            <div className="knoepfe">
              {kannTeilen ? <button className="knopf" onClick={() => void teileLink()}><Symbol name="teilen" />Link verschicken</button> : null}
              <button className={`knopf${kannTeilen ? ' zweit' : ''}`} onClick={() => void kopiere()}><Symbol name="kopieren" />Link kopieren</button>
            </div>
            <input type="text" readOnly value={link} aria-label="Link zum Plan" onFocus={(x) => x.target.select()} style={{ fontSize: 16, color: 'var(--tinte2)' }} />
            <p className="hinweis">Der Plan steckt im Link selbst. Wer den Link hat, kann ihn lesen, also schick ihn nur Leuten, die das dürfen. Änderst du später etwas, verschick einfach einen neuen Link.</p>
          </div>
        </Fenster>
      ) : null}
    </div>
  )
}
