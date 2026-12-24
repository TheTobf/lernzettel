// Sicherung speichern und laden – der einzige Schutz, wenn das Gerät verloren geht.
import { useRef, useState } from 'react'
import { anzahl, datumZahl, uhrVon } from '../kern/format.ts'
import { leseSicherung, schreibeSicherung, type Bestand, type Gelesen } from '../kern/sicherung.ts'
import { heute, ortszeit } from '../kern/zeit.ts'
import { aendereEinstellungen, allesGespeichert, bestand, ersetzeAlles, jetztZustand, melde, useZustand } from '../daten/speicher.ts'
import { teileDatei } from '../bild/ausgabe.ts'
import { Symbol } from '../ui/Symbol.tsx'
import { Frage } from '../ui/teile.tsx'
import { Unterseite } from '../ui/Unterseite.tsx'
import { geheZu } from '../ui/weg.ts'

export async function speichereSicherung(): Promise<void> {
  await allesGespeichert()
  const jetzt = Date.now()
  // Der Zeitpunkt dieser Sicherung gehört schon mit hinein.
  const b = bestand()
  const text = schreibeSicherung({ ...b, einstellungen: { ...b.einstellungen, letzteSicherung: jetzt } }, jetzt)
  const erg = await teileDatei(new Blob([text], { type: 'application/json' }), `arbeitskalender-sicherung-${heute(jetzt)}.json`, 'Sicherung Arbeitskalender')
  if (erg === 'abgebrochen') return
  aendereEinstellungen({ letzteSicherung: jetzt, sicherungSpaeter: null })
  melde('Sicherung gespeichert')
}

const GRUENDE: Record<Extract<Gelesen, { ok: false }>['grund'], string> = {
  keinJson: 'Diese Datei lässt sich nicht lesen. Eine Sicherung heißt „arbeitskalender-sicherung-…json“.',
  fremd: 'Das ist keine Sicherung dieser App.',
  zuneu: 'Diese Sicherung stammt aus einer neueren Fassung der App. Lade die Seite neu und versuch es noch einmal.',
  leer: 'In dieser Sicherung steht nichts.',
}

/** Stand vor dem Laden, damit man es sich anders überlegen kann */
let vorher: Bestand | null = null

export function SicherungLaden({ fertig }: { fertig?: () => void }) {
  const z = useZustand()
  const feld = useRef<HTMLInputElement>(null)
  const [fehler, setFehler] = useState<string | null>(null)
  const [gelesen, setGelesen] = useState<Extract<Gelesen, { ok: true }> | null>(null)
  const lies = async (datei: File | undefined) => {
    if (!datei) return
    setFehler(null)
    setGelesen(null)
    if (datei.size > 30_000_000) return setFehler('Diese Datei ist zu groß für eine Sicherung.')
    const r = leseSicherung(await datei.text())
    if (r.ok) setGelesen(r)
    else setFehler(GRUENDE[r.grund])
  }
  const uebernimm = async (b: Bestand, text: string) => {
    try {
      const alt = jetztZustand().jobs.length ? bestand() : null
      await ersetzeAlles(b)
      vorher = alt
      setGelesen(null)
      melde(text)
      fertig?.()
      geheZu('/', { ersetzen: true })
    } catch (e) {
      console.error(e)
      setFehler('Das Laden hat nicht geklappt. Deine bisherigen Daten sind unverändert.')
    }
  }
  return (
    <div className="felder">
      <input ref={feld} type="file" accept="application/json,.json" hidden onChange={(e) => { void lies(e.target.files?.[0]); e.target.value = '' }} />
      {gelesen ? (
        <div className="kasten">
          <p><b>{gelesen.erstellt ? `Sicherung vom ${datumZahl(ortszeit(gelesen.erstellt).datum)}, ${uhrVon(gelesen.erstellt)} Uhr` : 'Sicherung'}</b></p>
          <p>{anzahl(gelesen.bestand.tage.length, 'Tag', 'Tage')} mit Einträgen, {anzahl(gelesen.bestand.jobs.filter((j) => !j.archiv).length, 'Job', 'Jobs')}, {anzahl(gelesen.bestand.vorlagen.filter((v) => !v.archiv && v.art === 'arbeit').length, 'Schicht', 'Schichten')} zum Auswählen.</p>
          {gelesen.uebersprungen > 0 ? <p className="minus">{anzahl(gelesen.uebersprungen, 'Eintrag war', 'Einträge waren')} beschädigt und fehlen.</p> : null}
          {z.jobs.length > 0 ? <p>Deine jetzigen Daten ({anzahl(z.tage.size, 'Tag', 'Tage')}) werden ersetzt.</p> : null}
          <div className="knoepfe">
            <button className="knopf zweit" onClick={() => setGelesen(null)}>Abbrechen</button>
            <button className="knopf" onClick={() => void uebernimm(gelesen.bestand, 'Sicherung geladen')}>Laden</button>
          </div>
        </div>
      ) : <button className="knopf zweit" onClick={() => feld.current?.click()}><Symbol name="laden" />Sicherungsdatei auswählen</button>}
      {fehler ? <p className="minus" role="alert">{fehler}</p> : null}
      {vorher && z.jobs.length > 0 ? <button className="knopf leicht" onClick={() => { const v = vorher; vorher = null; if (v) void uebernimm(v, 'Vorheriger Stand ist wieder da') }}>Stand vor dem Laden zurückholen</button> : null}
    </div>
  )
}

export function SicherungSeite() {
  const z = useZustand()
  const [weg, setWeg] = useState(false)
  const { letzteSicherung } = z.einstellungen
  return (
    <Unterseite titel="Sicherung">
      <section className="bogen">
        <h2>Speichern</h2>
        <p>Deine Einträge liegen nur auf diesem Gerät. Geht es verloren oder löschst du die Browserdaten, sind sie weg. Leg dir ab und zu eine Sicherung an, zum Beispiel in deiner Cloud oder per Mail an dich selbst.</p>
        <button className="knopf" onClick={() => void speichereSicherung()}><Symbol name="sicherung" />Sicherung speichern</button>
        <p className="hinweis">{letzteSicherung ? `Zuletzt gesichert am ${datumZahl(ortszeit(letzteSicherung).datum)} um ${uhrVon(letzteSicherung)} Uhr.` : 'Noch nie gesichert.'} In der Datei steht alles, auch dein Lohn.</p>
      </section>
      <section className="bogen">
        <h2>Laden</h2>
        <p>Holt einen gesicherten Stand zurück, auch auf ein neues Handy.</p>
        <SicherungLaden />
      </section>
      <section className="bogen">
        <h2>Alles löschen</h2>
        <p>Entfernt alle Einträge, Schichten und Einstellungen von diesem Gerät.</p>
        <button className="knopf weg" onClick={() => setWeg(true)}><Symbol name="papierkorb" groesse={20} />Alles löschen</button>
      </section>
      {weg ? <Frage titel="Wirklich alles löschen?" ja="Alles löschen" text="Das lässt sich nicht rückgängig machen. Speichere vorher eine Sicherung, falls du etwas behalten willst." zu={() => setWeg(false)} tu={() => void ersetzeAlles(null).then(() => geheZu('/', { ersetzen: true }))} /> : null}
    </Unterseite>
  )
}
