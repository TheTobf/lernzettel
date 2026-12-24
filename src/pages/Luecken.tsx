import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { fachStil } from '../components/fach'
import Icon from '../components/Icon'
import Karteikasten from '../components/Karteikasten'
import Kopf from '../components/Kopf'
import { Leer, Titel, Umschalter } from '../components/Teile'
import { datumKey, fachById, type Fach } from '../faecher'
import { LUECKEN, useAlleZettel } from '../inhalte'
import { istSchwierig, kastenStand, pruefeSatz, waehleRunde, type LueckenSatz, type LueckenThema, type Urteil } from '../luecken'
import { rendereInline } from '../markdown'
import { pfad } from '../router'
import { merkeLuecke, useZustand } from '../speicher'

type Modus = 'aufdecken' | 'tippen'
const MODUS_KEY = 'lernzettel-luecken-modus'
const ANZAHL = 10

interface Runde {
  modus: Modus
  /** Auswahl in der ersten Reihenfolge */
  saetze: LueckenSatz[]
  /** was noch kommt, das Erste ist gerade dran */
  schlange: LueckenSatz[]
  /** erste Antwort je Satz; nur sie zählt für den Karteikasten */
  ergebnis: Record<string, boolean>
  /** zählt jede gezeigte Karte, damit auch eine Wiederholung frisch beginnt */
  nr: number
}

/** Angefangene Runden bleiben stehen, wenn man zwischendurch im Lernzettel nachliest. */
const gemerkt = new Map<string, Runde>()

function leseModus(): Modus {
  try {
    return localStorage.getItem(MODUS_KEY) === 'tippen' ? 'tippen' : 'aufdecken'
  } catch {
    return 'aufdecken'
  }
}

export default function Luecken({ fach: id }: { fach: string }) {
  const fach = fachById(id)
  const themen = LUECKEN[id]?.themen ?? []
  const [runde, setRundeRoh] = useState<Runde | undefined>(() => gemerkt.get(id))

  function setRunde(r: Runde | undefined) {
    if (r?.schlange.length) gemerkt.set(id, r)
    else gemerkt.delete(id)
    setRundeRoh(r)
    window.scrollTo(0, 0)
  }

  function starte(saetze: LueckenSatz[], modus: Modus) {
    if (saetze.length) setRunde({ modus, saetze, schlange: saetze, ergebnis: {}, nr: 0 })
  }

  function antworte(gewusst: boolean) {
    if (!runde) return
    const [satz, ...rest] = runde.schlange
    const erste = !(satz.key in runde.ergebnis)
    if (erste) merkeLuecke(id, satz.key, gewusst)
    setRunde({
      ...runde,
      schlange: gewusst ? rest : [...rest, satz],
      ergebnis: erste ? { ...runde.ergebnis, [satz.key]: gewusst } : runde.ergebnis,
      nr: runde.nr + 1,
    })
  }

  return (
    <div {...fachStil(fach, 'pb-32')}>
      <Kopf
        titel="Lückentexte"
        zurueck={pfad.ueben(id)}
        rechts={
          runde && (
            <button type="button" onClick={() => setRunde(undefined)} className="min-h-11 px-3 text-[0.95rem] font-semibold text-weich">
              Beenden
            </button>
          )
        }
      />
      <div className="mx-auto max-w-2xl px-4">
        {!fach || !themen.length ? (
          <div className="pt-4">
            <Leer>Für dieses Fach gibt es noch keine Lückentexte.</Leer>
          </div>
        ) : !runde ? (
          <Auswahl fach={fach} themen={themen} starte={starte} />
        ) : runde.schlange.length ? (
          <Karte key={runde.nr} runde={runde} thema={themen.find((t) => t.id === runde.schlange[0].thema)} antworte={antworte} />
        ) : (
          <Auswertung fach={fach} themen={themen} runde={runde} starte={starte} zurAuswahl={() => setRunde(undefined)} />
        )}
      </div>
    </div>
  )
}

// ---------- Auswahl ----------

/** bleibt beim Wechseln zwischen den Seiten erhalten */
const auswahlJeFach = new Map<string, { themen: string[]; schwierig: boolean }>()

function Auswahl({ fach, themen, starte }: { fach: Fach; themen: LueckenThema[]; starte: (s: LueckenSatz[], m: Modus) => void }) {
  const z = useZustand()
  const tag = datumKey(new Date())
  const [modus, setModusRoh] = useState(leseModus)
  const [wahl, setWahlRoh] = useState(() => auswahlJeFach.get(fach.id) ?? { themen: [], schwierig: false })
  const alleSaetze = useMemo(() => themen.flatMap((t) => t.saetze), [themen])
  const kasten = kastenStand(alleSaetze, z.luecken, tag)
  const nurSchwierige = wahl.schwierig && kasten.schwierig > 0
  const saetze = (wahl.themen.length ? themen.filter((t) => wahl.themen.includes(t.id)).flatMap((t) => t.saetze) : alleSaetze).filter((s) => !nurSchwierige || istSchwierig(z.luecken[s.key]))
  const anzahl = Math.min(ANZAHL, saetze.length)

  function setModus(m: Modus) {
    setModusRoh(m)
    try {
      localStorage.setItem(MODUS_KEY, m)
    } catch {
      // dann eben nur für jetzt
    }
  }
  function setWahl(w: typeof wahl) {
    auswahlJeFach.set(fach.id, w)
    setWahlRoh(w)
  }

  return (
    <>
      <span className="reiter mt-2 text-lg">{fach.name}</span>
      <section className="karte p-4">
        <Karteikasten stand={kasten} />
        <p className="mt-3 text-[0.95rem] leading-snug">Gewusst: Der Satz rückt ein Fach weiter und kommt später wieder. Nicht gewusst: Er beginnt wieder in Fach 1.</p>
      </section>

      <div className="mt-5">
        <Umschalter
          label="So übst du"
          wert={modus}
          setze={setModus}
          wahl={[
            { wert: 'aufdecken', text: <><Icon name="auge" /> Aufdecken</> },
            { wert: 'tippen', text: <><Icon name="tastatur" /> Eintippen</> },
          ]}
        />
      </div>

      {kasten.schwierig > 0 && (
        <label className="mt-3 flex min-h-12 cursor-pointer items-center gap-3">
          <input type="checkbox" checked={wahl.schwierig} onChange={(e) => setWahl({ ...wahl, schwierig: e.target.checked })} className="size-6 accent-(--voll)" />
          <span>
            Nur schwierige <span className="text-weich">({kasten.schwierig}, schon öfter nicht gewusst)</span>
          </span>
        </label>
      )}

      <Titel
        rechts={
          wahl.themen.length > 0 && (
            <button type="button" onClick={() => setWahl({ ...wahl, themen: [] })} className="-my-2 min-h-11 text-[0.95rem] font-semibold text-fach underline underline-offset-4">
              Alle Themen
            </button>
          )
        }
      >
        {wahl.themen.length ? `${wahl.themen.length} ${wahl.themen.length === 1 ? 'Thema' : 'Themen'} gewählt` : 'Alle Themen'}
      </Titel>
      <div className="trenner">
        {themen.map((t) => {
          const an = wahl.themen.includes(t.id)
          const sicher = t.saetze.filter((s) => (z.luecken[s.key]?.f ?? 0) >= 4).length
          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={an}
              onClick={() => setWahl({ ...wahl, themen: an ? wahl.themen.filter((x) => x !== t.id) : [...wahl.themen, t.id] })}
              className="flex min-h-12 w-full items-center gap-3 py-2 text-left"
            >
              <span className={`grid size-6 shrink-0 place-items-center rounded-md border-2 text-sm ${an ? 'border-voll bg-voll text-auf' : 'border-weich/60 text-transparent'}`}>
                <Icon name="haken" />
              </span>
              <span className="min-w-0 flex-1 leading-snug font-semibold">{t.titel}</span>
              <span className="shrink-0 text-[0.95rem] text-weich">{sicher ? `${sicher} von ${t.saetze.length} sicher` : `${t.saetze.length} Sätze`}</span>
            </button>
          )
        })}
      </div>

      <Titel>Sätze durchlesen</Titel>
      <div className="grid grid-cols-1 gap-2">
        {themen.map((t) => (
          <ThemaLesen key={t.id} thema={t} />
        ))}
      </div>

      <UntererRand>
        <button type="button" disabled={!anzahl} onClick={() => starte(waehleRunde(saetze, z.luecken, tag, ANZAHL), modus)} className="knopf knopf-voll min-h-14 w-full">
          {anzahl === 1 ? '1 Satz üben' : `${anzahl} Sätze üben`}
        </button>
      </UntererRand>
    </>
  )
}

/** Alle Sätze eines Themas mit eingesetzten Lösungen; erst beim Aufklappen gerendert */
function ThemaLesen({ thema }: { thema: LueckenThema }) {
  const [offen, setOffen] = useState(false)
  return (
    <details className="callout !my-0" onToggle={(e) => setOffen(e.currentTarget.open)}>
      <summary className="!text-tinte">{thema.titel}</summary>
      {offen && (
        <div className="callout-inhalt">
          <ul className="grid grid-cols-1 gap-3">
            {thema.saetze.map((s) => (
              <li key={s.key} className="zettel">
                <Geloest satz={s} />
              </li>
            ))}
          </ul>
          {thema.zettel && <Nachlesen id={thema.zettel} />}
        </div>
      )}
    </details>
  )
}

// ---------- Üben ----------

function Karte({ runde, thema, antworte }: { runde: Runde; thema?: LueckenThema; antworte: (gewusst: boolean) => void }) {
  const satz = runde.schlange[0]
  const wiederholung = satz.key in runde.ergebnis
  return (
    <>
      <div className="flex gap-[3px] pt-1" role="img" aria-label={`Noch ${runde.schlange.length} Sätze`}>
        {runde.saetze.map((s) => {
          const e = runde.ergebnis[s.key]
          return <span key={s.key} className={`h-2 flex-1 rounded-[2px] ${s.key === satz.key ? 'bg-tinte' : e === undefined ? 'bg-tinte/14' : e ? 'bg-gruen' : 'bg-rot'}`} />
        })}
      </div>
      <p className="mt-3 text-[0.95rem] text-weich">
        {thema?.titel}
        {wiederholung && ', noch einmal'}
      </p>
      {runde.modus === 'tippen' ? <Tippen satz={satz} thema={thema} antworte={antworte} /> : <Aufdecken satz={satz} thema={thema} antworte={antworte} />}
    </>
  )
}

interface KartenProps {
  satz: LueckenSatz
  thema?: LueckenThema
  antworte: (gewusst: boolean) => void
}

function Aufdecken({ satz, thema, antworte }: KartenProps) {
  const [offen, setOffen] = useState<number[]>([])
  const fertig = offen.length >= satz.luecken.length
  return (
    <>
      <Satz satz={satz}>
        {(i) =>
          offen.includes(i) ? (
            <Loesung md={satz.luecken[i].loesung} bewegt />
          ) : (
            <button type="button" onClick={() => setOffen([...offen, i])} className="luecke cursor-pointer" aria-label="Lücke aufdecken">
              &nbsp;
            </button>
          )
        }
      </Satz>
      {fertig && <Danach satz={satz} thema={thema} />}
      <UntererRand>
        {fertig ? (
          <div className="grid grid-cols-2 gap-2.5">
            <button type="button" onClick={() => antworte(false)} className="knopf knopf-rand min-h-14 text-rot">
              Nicht gewusst
            </button>
            <button type="button" onClick={() => antworte(true)} className="knopf min-h-14 bg-gruen text-auf">
              Gewusst
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => setOffen(satz.luecken.map((_, i) => i))} className="knopf knopf-voll min-h-14 w-full">
            {satz.luecken.length - offen.length > 1 ? 'Alles aufdecken' : 'Aufdecken'}
          </button>
        )}
      </UntererRand>
    </>
  )
}

function Tippen({ satz, thema, antworte }: KartenProps) {
  const [eingaben, setEingaben] = useState<string[]>(() => satz.luecken.map(() => ''))
  const [urteile, setUrteile] = useState<Urteil[]>()
  const form = useRef<HTMLFormElement>(null)
  const weiter = useRef<HTMLButtonElement>(null)
  const gewusst = urteile?.every((u) => u !== 'falsch')

  useEffect(() => {
    form.current?.querySelector('input')?.focus({ preventScroll: true })
  }, [])
  useEffect(() => {
    // Tastatur schließen und „Weiter“ mit Enter erreichbar machen
    if (urteile) weiter.current?.focus({ preventScroll: true })
  }, [urteile])

  function absenden() {
    // Enter springt erst durch die leeren Lücken, dann wird geprüft
    const felder = [...(form.current?.querySelectorAll('input') ?? [])]
    const hier = felder.indexOf(document.activeElement as HTMLInputElement)
    const leer = felder.find((f, i) => i > hier && !f.value.trim())
    if (hier >= 0 && leer) leer.focus()
    else setUrteile(pruefeSatz(satz, eingaben))
  }

  return (
    <form
      ref={form}
      onSubmit={(e) => {
        e.preventDefault()
        if (!urteile) absenden()
      }}
    >
      <Satz satz={satz}>
        {(i) =>
          urteile ? (
            <Loesung md={satz.luecken[i].loesung} farbe={urteile[i] === 'falsch' ? 'text-rot' : 'text-gruen'} bewegt={urteile[i] === 'falsch'} />
          ) : (
            <input
              value={eingaben[i]}
              onChange={(e) => setEingaben(eingaben.map((x, j) => (j === i ? e.target.value : x)))}
              size={Math.min(26, Math.max(8, eingaben[i].length + 1))}
              className="luecke"
              aria-label={`Lücke ${i + 1}`}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint={i < satz.luecken.length - 1 ? 'next' : 'done'}
            />
          )
        }
      </Satz>
      {urteile && (
        <>
          {!gewusst || urteile.includes('fast') ? (
            <ul className="mt-4 grid grid-cols-1 gap-1 leading-snug">
              {urteile.map((u, i) =>
                u === 'richtig' ? null : (
                  <li key={i} className={u === 'fast' ? 'text-gruen' : 'text-rot'}>
                    {urteile.length > 1 && `Lücke ${i + 1}: `}
                    {!eingaben[i].trim() ? 'Nicht ausgefüllt' : u === 'fast' ? `„${eingaben[i].trim()}“ zählt als richtig` : `Deine Antwort „${eingaben[i].trim()}“`}
                  </li>
                ),
              )}
            </ul>
          ) : (
            <p className="mt-4 font-bold text-gruen">Richtig.</p>
          )}
          <Danach satz={satz} thema={thema} />
        </>
      )}
      <UntererRand>
        {!urteile ? (
          <button type="submit" onPointerDown={() => (document.activeElement as HTMLElement | null)?.blur()} className="knopf knopf-voll min-h-14 w-full">
            {eingaben.some((e) => e.trim()) ? 'Prüfen' : 'Auflösen'}
          </button>
        ) : (
          <div className={`grid gap-2.5 ${gewusst ? '' : 'grid-cols-2'}`}>
            {!gewusst && (
              <button type="button" onClick={() => antworte(true)} className="knopf knopf-rand min-h-14">
                War doch richtig
              </button>
            )}
            <button ref={weiter} type="button" onClick={() => antworte(!!gewusst)} className="knopf knopf-voll min-h-14">
              Weiter
            </button>
          </div>
        )}
      </UntererRand>
    </form>
  )
}

/** Merkhilfe und Link zum Lernzettel, sobald die Lösung zu sehen ist */
function Danach({ satz, thema }: { satz: LueckenSatz; thema?: LueckenThema }) {
  return (
    <div className="einblenden mt-5">
      {satz.merkhilfe && (
        <div className="callout callout-tipp !mt-0">
          <div className="zettel" dangerouslySetInnerHTML={{ __html: rendereInline(satz.merkhilfe) }} />
        </div>
      )}
      {thema?.zettel && <Nachlesen id={thema.zettel} />}
    </div>
  )
}

function Nachlesen({ id }: { id: string }) {
  const zettel = useAlleZettel().find((x) => x.id === id)
  if (!zettel) return null
  return (
    <a href={pfad.zettel(zettel.id)} className="flex min-h-11 items-center gap-2 text-[0.95rem] font-semibold text-fach">
      <Icon name="lesen" /> <span className="underline underline-offset-4">Im Lernzettel nachlesen</span>
    </a>
  )
}

// ---------- Auswertung ----------

function Auswertung({ fach, themen, runde, starte, zurAuswahl }: { fach: Fach; themen: LueckenThema[]; runde: Runde; starte: (s: LueckenSatz[], m: Modus) => void; zurAuswahl: () => void }) {
  const z = useZustand()
  const tag = datumKey(new Date())
  const falsch = runde.saetze.filter((s) => !runde.ergebnis[s.key])
  const richtig = runde.saetze.length - falsch.length
  const alleSaetze = themen.flatMap((t) => t.saetze)
  const gleicheThemen = auswahlJeFach.get(fach.id)?.themen ?? []
  const quelle = gleicheThemen.length ? themen.filter((t) => gleicheThemen.includes(t.id)).flatMap((t) => t.saetze) : alleSaetze
  return (
    <>
      <span className="reiter mt-2 text-lg">{fach.name}</span>
      <section className="karte p-4">
        <h1 className="text-[1.8rem] leading-tight font-extrabold">
          {richtig} von {runde.saetze.length} gewusst
        </h1>
        <p className="mt-1 mb-4">{falsch.length ? 'Was gefehlt hat, liegt jetzt in Fach 1 und kommt in der nächsten Runde wieder.' : 'Alles beim ersten Mal gewusst.'}</p>
        <Karteikasten stand={kastenStand(alleSaetze, z.luecken, tag)} />
      </section>
      <div className="mt-4 grid grid-cols-1 gap-2.5">
        <button type="button" onClick={() => starte(waehleRunde(quelle, z.luecken, tag, ANZAHL), runde.modus)} className="knopf knopf-voll min-h-14">
          Noch eine Runde
        </button>
        <button type="button" onClick={zurAuswahl} className="knopf knopf-rand min-h-14">
          Zur Themenauswahl
        </button>
      </div>
      {falsch.length > 0 && (
        <>
          <Titel>Noch einmal ansehen</Titel>
          <ul className="trenner">
            {falsch.map((s) => (
              <li key={s.key} className="zettel py-3">
                <Geloest satz={s} />
                {s.merkhilfe && <p className="!mt-1 !mb-0 text-[0.95em] text-weich" dangerouslySetInnerHTML={{ __html: rendereInline(s.merkhilfe) }} />}
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}

// ---------- Bausteine ----------

function Satz({ satz, children }: { satz: LueckenSatz; children: (luecke: number) => ReactNode }) {
  return (
    <div className="zettel satz einblenden mt-2">
      {satz.teile.map((t, i) => ('text' in t ? <span key={i} dangerouslySetInnerHTML={{ __html: rendereInline(t.text) }} /> : <span key={i}>{children(t.luecke)}</span>))}
    </div>
  )
}

function Loesung({ md, farbe = '', bewegt }: { md: string; farbe?: string; bewegt?: boolean }) {
  return <span className={`luecke luecke-offen ${farbe} ${bewegt ? 'hineinschreiben' : ''}`} dangerouslySetInnerHTML={{ __html: rendereInline(md) }} />
}

function Geloest({ satz }: { satz: LueckenSatz }) {
  return (
    <>
      {satz.teile.map((t, i) => (
        <span
          key={i}
          className={'text' in t ? undefined : 'border-b-2 border-fach/50 font-bold text-fach'}
          dangerouslySetInnerHTML={{ __html: rendereInline('text' in t ? t.text : satz.luecken[t.luecke].loesung) }}
        />
      ))}
    </>
  )
}

function UntererRand({ children }: { children: ReactNode }) {
  return (
    <div className="sicher-unten fixed inset-x-0 bottom-0 z-30 bg-grund/92 px-4 pt-3 backdrop-blur-md lg:left-52">
      <div className="mx-auto max-w-2xl pb-1">{children}</div>
    </div>
  )
}
