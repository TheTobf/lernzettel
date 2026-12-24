// Ein Job: Vertrag, Lohn, Zuschläge, Überstunden-Konto. Alles freiwillig.
import { useState } from 'react'
import { MINIJOB_STAND, minijobGrenze } from '../kern/auswertung.ts'
import { jahrVon } from '../kern/datum.ts'
import { dauerPlusMinus, euro, komma, leseStunden, leseZahl, stundenEingabe, tageZahl, uhr } from '../kern/format.ts'
import { kennung, neuerJob, type Job } from '../kern/modell.ts'
import { heute } from '../kern/zeit.ts'
import { loescheJob, melde, speichereJob, speichereVorlagen, useZustand } from '../daten/speicher.ts'
import { Auswahl, Eingabe, Frage, Schalter, Tagwahl, Zeitfeld } from '../ui/teile.tsx'
import { Symbol } from '../ui/Symbol.tsx'
import { Unterseite } from '../ui/Unterseite.tsx'
import { geheZu, zurueck } from '../ui/weg.ts'

const zusammenfassung = (j: Job): string => [
  j.soll ? `${stundenEingabe(j.soll.minuten).replace(':30', ',5')} Std ${j.soll.art === 'woche' ? 'pro Woche' : 'im Monat'}` : '',
  j.lohn ? `${euro(j.lohn.cent)} ${j.lohn.art === 'stunde' ? 'pro Stunde' : 'im Monat'}` : '',
  j.minijob ? 'Minijob' : '',
].filter(Boolean).join(', ') || 'Stunden und Lohn noch nicht angegeben'

export function Jobs() {
  const z = useZustand()
  const jobs = z.jobs.filter((j) => !j.archiv)
  const neu = () => {
    const j = neuerJob(kennung(), `Job ${jobs.length + 1}`, Math.max(0, ...z.jobs.map((x) => x.reihe)) + 1)
    speichereJob(j)
    speichereVorlagen([{ id: kennung(), jobId: j.id, art: 'arbeit', name: j.name, kuerzel: String(jobs.length + 1), farbe: 'lagune', von: 540, bis: 780, pause: 0, reihe: 50 + jobs.length }])
    geheZu(`/mehr/jobs/${j.id}`)
  }
  return (
    <Unterseite titel="Jobs">
      <ul className="liste">
        {jobs.map((j) => (
          <li key={j.id}><button onClick={() => geheZu(`/mehr/jobs/${j.id}`)}><Symbol name="job" /><span>{j.name}<small>{zusammenfassung(j)}</small></span><Symbol name="rechts" groesse={20} /></button></li>
        ))}
      </ul>
      <button className="knopf zweit" onClick={neu}><Symbol name="plus" />Weiteren Job anlegen</button>
      <p className="hinweis" style={{ padding: '0 4px' }}>Jeder Job hat eigene Schichten, Stunden und einen eigenen Lohn. Für einen zweiten Job legt die App gleich eine erste Schicht an, die du anpassen kannst.</p>
    </Unterseite>
  )
}

export function JobBearbeiten({ id }: { id: string }) {
  const z = useZustand()
  const j = z.jobs.find((x) => x.id === id)
  const [weg, setWeg] = useState(false)
  if (!j) return <Unterseite titel="Job" hoch="/mehr/jobs"><section className="bogen"><p>Diesen Job gibt es nicht mehr.</p></section></Unterseite>
  const setze = (teil: Partial<Job>) => speichereJob({ ...j, ...teil })
  const jahr = jahrVon(heute(Date.now()))
  const mehrere = z.jobs.filter((x) => !x.archiv).length > 1
  const grenze = minijobGrenze(jahr)
  const naechste = minijobGrenze(jahr + 1)
  const prozentLies = (s: string): number | null | undefined => {
    if (s.trim() === '' || s.trim() === '0') return null
    const n = leseZahl(s)
    return n !== null && n > 0 && n <= 500 ? n : undefined
  }
  const zuschlag = (feld: 'nacht' | 'sonntag' | 'feiertag') => (s: string): boolean => {
    const n = prozentLies(s)
    if (n === undefined) return false
    setze({ zuschlaege: { ...j.zuschlaege, [feld]: n } })
    return true
  }
  const prozentText = (n: number | null) => (n === null ? '' : komma(n, Number.isInteger(n) ? 0 : 1))
  return (
    <Unterseite titel={j.name} hoch="/mehr/jobs">
      <section className="bogen">
        <Eingabe text="Name" wert={j.name} lies={(s) => { if (!s.trim()) return false; setze({ name: s.trim().slice(0, 40) }); return true }} fehler="Der Job braucht einen Namen." />
        <p className="hinweis">Alles Weitere ist freiwillig. Mit Vertragsstunden zeigt die App Soll und Überstunden, mit Lohn den geschätzten Verdienst.</p>
      </section>
      <section className="bogen">
        <h2>Stunden laut Vertrag</h2>
        <Auswahl name="Stunden pro" wert={j.soll?.art ?? 'woche'} setze={(art) => { if (j.soll) setze({ soll: { ...j.soll, art } }) ; else setze({ soll: { art, minuten: art === 'woche' ? 2400 : 2580 } }) }} werte={[['woche', 'pro Woche'], ['monat', 'pro Monat']]} />
        <Eingabe text={j.soll?.art === 'monat' ? 'Stunden im Monat' : 'Stunden pro Woche'} einheit="Std" tastatur="text" platzhalter="z. B. 38,5" wert={j.soll ? stundenEingabe(j.soll.minuten) : ''}
          hinweis="Als 38,5 oder 38:30. Leer lassen, wenn es kein Soll gibt." fehler="Bitte eine Zahl wie 38,5 eingeben."
          lies={(s) => {
            if (!s.trim()) { setze({ soll: null }); return true }
            const m = leseStunden(s)
            if (m === null || m <= 0 || m > 744 * 60) return false
            setze({ soll: { art: j.soll?.art ?? 'woche', minuten: m } })
            return true
          }} />
        {j.soll ? (
          <>
            <div className="feld"><span>Verteilt auf</span><Tagwahl name="Arbeitstage laut Vertrag" tage={j.solltage} setze={(solltage) => solltage.length && setze({ solltage })} /><small>Bei Schichtarbeit mit 5 Tagen pro Woche passt Mo–Fr, auch wenn du am Wochenende arbeitest.</small></div>
            {j.soll.art === 'woche' ? <Schalter text="Feiertage zählen als erfüllt" dazu="Ein Feiertag unter der Woche senkt dann das Soll." an={j.feiertagFrei} setze={(feiertagFrei) => setze({ feiertagFrei })} /> : null}
          </>
        ) : null}
      </section>
      {j.soll ? (
        <section className="bogen">
          <h2>Überstunden-Konto</h2>
          <Eingabe text="Startwert" einheit="Std" platzhalter="0" wert={j.konto.start ? stundenEingabe(j.konto.start).replace('-', '−') : ''} hinweis={j.konto.start ? `Das Konto beginnt mit ${dauerPlusMinus(j.konto.start)} Std.` : 'Zum Beispiel 12:30 oder −4, wenn du schon Über- oder Minusstunden hast.'}
            lies={(s) => { const m = s.trim() ? leseStunden(s) : 0; if (m === null) return false; setze({ konto: { ...j.konto, start: m } }); return true }} />
          <label className="feld"><span>Zählt ab</span><input type="date" value={j.konto.ab ?? ''} onChange={(e) => setze({ konto: { ...j.konto, ab: e.target.value || null } })} /><small>Leer heißt: ab deinem ersten Eintrag.</small></label>
        </section>
      ) : null}
      <section className="bogen">
        <h2>Lohn</h2>
        <Auswahl name="Lohn pro" wert={j.lohn?.art ?? 'stunde'} setze={(art) => setze({ lohn: { art, cent: j.lohn?.cent ?? 0 } })} werte={[['stunde', 'pro Stunde'], ['monat', 'fest im Monat']]} />
        <Eingabe text={j.lohn?.art === 'monat' ? 'Bruttogehalt im Monat' : 'Bruttolohn pro Stunde'} einheit="€" tastatur="decimal" platzhalter="z. B. 15,50" wert={j.lohn?.cent ? komma(j.lohn.cent / 100, 2) : ''} hinweis="Bleibt auf deinem Gerät und wird nie mit geteilt." fehler="Bitte einen Betrag wie 15,50 eingeben."
          lies={(s) => { if (!s.trim()) { setze({ lohn: null }); return true } const n = leseZahl(s); if (n === null || n <= 0 || n > 100_000) return false; setze({ lohn: { art: j.lohn?.art ?? 'stunde', cent: Math.round(n * 100) } }); return true }} />
        <Schalter text="Das ist ein Minijob" dazu={`Zeigt die Grenze: ${euro(grenze.cent).replace(',00', '')} im Monat (${grenze.jahr})${naechste.jahr !== grenze.jahr ? `, ${euro(naechste.cent).replace(',00', '')} (${naechste.jahr})` : ''}. Stand ${MINIJOB_STAND}, ohne Gewähr.`} an={j.minijob} setze={(minijob) => setze({ minijob })} />
        {j.lohn ? (
          <details className="falt">
            <summary>Zuschläge und bezahlte freie Tage<Symbol name="unten" groesse={20} /></summary>
            <div>
              <div className="nebeneinander">
                <Eingabe text="Nacht" einheit="%" tastatur="decimal" platzhalter="aus" wert={prozentText(j.zuschlaege.nacht)} lies={zuschlag('nacht')} />
                <Eingabe text="Sonntag" einheit="%" tastatur="decimal" platzhalter="aus" wert={prozentText(j.zuschlaege.sonntag)} lies={zuschlag('sonntag')} />
                <Eingabe text="Feiertag" einheit="%" tastatur="decimal" platzhalter="aus" wert={prozentText(j.zuschlaege.feiertag)} lies={zuschlag('feiertag')} />
              </div>
              <div className="nebeneinander">
                <Zeitfeld text="Nacht von" wert={j.zuschlaege.nachtVon} setze={(nachtVon) => setze({ zuschlaege: { ...j.zuschlaege, nachtVon } })} />
                <Zeitfeld text="bis" wert={j.zuschlaege.nachtBis} setze={(nachtBis) => setze({ zuschlaege: { ...j.zuschlaege, nachtBis } })} />
              </div>
              <p className="hinweis">Nachtstunden sind die Stunden von {uhr(j.zuschlaege.nachtVon)} bis {uhr(j.zuschlaege.nachtBis)} Uhr. Der Nachtzuschlag kommt zu Sonntag oder Feiertag dazu. Ist ein Feiertag an einem Sonntag, zählt nur der höhere von beiden.</p>
              {j.lohn.art === 'stunde' ? <Schalter text="Urlaub, Krankheit und Feiertage mitrechnen" dazu="Mit den Stunden, die sonst geplant waren." an={j.bezahltFrei} setze={(bezahltFrei) => setze({ bezahltFrei })} /> : j.soll ? null : <p className="hinweis">Für Zuschläge beim festen Gehalt braucht die App auch die Vertragsstunden.</p>}
            </div>
          </details>
        ) : null}
      </section>
      <section className="bogen">
        <h2>Urlaub</h2>
        <div className="nebeneinander">
          <Eingabe text="Tage im Jahr" tastatur="decimal" platzhalter="z. B. 28" wert={j.urlaubstage === null ? '' : tageZahl(j.urlaubstage)}
            lies={(s) => { if (!s.trim()) { setze({ urlaubstage: null }); return true } const n = leseZahl(s); if (n === null || n < 0 || n > 366) return false; setze({ urlaubstage: n }); return true }} />
          {[jahr, jahr + 1].map((x) => (
            <Eingabe key={x} text={`Rest für ${x}`} tastatur="decimal" platzhalter="0" wert={j.resturlaub[x] ? tageZahl(j.resturlaub[x] ?? 0) : ''}
              lies={(s) => { const n = s.trim() ? leseZahl(s) : 0; if (n === null || Math.abs(n) > 366) return false; setze({ resturlaub: { ...j.resturlaub, [x]: n } }); return true }} />
          ))}
        </div>
        <p className="hinweis">„Rest“ sind übrige Tage aus dem Jahr davor.</p>
      </section>
      {mehrere ? <button className="knopf weg" onClick={() => setWeg(true)}><Symbol name="papierkorb" groesse={20} />Job löschen</button> : null}
      {weg ? <Frage titel={`„${j.name}“ löschen?`} ja="Löschen" zu={() => setWeg(false)} text="Der Job und seine Stifte verschwinden aus der Auswahl. Schon eingetragene Tage bleiben im Kalender stehen."
        tu={() => {
          const benutzt = [...z.tage.values()].some((t) => t.eintraege.some((e) => e.jobId === j.id))
          if (benutzt) { setze({ archiv: true }); speichereVorlagen(z.vorlagen.filter((v) => v.jobId === j.id).map((v) => ({ ...v, archiv: true }))) } else loescheJob(j.id)
          melde(`„${j.name}“ gelöscht`)
          zurueck('/mehr/jobs')
        }} /> : null}
    </Unterseite>
  )
}
