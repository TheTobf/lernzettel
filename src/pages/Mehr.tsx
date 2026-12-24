import { useState, type ReactNode } from 'react'
import { fachStil } from '../components/fach'
import Icon from '../components/Icon'
import { Kaertchen, Titel, Umschalter, Zeile } from '../components/Teile'
import { FAECHER, type Fach } from '../faecher'
import { zeigeHinweis } from '../hinweis'
import { APP_ZETTEL } from '../inhalte'
import { istGeschrieben, klausurDatum } from '../klausur'
import { projektanweisung } from '../projektanweisung'
import { neuLaden } from '../pwa'
import { pfad } from '../router'
import { hatSpeicherFehler, ladeSicherung, setzeDesign, setzeGeschrieben, setzeKlausur, setzeSchrift, sicherungAlsText, useZustand } from '../speicher'
import { datumLang, tageBis } from '../woche'

export default function Mehr() {
  const z = useZustand()
  const [meldung, setMeldung] = useState('')
  const [anweisung, setAnweisung] = useState<{ fach: Fach; text: string } | null>(null)

  async function kopiereAnweisung(fach: Fach) {
    const text = projektanweisung(fach)
    try {
      await navigator.clipboard.writeText(text)
      setAnweisung(null)
      zeigeHinweis(`Anweisung für ${fach.kurz} kopiert`)
    } catch {
      // Kein Zugriff auf die Zwischenablage: Text zum Markieren anzeigen
      setAnweisung({ fach, text })
    }
  }

  function sichern() {
    const blob = new Blob([sicherungAlsText(z)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `lernzettel-sicherung-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  async function laden(datei: File | undefined) {
    if (!datei) return
    try {
      const r = ladeSicherung(await datei.text())
      setMeldung(`Sicherung geladen: ${r.gelesen} gelesene und ${r.eigene} eigene Lernzettel.`)
    } catch (e) {
      setMeldung((e as Error).message)
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-32 lg:pb-12">
      <header className="sicher-oben">
        <h1 className="pt-6 text-3xl font-extrabold">Mehr</h1>
      </header>
      {hatSpeicherFehler() && (
        <p className="callout callout-achtung" role="alert">
          Der Speicher dieses Geräts ist voll. Neue Einträge gehen beim Schließen verloren. Sichere deinen Stand und mach Platz frei.
        </p>
      )}

      <Titel>Klausurtermine</Titel>
      <div className="trenner">
        {FAECHER.map((f) => (
          <Termin key={f.id} fach={f} />
        ))}
      </div>

      <Titel>Darstellung</Titel>
      <Umschalter
        label="Hell oder dunkel"
        wert={z.design}
        setze={setzeDesign}
        wahl={[
          { wert: 'auto', text: <><Icon name="halb" /> Auto</> },
          { wert: 'hell', text: <><Icon name="sonne" /> Hell</> },
          { wert: 'dunkel', text: <><Icon name="mond" /> Dunkel</> },
        ]}
      />
      <div className="mt-4 flex items-center gap-2.5">
        <span className="min-w-0 flex-1">
          Schrift der Lernzettel, <span className="text-weich">{Math.round(z.schrift * 100)} %</span>
        </span>
        <button type="button" className="knopf knopf-rand w-14 px-0" onClick={() => setzeSchrift(z.schrift - 0.1)} aria-label="Schrift kleiner">
          A−
        </button>
        <button type="button" className="knopf knopf-rand w-14 px-0 text-xl" onClick={() => setzeSchrift(z.schrift + 0.1)} aria-label="Schrift größer">
          A+
        </button>
      </div>

      <Titel>Neue Lernzettel</Titel>
      <div className="trenner">
        <Zeile href={pfad.neu()} links={<Kaertchen icon="einfuegen" />} titel="Lernzettel einfügen" text="Antwort aus einem Claude-Projekt oder Chat übernehmen" />
      </div>
      <div className="mt-2 grid grid-cols-1 gap-2">
        <Klappe titel="So kommen neue Lernzettel in die App">
          <p>
            <b>In Claude Code:</b> Schick mir Übungsblatt, Lösungen und Folien als Foto oder PDF und sag zum Beispiel „Mach mir Lernzettel für Mathe Übung 4“. Ich lege sie direkt in die App, dann sind sie auf allen Geräten da, auch offline.
          </p>
          <p>
            <b>Aus deinen Claude-Projekten:</b> Kopiere die ganze Antwort und setze sie unter „Lernzettel einfügen“ ein, auch mehrere auf einmal. Diese Lernzettel bleiben nur auf diesem Gerät.
          </p>
          <p>
            <b>Vor der Klausur:</b> Sag „Mach mir den Klausur-Lernzettel für Mathe“, dann fasse ich alle Übungen zusammen. Ab dann steht im Wochen-Check nur noch dieser Zettel.
          </p>
        </Klappe>
        <Klappe titel="Claude-Projekte verbinden">
          <p>Mit dieser Anweisung schreibt Claude in deinen Projekten bei jedem Upload Lernzettel mit Test im richtigen Format. Einmal pro Projekt einrichten:</p>
          <ol>
            <li>Unten auf das Fach tippen, dann ist die Anweisung kopiert.</li>
            <li>In Claude das Projekt öffnen, die Anweisungen bearbeiten, einsetzen und speichern.</li>
            <li>Ab dann Unterlagen hochladen und Claudes Antwort hier einfügen.</li>
          </ol>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {FAECHER.map((f) => (
              <button key={f.id} type="button" onClick={() => void kopiereAnweisung(f)} {...fachStil(f, 'knopf bg-karton px-2 text-tinte')}>
                <Icon name="einfuegen" /> {f.kurz}
              </button>
            ))}
          </div>
          {anweisung && (
            <label className="mt-3 block">
              Kopieren hat nicht geklappt. Markiere den Text für {anweisung.fach.name} und kopiere ihn selbst:
              <textarea readOnly value={anweisung.text} className="feld mt-1.5 h-48 py-2 font-mono" onFocus={(e) => e.target.select()} />
            </label>
          )}
        </Klappe>
      </div>

      <Titel>Sicherung</Titel>
      <p className="mb-3 leading-snug text-weich">Dein Lernstand, der Lernplan, eigene Termine und eingefügte Lernzettel liegen nur auf diesem Gerät. Mit einer Sicherung nimmst du sie auf ein neues Handy mit.</p>
      <div className="grid grid-cols-2 gap-2.5">
        <button type="button" onClick={sichern} className="knopf knopf-rand">
          <Icon name="speichern" /> Sichern
        </button>
        <label className="knopf knopf-rand focus-within:outline-3 focus-within:outline-tinte">
          <Icon name="laden" /> Laden
          <input type="file" accept=".json,application/json" className="sr-only" onChange={(e) => laden(e.target.files?.[0])} />
        </label>
      </div>
      {meldung && (
        <p className="mt-3" role="status">
          {meldung}
        </p>
      )}

      <footer className="mt-10 text-[0.95rem] text-weich">
        <p>
          {APP_ZETTEL.length} Lernzettel in der App{z.eigene.length > 0 && `, dazu ${z.eigene.length} nur auf diesem Gerät`}. Stand {datumLang(__BAUZEIT__.slice(0, 10))}.
        </p>
        <button type="button" onClick={() => void neuLaden()} className="min-h-11 underline underline-offset-4">
          Etwas klemmt? App neu laden
        </button>
      </footer>
    </div>
  )
}

function Termin({ fach }: { fach: Fach }) {
  const z = useZustand()
  const heute = new Date()
  const datum = klausurDatum(fach, z)
  const geschrieben = istGeschrieben(fach, z, heute)
  const tage = datum ? tageBis(heute, datum) : undefined
  const eigener = z.klausur[fach.id] !== undefined && fach.klausur !== undefined && z.klausur[fach.id] !== fach.klausur.datum
  return (
    <div className="py-3">
      <div className="flex items-center gap-3 max-[400px]:flex-wrap">
        <Kaertchen icon={fach.zeichen} fach={fach} erledigt={geschrieben} />
        <span className="min-w-0 flex-1 leading-snug max-[400px]:min-w-[12rem]">
          <span className="block font-bold">{fach.name}</span>
          <span className="block text-[0.95rem] text-weich">{geschrieben ? 'geschrieben' : tage === undefined ? 'noch kein Termin' : tage === 0 ? 'heute' : tage < 0 ? 'vorbei' : tage === 1 ? 'morgen' : `in ${tage} Tagen`}</span>
        </span>
        <input type="date" value={datum ?? ''} onChange={(e) => setzeKlausur(fach.id, e.target.value)} className="feld !w-[9.6rem] shrink-0 !px-2 max-[400px]:-mt-1 max-[400px]:ml-14" aria-label={`Klausurtermin ${fach.name}`} />
      </div>
      {(eigener || (tage !== undefined && tage <= 0)) && (
        <div className="flex flex-wrap gap-x-5 pl-14 text-[0.95rem]">
          {eigener && (
            <button type="button" onClick={() => setzeKlausur(fach.id, '')} className="min-h-11 underline underline-offset-4">
              Zurück zum {datumLang(fach.klausur!.datum)}
            </button>
          )}
          {tage !== undefined && tage <= 0 && (
            <button type="button" onClick={() => setzeGeschrieben(fach.id, !geschrieben)} className="min-h-11 underline underline-offset-4">
              {geschrieben ? 'Doch noch nicht geschrieben' : 'Ist geschrieben'}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

function Klappe({ titel, children }: { titel: string; children: ReactNode }) {
  return (
    <details className="callout !my-0">
      <summary className="!text-tinte">{titel}</summary>
      <div className="callout-inhalt zettel !text-base">{children}</div>
    </details>
  )
}
