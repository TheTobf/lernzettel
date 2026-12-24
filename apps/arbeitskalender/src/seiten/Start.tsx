// Erster Start in drei kurzen Schritten – jeder lässt sich überspringen.
import { useState } from 'react'
import { LAENDER, type Land } from '../kern/feiertage.ts'
import type { Arbeitsweise, Vorlage } from '../kern/modell.ts'
import { plusTage, montagVon } from '../kern/datum.ts'
import { heute } from '../kern/zeit.ts'
import { uhrDauer, hatZeiten, pausenVorschlag } from '../kern/schicht.ts'
import { wendeMusterAn } from '../kern/malen.ts'
import { ABWESEND, VORSCHLAEGE } from '../daten/start.ts'
import { aendereEinstellungen, aendereTage, jetztZustand, melde, richteEin, useZustand } from '../daten/speicher.ts'
import { geraet, istInstalliert } from '../ui/geraet.ts'
import { Weltwahl } from './Aussehen.tsx'
import { Marke, Tagwahl, Zeitfeld } from '../ui/teile.tsx'
import { geheZu } from '../ui/weg.ts'
import { Installieren } from './Hilfe.tsx'
import { SicherungLaden } from './Sicherung.tsx'
import { Fenster } from '../ui/teile.tsx'

const WEISEN: [Arbeitsweise, string, string][] = [
  ['schichten', 'In Schichten', 'Früh, Spät, Nacht oder ähnlich'],
  ['fest', 'An festen Tagen', 'Jede Woche gleich, zum Beispiel Mo–Fr'],
  ['gemischt', 'Immer anders', 'Mal so, mal so, auch mit mehreren Jobs'],
]

export function Start() {
  const z = useZustand()
  const [schritt, setSchritt] = useState(0)
  const [weise, setWeise] = useState<Arbeitsweise>('schichten')
  const [vorlagen, setVorlagen] = useState(VORSCHLAEGE.schichten)
  const [tage, setTage] = useState([0, 1, 2, 3, 4])
  const [fenster, setFenster] = useState<'laden' | 'installieren' | null>(null)
  const g = geraet()

  const fertig = () => {
    const mitPause = vorlagen.map((v) => (hatZeiten(v) ? { ...v, pause: v.pause === 0 ? 0 : pausenVorschlag(uhrDauer(v.von, v.bis)) } : v))
    const job = richteEin({ arbeitsweise: weise }, [...mitPause, ...ABWESEND], weise === 'fest' ? { solltage: tage.length ? tage : [0, 1, 2, 3, 4] } : {})
    if (weise === 'fest' && tage.length > 0) {
      // Feste Tage gleich für die nächsten drei Monate eintragen; lässt sich rückgängig machen.
      const j = jetztZustand()
      const v = j.vorlagen.find((x) => x.art === 'arbeit')
      const von = plusTage(heute(Date.now()), 1)
      const e = wendeMusterAn({ felder: [0, 1, 2, 3, 4, 5, 6].map((t) => (tage.includes(t) && v ? v.id : null)), start: montagVon(von), von, bis: plusTage(von, 91), feiertageAuslassen: true, vorhandenes: 'behalten' }, j.tage, j.vorlagen, job.id, j.feiertag)
      aendereTage(e.tage, `${e.schichten} Arbeitstage für drei Monate eingetragen`)
    } else melde('Fertig. Such dir unten einen Stift aus.')
    geheZu('/', { ersetzen: true })
  }
  const weiter = () => (schritt < 2 ? setSchritt(schritt + 1) : fertig())
  const setzeZeit = (i: number, teil: Partial<Vorlage>) => setVorlagen(vorlagen.map((v, n) => (n === i ? { ...v, ...teil } : v)))

  return (
    <div className="start">
      <div className="zeile zwischen">
        <div className="punkte" role="img" aria-label={`Schritt ${schritt + 1} von 3`}>{[0, 1, 2].map((i) => <i key={i} className={i <= schritt ? 'an' : ''} />)}</div>
        <button className="knopf leicht klein" style={{ color: 'var(--tinte)' }} onClick={fertig}>Überspringen</button>
      </div>
      <div className="inhalt" key={schritt}>
        {schritt === 0 ? (
          <>
            <h1>Dein Arbeitskalender</h1>
            <p>Schichten eintragen, Stunden sehen, Plan verschicken. Ohne Konto, alles bleibt auf deinem Gerät.</p>
            <label className="feld"><span>In welchem Bundesland arbeitest du?</span>
              <select value={z.einstellungen.land} onChange={(e) => aendereEinstellungen({ land: e.target.value as Land })}>
                {Object.entries(LAENDER).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
              </select>
              <small>Damit die Feiertage stimmen.</small>
            </label>
            {g === 'iphone' && !istInstalliert() ? (
              <div className="wahlkarte" style={{ cursor: 'default', gap: 8 }}>
                <b>Auf dem iPhone zuerst auf den Home-Bildschirm</b>
                <span className="klein">Safari löscht Daten von Webseiten nach einer Weile. Liegt die App auf dem Home-Bildschirm, bleiben deine Einträge. Am besten gleich jetzt, bevor du etwas einträgst.</span>
                <button className="knopf klein" onClick={() => setFenster('installieren')}>So geht es</button>
              </div>
            ) : null}
            <button className="knopf leicht" style={{ justifySelf: 'start', color: 'var(--tinte)', textDecoration: 'underline', textUnderlineOffset: 4, padding: 0 }} onClick={() => setFenster('laden')}>Ich habe schon eine Sicherung</button>
          </>
        ) : schritt === 1 ? (
          <>
            <h1>Welche Farbe magst du?</h1>
            <p>Du kannst sie jederzeit ändern.</p>
            <Weltwahl />
          </>
        ) : (
          <>
            <h1>Wie arbeitest du?</h1>
            <div className="felder" style={{ gap: 9 }} role="group" aria-label="Wie arbeitest du?">
              {WEISEN.map(([w, t, u]) => <button key={w} className="wahlkarte" aria-pressed={w === weise} onClick={() => { setWeise(w); setVorlagen(VORSCHLAEGE[w]) }}><b>{t}</b><span className="klein leise">{u}</span></button>)}
            </div>
            {weise === 'fest' ? <Tagwahl name="Arbeitstage" tage={tage} setze={setTage} /> : null}
            <div className="felder" style={{ gap: 8 }}>
              <p className="klein" style={{ fontWeight: 600 }}>Stimmen die Zeiten? Tippe zum Ändern.</p>
              {vorlagen.map((v, i) => (
                <div className="zeitreihe" key={v.name}>
                  <Marke kuerzel={v.name} farbe={v.farbe} />
                  <Zeitfeld versteckt text={`${v.name}: Beginn`} wert={v.von ?? 0} setze={(von) => setzeZeit(i, { von })} />
                  <Zeitfeld versteckt text={`${v.name}: Ende`} wert={v.bis ?? 0} setze={(bis) => setzeZeit(i, { bis })} />
                </div>
              ))}
              {weise === 'fest' ? <p className="klein leise">Die nächsten drei Monate trage ich dir gleich ein, ohne Feiertage.</p> : null}
            </div>
          </>
        )}
      </div>
      <div className="knoepfe" style={{ position: 'sticky', bottom: 0, paddingTop: 8, background: 'var(--wand)' }}>
        {schritt > 0 ? <button className="knopf zweit" style={{ flex: '0 0 auto', background: 'var(--wand2)' }} onClick={() => setSchritt(schritt - 1)}>Zurück</button> : null}
        <button className="knopf" onClick={weiter}>{schritt < 2 ? 'Weiter' : 'Los geht es'}</button>
      </div>
      {fenster === 'laden' ? <Fenster titel="Sicherung laden" zu={() => setFenster(null)}><SicherungLaden fertig={() => setFenster(null)} /></Fenster> : null}
      {fenster === 'installieren' ? <Fenster titel="Auf den Home-Bildschirm" zu={() => setFenster(null)}><Installieren /></Fenster> : null}
    </div>
  )
}
