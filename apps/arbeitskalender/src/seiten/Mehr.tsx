import { useState } from 'react'
import { LAENDER, type Land } from '../kern/feiertage.ts'
import { datumMitTag, tagInWorten } from '../kern/format.ts'
import { suche, type Treffer } from '../kern/suche.ts'
import { heute } from '../kern/zeit.ts'
import { aendereEinstellungen, useZustand } from '../daten/speicher.ts'
import { WELT_NAMEN } from '../farben/farben.ts'
import { istInstalliert } from '../ui/geraet.ts'
import { Symbol } from '../ui/Symbol.tsx'
import { Schalter } from '../ui/teile.tsx'
import { Unterseite } from '../ui/Unterseite.tsx'
import { geheZu } from '../ui/weg.ts'

declare const __STAND__: string

export function Mehr() {
  const z = useZustand()
  const jobs = z.jobs.filter((j) => !j.archiv)
  const zeile = (ziel: string, symbol: string, text: string, dazu: string) => (
    <li key={ziel}><a href={`#${ziel}`} onClick={(e) => { e.preventDefault(); geheZu(ziel) }}><Symbol name={symbol} /><span>{text}<small>{dazu}</small></span><Symbol name="rechts" groesse={20} /></a></li>
  )
  return (
    <div className="seite zwei">
      <header className="seitenkopf ganz"><h1>Mehr</h1></header>
      <ul className="liste">
        {zeile('/mehr/schichten', 'farbe', 'Meine Schichten', z.vorlagen.filter((v) => !v.archiv && v.art === 'arbeit').map((v) => v.name).slice(0, 4).join(', ') || 'Noch keine')}
        {zeile('/muster', 'muster', 'Wochenmuster eintragen', 'Viele Wochen auf einmal')}
        {zeile(jobs.length === 1 ? `/mehr/jobs/${jobs[0]?.id}` : '/mehr/jobs', 'job', jobs.length === 1 ? 'Mein Job' : 'Meine Jobs', 'Vertragsstunden, Lohn, Urlaub, Überstunden')}
        {jobs.length === 1 ? zeile('/mehr/jobs', 'plus', 'Weiterer Job', 'Mit eigenen Schichten und Stunden') : null}
        {zeile('/suche', 'suche', 'Suchen', 'In Notizen, Schichten und Tausch')}
      </ul>
      <ul className="liste">
        {zeile('/mehr/aussehen', 'halb', 'Farbe und Aussehen', `${WELT_NAMEN[z.einstellungen.farbwelt]}, hell oder dunkel`)}
        {zeile('/mehr/einstellungen', 'plan', 'Feiertage und Anzeige', LAENDER[z.einstellungen.land])}
        {zeile('/mehr/sicherung', 'sicherung', 'Sicherung', z.einstellungen.letzteSicherung ? 'Speichern, laden, alles löschen' : 'Noch nie gesichert')}
        {istInstalliert() ? null : zeile('/mehr/installieren', 'handy', 'Auf den Startbildschirm', 'Wie eine richtige App, auch ohne Internet')}
      </ul>
      <ul className="liste">
        {zeile('/mehr/rechnen', 'info', 'So wird gerechnet', 'Stunden, Überstunden, Verdienst')}
        {zeile('/mehr/daten', 'schloss', 'Deine Daten', 'Alles bleibt auf diesem Gerät')}
      </ul>
      <p className="hinweis ganz" style={{ textAlign: 'center' }}>Fassung vom {new Date(__STAND__).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Berlin' })}</p>
    </div>
  )
}

export function EinstellungenSeite() {
  const { einstellungen: e } = useZustand()
  return (
    <Unterseite titel="Feiertage und Anzeige">
      <section className="bogen">
        <label className="feld"><span>Bundesland, in dem du arbeitest</span>
          <select value={e.land} onChange={(x) => aendereEinstellungen({ land: x.target.value as Land })}>{Object.entries(LAENDER).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
          <small>Es zählt der Ort der Arbeit, nicht der Wohnort.</small>
        </label>
        {e.land === 'BY' ? (
          <>
            <Schalter text="Mariä Himmelfahrt (15.8.)" dazu="Gilt in den meisten Gemeinden in Bayern." an={e.regional.mariae !== false} setze={(mariae) => aendereEinstellungen({ regional: { ...e.regional, mariae } })} />
            <Schalter text="Augsburger Friedensfest (8.8.)" dazu="Nur in der Stadt Augsburg." an={e.regional.friedensfest === true} setze={(friedensfest) => aendereEinstellungen({ regional: { ...e.regional, friedensfest } })} />
          </>
        ) : null}
        {e.land === 'SN' || e.land === 'TH' ? <Schalter text="Fronleichnam" dazu="Nur in einigen katholischen Gemeinden." an={e.regional.fronleichnam === true} setze={(fronleichnam) => aendereEinstellungen({ regional: { ...e.regional, fronleichnam } })} /> : null}
      </section>
      <section className="bogen">
        <Schalter text="Einstempeln anbieten" dazu="Zeigt an Arbeitstagen einen Knopf, um echte Zeiten zu erfassen." an={e.stempeluhr} setze={(stempeluhr) => aendereEinstellungen({ stempeluhr })} />
        <Schalter text="Kalenderwochen zeigen" an={e.kwZeigen} setze={(kwZeigen) => aendereEinstellungen({ kwZeigen })} />
      </section>
    </Unterseite>
  )
}

export function Suche() {
  const z = useZustand()
  const [frage, setFrage] = useState('')
  const h = heute(Date.now())
  const erg = suche(frage, z.tage, z.vorlagen, z.jobs, z.feiertag, h)
  const liste = (titel: string, treffer: Treffer[]) => treffer.length === 0 ? null : (
    <section className="felder" style={{ gap: 6 }}>
      <h2 style={{ fontSize: 17, padding: '0 6px' }}>{titel}</h2>
      <ul className="liste">
        {treffer.map((t, i) => <li key={`${t.datum}${i}`}><button onClick={() => geheZu(`/tag/${t.datum}`)}><Symbol name={t.wo === 'notiz' ? 'notiz' : t.wo === 'tausch' ? 'tausch' : t.wo === 'feiertag' ? 'stern' : 'plan'} /><span>{t.text}<small>{datumMitTag(t.datum)}{t.datum.slice(0, 4)}{Math.abs(Date.parse(t.datum) - Date.parse(h)) < 3 * 86_400_000 ? ` (${tagInWorten(t.datum, h)})` : ''}</small></span></button></li>)}
      </ul>
    </section>
  )
  return (
    <Unterseite titel="Suchen">
      <input type="search" value={frage} onChange={(e) => setFrage(e.target.value)} placeholder="z. B. Zahnarzt, Nacht oder ein Name" aria-label="Suchbegriff" autoFocus style={{ background: 'var(--blatt)' }} />
      {frage.trim() === '' ? <p className="leise" style={{ padding: '0 6px' }}>Durchsucht Notizen, Schichten, Tausch-Merker und Feiertage mit Einträgen.</p>
        : erg.kommend.length + erg.vergangen.length === 0 ? <p style={{ padding: '0 6px' }}>Nichts gefunden zu „{frage.trim()}“.</p> : null}
      {liste('Kommt noch', erg.kommend)}
      {liste('War schon', erg.vergangen)}
      {erg.mehr ? <p className="hinweis" style={{ padding: '0 6px' }}>Es gibt noch mehr. Ein weiteres Wort grenzt die Suche ein.</p> : null}
    </Unterseite>
  )
}
