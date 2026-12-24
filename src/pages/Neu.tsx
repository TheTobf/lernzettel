import { useMemo, useState } from 'react'
import { fachStil } from '../components/fach'
import Icon from '../components/Icon'
import Kopf from '../components/Kopf'
import Markdown from '../components/Markdown'
import { datumKey, FAECHER, fachById, findeFach } from '../faecher'
import { leseFragen } from '../fragen'
import { zeigeHinweis } from '../hinweis'
import { anzahlAufgaben, rendere } from '../markdown'
import { geheZu, pfad } from '../router'
import { speichereEigenen, useZustand } from '../speicher'
import { alsMarkdown, baueZettel, gleicherPlatz, leseKopf, leseTyp, platz, teileText, type Typ, type Zettel } from '../zettel'

interface Felder {
  fach: string
  typ: Typ
  uebung: string
  teil: string
  titel: string
  /** nur Übungsblatt: Tag der Übung */
  termin: string
}

/** Erste „# Überschrift“ entfernen – der Titel steht schon oben im Lernzettel. */
function trenneTitel(inhalt: string): { titel?: string; rest: string } {
  const m = /^\s*#\s+(.+)\n/.exec(inhalt + '\n')
  return m ? { titel: m[1].trim(), rest: (inhalt + '\n').slice(m[0].length).trim() } : { rest: inhalt.trim() }
}

/** Eingefügte Lernzettel ersetzen eine ältere Version auf demselben Platz (gleiche Übung/Teil) – Wochen-Check bleibt erhalten. */
function platzFuer(z: Zettel, eigene: Zettel[], neueId: string): { id: string; ersetzt: boolean } {
  const alt = eigene.find((e) => e.id !== neueId && gleicherPlatz(e, z))
  return alt ? { id: alt.id, ersetzt: true } : { id: neueId, ersetzt: false }
}

function neueId(fach: string, i = 0): string {
  return `lokal/${fach}-${(Date.now() + i).toString(36)}`
}

interface Erkannt {
  zettel: Zettel
  fragen: number
  hinweise: string[]
  blockiert: string[]
}

function erkenne(text: string, i: number, standardFach: string): Erkannt {
  const r = baueZettel(`neu-${i}`, text, { standardFach, lokal: true })
  const { titel, rest } = trenneTitel(r.zettel.inhalt)
  const zettel = { ...r.zettel, inhalt: rest, titel: r.zettel.titel || titel || '', datum: r.zettel.datum ?? datumKey(new Date()) }
  const f = leseFragen(rest)
  return {
    zettel,
    fragen: f.fragen.length,
    hinweise: [...r.fehler.filter((x) => x.startsWith('typ') || x.startsWith('datum')), ...f.fehler],
    blockiert: r.fehler.filter((x) => x.startsWith('uebung') || x.startsWith('titel')),
  }
}

function felderAus(text: string, alt: Felder): Felder {
  const { kopf, inhalt } = leseKopf(text)
  const neu = { ...alt }
  const fach = kopf.fach ? findeFach(kopf.fach) : undefined
  if (fach) neu.fach = fach.id
  const typ = leseTyp(kopf.typ)
  if (typ) neu.typ = typ
  else if (kopf.uebung) neu.typ = 'uebung'
  if (kopf.uebung) neu.uebung = kopf.uebung
  if (kopf.teil) neu.teil = kopf.teil
  if (kopf.termin) neu.termin = kopf.termin
  const titel = kopf.titel || trenneTitel(inhalt).titel
  if (titel) neu.titel = titel
  return neu
}

export default function Neu({ bearbeiten }: { bearbeiten?: string }) {
  const z = useZustand()
  const vorhanden = bearbeiten ? z.eigene.find((e) => e.id === bearbeiten) : undefined
  const [text, setText] = useState(() => (vorhanden ? alsMarkdown(vorhanden) : ''))
  const [felder, setFelder] = useState<Felder>(() =>
    vorhanden
      ? { fach: vorhanden.fach, typ: vorhanden.typ, uebung: String(vorhanden.uebung ?? ''), teil: String(vorhanden.teil ?? ''), titel: vorhanden.titel, termin: vorhanden.termin ?? '' }
      : { fach: FAECHER[0].id, typ: 'uebung', uebung: '', teil: '', titel: '', termin: '' },
  )
  const [vorschau, setVorschau] = useState(false)
  const [fehler, setFehler] = useState('')

  const teile = useMemo(() => teileText(text), [text])
  const einzeln = teile[0] ?? ''
  const mehrere = useMemo(() => (!vorhanden && teile.length > 1 ? teile.map((t, i) => erkenne(t, i, felder.fach)) : null), [vorhanden, teile, felder.fach])
  const inhalt = useMemo(() => trenneTitel(leseKopf(einzeln).inhalt).rest, [einzeln])
  const fragen = useMemo(() => leseFragen(inhalt), [inhalt])
  const gerendert = useMemo(() => (vorschau ? rendere(inhalt) : null), [vorschau, inhalt])

  function neuerText(t: string) {
    setText(t)
    setFelder((alt) => felderAus(teileText(t)[0] ?? '', alt))
    setFehler('')
  }

  function alleSpeichern() {
    if (!mehrere) return
    const kaputt = mehrere.filter((m) => m.blockiert.length)
    if (kaputt.length) return setFehler(`Bitte erst korrigieren: ${kaputt.map((k) => `„${k.zettel.titel || 'ohne Titel'}“: ${k.blockiert.join(', ')}`).join('; ')}`)
    const fertig = mehrere.map((m, i) => ({ ...m.zettel, id: platzFuer(m.zettel, z.eigene, neueId(m.zettel.fach, i)).id }))
    speichereEigenen(...fertig)
    zeigeHinweis(`${fertig.length} Lernzettel gespeichert`)
    geheZu(pfad.fach(fertig[0].fach))
  }

  async function ausZwischenablage() {
    try {
      neuerText(await navigator.clipboard.readText())
    } catch {
      setFehler('Kein Zugriff auf die Zwischenablage. Tippe lange in das Textfeld und wähle „Einsetzen“.')
    }
  }

  async function ausDatei(datei: File | undefined) {
    if (!datei) return
    neuerText(await datei.text())
  }

  function speichern() {
    const uebung = felder.uebung.trim() ? Number(felder.uebung.replace(',', '.')) : undefined
    const teil = felder.teil.trim() ? Number(felder.teil.replace(',', '.')) : undefined
    if (!inhalt) return setFehler('Bitte zuerst den Text des Lernzettels einfügen.')
    if (!felder.titel.trim()) return setFehler('Bitte einen Titel eingeben.')
    if ((felder.typ === 'uebung' || felder.typ === 'blatt') && (uebung === undefined || !Number.isFinite(uebung))) return setFehler('Bitte die Nummer der Übung eingeben.')
    if (teil !== undefined && !Number.isFinite(teil)) return setFehler('Teil muss eine Zahl sein.')
    const kopf = leseKopf(einzeln).kopf
    const zettel: Zettel = {
      id: vorhanden?.id ?? neueId(felder.fach),
      fach: felder.fach,
      typ: felder.typ,
      titel: felder.titel.trim(),
      uebung: felder.typ === 'uebung' || felder.typ === 'blatt' ? uebung : undefined,
      termin: felder.typ === 'blatt' && /^\d{4}-\d{2}-\d{2}$/.test(felder.termin) ? felder.termin : undefined,
      teil,
      datum: kopf.datum || vorhanden?.datum || datumKey(new Date()),
      kurz: kopf.kurz || vorhanden?.kurz,
      inhalt,
      lokal: true,
    }
    const ziel = vorhanden ? { id: zettel.id, ersetzt: false } : platzFuer(zettel, z.eigene, zettel.id)
    speichereEigenen({ ...zettel, id: ziel.id })
    zeigeHinweis(vorhanden ? 'Gespeichert' : ziel.ersetzt ? 'Ältere Version ersetzt' : 'Lernzettel hinzugefügt')
    geheZu(pfad.zettel(ziel.id))
  }

  const fachWahl = (
    <select value={felder.fach} onChange={(e) => setFelder({ ...felder, fach: e.target.value })} className="feld">
      {FAECHER.map((f) => (
        <option key={f.id} value={f.id}>
          {f.name}
        </option>
      ))}
    </select>
  )
  const meldung = fehler && (
    <p className="callout callout-achtung !my-0" role="alert">
      {fehler}
    </p>
  )

  return (
    <div {...fachStil(fachById(felder.fach), 'pb-32 lg:pb-12')}>
      <Kopf titel={vorhanden ? 'Lernzettel bearbeiten' : 'Lernzettel einfügen'} zurueck={vorhanden ? pfad.zettel(vorhanden.id) : pfad.mehr()} />
      <div className="mx-auto grid grid-cols-1 max-w-2xl gap-5 px-4 pt-2">
        {!vorhanden && (
          <p className="leading-snug text-weich">
            Kopiere die ganze Antwort aus einem Claude-Projekt oder Chat, auch mit mehreren Lernzetteln. Eine neue Version ersetzt die alte. Gespeichert wird nur auf diesem Gerät. Für alle Geräte bittest du mich in Claude Code darum.
          </p>
        )}

        <div>
          {!vorhanden && (
            <div className="mb-2.5 grid grid-cols-2 gap-2.5">
              <button type="button" onClick={ausZwischenablage} className={`knopf ${text ? 'knopf-rand' : 'knopf-voll'}`}>
                <Icon name="einfuegen" /> Einfügen
              </button>
              <label className="knopf knopf-rand focus-within:outline-3 focus-within:outline-tinte">
                <Icon name="datei" /> Aus Datei
                <input type="file" accept=".md,.markdown,.txt,text/markdown,text/plain" className="sr-only" onChange={(e) => ausDatei(e.target.files?.[0])} />
              </label>
            </div>
          )}
          <textarea
            value={text}
            onChange={(e) => neuerText(e.target.value)}
            aria-label="Text des Lernzettels"
            placeholder={'---\ntitel: Kettenregel\nfach: mathe\ntyp: uebung\nuebung: 3\n---\n\n## Worum geht’s?\n…'}
            className={`feld w-full py-3 font-mono ${text ? 'min-h-72' : 'min-h-56'}`}
            spellCheck={false}
          />
        </div>

        {mehrere ? (
          <section>
            <h2 className="text-xl font-extrabold">{mehrere.length} Lernzettel erkannt</h2>
            <div className="trenner mt-1">
              {mehrere.map((m, i) => {
                const f = fachById(m.zettel.fach)
                const ersetzt = platzFuer(m.zettel, z.eigene, `neu-${i}`).ersetzt
                return (
                  <div key={i} {...fachStil(f, 'py-3 leading-snug')}>
                    <div className="text-sm font-semibold text-fach">
                      {f?.kurz}, {platz(m.zettel)}
                    </div>
                    <div className="font-bold">{m.zettel.titel || 'Ohne Titel'}</div>
                    <div className="text-[0.95rem] text-weich">
                      {m.zettel.typ === 'blatt' ? `${anzahlAufgaben(m.zettel.inhalt)} Aufgaben` : m.fragen ? `${m.fragen} Testfragen` : 'ohne Test'}
                      {ersetzt ? ', ersetzt deine ältere Version' : ''}
                    </div>
                    {[...m.blockiert, ...m.hinweise].map((h) => (
                      <div key={h} className={`text-[0.95rem] ${m.blockiert.includes(h) ? 'text-rot' : 'text-gelb'}`}>
                        {h}
                      </div>
                    ))}
                  </div>
                )
              })}
            </div>
            <label className="mt-3 mb-4 block">
              <span className="mb-1 block font-semibold">Fach für Lernzettel ohne Angabe</span>
              {fachWahl}
            </label>
            {meldung}
            <button type="button" onClick={alleSpeichern} className="knopf knopf-voll mt-3 min-h-14 w-full">
              Alle {mehrere.length} speichern
            </button>
          </section>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-x-3 gap-y-4">
              <label className="col-span-2 block">
                <span className="mb-1 block font-semibold">Titel</span>
                <input value={felder.titel} onChange={(e) => setFelder({ ...felder, titel: e.target.value })} className="feld" placeholder="zum Beispiel Kettenregel" />
              </label>
              <label className="block">
                <span className="mb-1 block font-semibold">Fach</span>
                {fachWahl}
              </label>
              <label className="block">
                <span className="mb-1 block font-semibold">Art</span>
                <select value={felder.typ} onChange={(e) => setFelder({ ...felder, typ: e.target.value as Typ })} className="feld">
                  <option value="uebung">Übung</option>
                  <option value="blatt">Übungsblatt (Aufgaben)</option>
                  <option value="klausur">Klausur-Lernzettel</option>
                  <option value="extra">Extra</option>
                </select>
              </label>
              {felder.typ === 'blatt' && (
                <label className="col-span-2 block">
                  <span className="mb-1 block font-semibold">
                    Tag der Übung <span className="font-normal text-weich">(freiwillig)</span>
                  </span>
                  <input type="date" value={felder.termin} onChange={(e) => setFelder({ ...felder, termin: e.target.value })} className="feld" />
                </label>
              )}
              {(felder.typ === 'uebung' || felder.typ === 'blatt') && (
                <label className="block">
                  <span className="mb-1 block font-semibold">Nummer der Übung</span>
                  <input inputMode="numeric" value={felder.uebung} onChange={(e) => setFelder({ ...felder, uebung: e.target.value })} className="feld" placeholder="3" />
                </label>
              )}
              <label className="block">
                <span className="mb-1 block font-semibold">
                  Teil <span className="font-normal text-weich">(freiwillig)</span>
                </span>
                <input inputMode="numeric" value={felder.teil} onChange={(e) => setFelder({ ...felder, teil: e.target.value })} className="feld" placeholder="1" />
              </label>
            </div>

            {inhalt && (
              <div className="leading-snug" role="status">
                {felder.typ === 'blatt' ? (
                  <p>{anzahlAufgaben(inhalt)} Aufgaben erkannt</p>
                ) : fragen.fragen.length ? (
                  <p>{fragen.fragen.length} Testfragen erkannt</p>
                ) : (
                  <p className="text-gelb">Keine Testfragen gefunden. Der Lernzettel hat dann keinen Test.</p>
                )}
                {fragen.fehler.map((f) => (
                  <p key={f} className="text-[0.95rem] text-gelb">
                    {f}
                  </p>
                ))}
              </div>
            )}

            {meldung}

            <div className="grid grid-cols-2 gap-2.5">
              <button type="button" onClick={() => setVorschau(!vorschau)} className="knopf knopf-rand min-h-14" disabled={!inhalt}>
                {vorschau ? 'Vorschau schließen' : 'Vorschau'}
              </button>
              <button type="button" onClick={speichern} className="knopf knopf-voll min-h-14">
                Speichern
              </button>
            </div>

            {gerendert && (
              <div className="rounded-lg bg-lese p-4">
                <h1 className="mb-3 text-2xl font-extrabold">{felder.titel || 'Ohne Titel'}</h1>
                <Markdown html={gerendert.html} />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
