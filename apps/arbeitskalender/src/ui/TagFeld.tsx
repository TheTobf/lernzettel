// Ein Tag im Einzelnen: mit einem Tipp eintragen, Zeiten ändern, Notiz, Tausch, gestempelte Zeit.
import { useEffect, useRef, useState } from 'react'
import { plusTage, kalenderwoche, type Datum } from '../kern/datum.ts'
import { datumLang, dauer, dauerLang, uhr, uhrVon, zeitraum } from '../kern/format.ts'
import { SYMBOLE, kennung, type Eintrag, type Tag, type Vorlage } from '../kern/modell.ts'
import { gemesseneMinuten, gemessenePause, geplanteMinuten, hatZeiten, pausenVorschlag, uhrDauer } from '../kern/schicht.ts'
import { aufgeraeumt, male, strichRichtung } from '../kern/malen.ts'
import { urlaubstagWert } from '../kern/auswertung.ts'
import { ortszeit, schichtSpanne } from '../kern/zeit.ts'
import { aendereTag, jetztZustand, type Zustand } from '../daten/speicher.ts'
import { Symbol, SYMBOL_NAMEN } from './Symbol.tsx'
import { Eingabe, Marke, stiftStil, Zeitfeld } from './teile.tsx'
import { streifen } from './Monatsblatt.tsx'

const lies = (d: Datum): Tag => jetztZustand().tage.get(d) ?? { datum: d, eintraege: [], geaendert: 0 }
const aendereEintrag = (d: Datum, id: string, teil: Partial<Eintrag>) => {
  const t = lies(d)
  aendereTag(d, { ...t, eintraege: t.eintraege.map((e) => (e.id === id ? { ...e, ...teil } : e)) })
}

export function Pausenfeld({ pause, anwesend, setze }: { pause: number; anwesend: number; setze: (m: number) => void }) {
  const vorschlag = pausenVorschlag(anwesend)
  return (
    <div className="feld">
      <span>Pause</span>
      <div className="chips" role="group" aria-label="Pause in Minuten">
        {[...new Set([0, 15, 30, 45, 60, pause])].sort((a, b) => a - b).map((m) => (
          <button key={m} type="button" className="chip" aria-pressed={m === pause} onClick={() => setze(m)}>{m === 0 ? 'keine' : `${m} Min`}</button>
        ))}
      </div>
      <small>{vorschlag > 0 ? `Bei ${dauerLang(anwesend)} sind nach dem Arbeitszeitgesetz mindestens ${vorschlag} Minuten üblich.` : 'Bis 6 Stunden ist keine Pause vorgeschrieben.'}</small>
    </div>
  )
}

function EintragZeile({ d, e, z, offen, setOffen, jetzt }: { d: Datum; e: Eintrag; z: Zustand; offen: boolean; setOffen: (x: boolean) => void; jetzt: number }) {
  const v = e.vorlageId ? z.vorlagen.find((x) => x.id === e.vorlageId) : undefined
  const job = z.jobs.find((j) => j.id === e.jobId)
  const jobs = z.jobs.filter((j) => !j.archiv || j.id === e.jobId)
  const s = streifen({ datum: d, eintraege: [e], geaendert: 0 }, new Map(z.vorlagen.map((x) => [x.id, x])))[0]
  const plan = hatZeiten(e) ? zeitraum(e.von, e.bis) : ''
  const titel = e.art === 'arbeit' ? (v?.name ?? e.name ?? 'Eigene Zeit') : (s?.name ?? '')
  const wert = job && e.art === 'urlaub' ? urlaubstagWert(e, d, job, z.feiertag) : 0
  const unter = e.art === 'arbeit'
    ? [plan ? `${plan} Uhr, ${dauer(geplanteMinuten(e, d))} Std${e.pause ? ` ohne ${e.pause} Min Pause` : ''}` : '', jobs.length > 1 ? job?.name : ''].filter(Boolean).join(', ')
    : e.art === 'urlaub' ? (wert === 0 ? 'Zählt nicht als Urlaubstag' : wert === 0.5 ? 'Zählt als halber Urlaubstag' : 'Zählt als 1 Urlaubstag') : plan ? `Geplant war ${plan} Uhr` : ''
  const spanne = hatZeiten(e) ? schichtSpanne(d, e.von, e.bis) : null
  const loesche = () => {
    const t = lies(d)
    aendereTag(d, aufgeraeumt({ ...t, eintraege: t.eintraege.filter((x) => x.id !== e.id) }), `${titel} gelöscht`)
  }
  return (
    <div className="eintrag">
      <button type="button" onClick={() => setOffen(!offen)} aria-expanded={offen}>
        <Marke kuerzel={s?.kuerzel || '–'} farbe={s?.farbe ?? 'himmel'} />
        <span><b>{titel}</b><br /><span className="klein leise">{unter}</span></span>
        <span className="zeile klein" style={{ gap: 2, fontWeight: 650, color: 'var(--akzent)' }}>{offen ? 'Fertig' : 'Ändern'}</span>
      </button>
      {e.ist ? <GemesseneZeit d={d} e={e} jetzt={jetzt} offen={offen} /> : null}
      {offen ? (
        <div className="felder">
          {e.art === 'arbeit' || hatZeiten(e) ? (
            <>
              <div className="nebeneinander">
                <Zeitfeld text="Beginn" wert={e.von ?? 540} setze={(von) => aendereEintrag(d, e.id, { von, bis: e.bis ?? 1020 })} />
                <Zeitfeld text="Ende" wert={e.bis ?? 1020} setze={(bis) => aendereEintrag(d, e.id, { bis, von: e.von ?? 540 })} />
              </div>
              {hatZeiten(e) && e.bis <= e.von ? <p className="hinweis">Endet am nächsten Tag um {uhr(e.bis)} Uhr.</p> : null}
              {spanne && hatZeiten(e) && (spanne[1] - spanne[0]) / 60_000 !== uhrDauer(e.von, e.bis) ? <p className="hinweis">In dieser Nacht wird die Uhr umgestellt, das ist eingerechnet.</p> : null}
              <Pausenfeld pause={e.pause} anwesend={hatZeiten(e) ? uhrDauer(e.von, e.bis) : 0} setze={(pause) => aendereEintrag(d, e.id, { pause })} />
            </>
          ) : null}
          {e.art === 'urlaub' ? (
            <div className="feld">
              <span>Zählt als</span>
              <div className="chips">
                {([1, 0.5, 0] as const).map((w) => <button key={w} className="chip" aria-pressed={wert === w} onClick={() => aendereEintrag(d, e.id, { urlaubstag: w })}>{w === 1 ? '1 Urlaubstag' : w === 0.5 ? 'halber Tag' : 'kein Urlaubstag'}</button>)}
              </div>
            </div>
          ) : null}
          {jobs.length > 1 ? (
            <label className="feld"><span>Job</span>
              <select value={e.jobId} onChange={(x) => aendereEintrag(d, e.id, { jobId: x.target.value })}>{jobs.map((j) => <option key={j.id} value={j.id}>{j.name}</option>)}</select>
            </label>
          ) : null}
          {e.art === 'arbeit' && !e.vorlageId ? (
            <Eingabe text="Name (freiwillig)" wert={e.name ?? ''} platzhalter="z. B. Schulung" lies={(t) => { const { name: _, ...r } = e; aendereTag(d, { ...lies(d), eintraege: lies(d).eintraege.map((x) => (x.id === e.id ? (t.trim() ? { ...r, name: t.trim().slice(0, 40) } : r) : x)) }); return true }} />
          ) : null}
          {e.art === 'arbeit' ? (
            <Eingabe text="Getauscht mit (freiwillig)" wert={e.tausch ?? ''} platzhalter="Name" lies={(t) => { const { tausch: _, ...r } = e; aendereTag(d, { ...lies(d), eintraege: lies(d).eintraege.map((x) => (x.id === e.id ? (t.trim() ? { ...r, tausch: t.trim().slice(0, 60) } : r) : x)) }); return true }} />
          ) : null}
          {e.art === 'arbeit' && !e.ist && hatZeiten(e) && z.einstellungen.stempeluhr && spanne && spanne[0] < jetzt ? (
            <button className="knopf zweit klein" onClick={() => spanne && aendereEintrag(d, e.id, { ist: { von: spanne[0], bis: spanne[1], pausen: [], pauseVonHand: e.pause } })}>War anders? Echte Zeit eintragen</button>
          ) : null}
          <div><button className="knopf weg" onClick={loesche}><Symbol name="papierkorb" groesse={20} />Löschen</button></div>
        </div>
      ) : e.tausch ? <p className="klein leise zeile" style={{ gap: 6 }}><Symbol name="tausch" groesse={16} />Getauscht mit {e.tausch}</p> : null}
    </div>
  )
}

function GemesseneZeit({ d, e, jetzt, offen }: { d: Datum; e: Eintrag; jetzt: number; offen: boolean }) {
  const ist = e.ist
  if (!ist) return null
  const setze = (teil: Partial<NonNullable<Eintrag['ist']>>) => aendereEintrag(d, e.id, { ist: { ...ist, ...teil } })
  const pause = gemessenePause(ist, jetzt)
  const netto = gemesseneMinuten(ist, jetzt)
  const plan = geplanteMinuten(e, d)
  const anwesend = ist.bis ? (ist.bis - ist.von) / 60_000 : 0
  const vorschlag = pausenVorschlag(anwesend)
  const neueZeit = (von: number, bis: number) => {
    const [a, b] = schichtSpanne(ortszeit(ist.von).datum, von, bis)
    setze({ von: a, bis: b, pausen: [], pauseVonHand: Math.round(pause) })
  }
  return (
    <div className="kasten">
      <p><b>{ist.bis ? `Gearbeitet ${uhrVon(ist.von)}–${uhrVon(ist.bis)}` : `Gestempelt seit ${uhrVon(ist.von)}`}</b>, {dauer(netto)} Std{pause ? ` ohne ${Math.round(pause)} Min Pause` : ''}
        {ist.bis && plan > 0 && Math.abs(netto - plan) >= 1 ? `, ${dauerLang(Math.abs(netto - plan))} ${netto > plan ? 'mehr' : 'weniger'} als geplant` : ''}</p>
      {ist.bis && pause === 0 && vorschlag > 0 ? <button className="knopf klein" onClick={() => setze({ pauseVonHand: vorschlag })}>{vorschlag} Min Pause abziehen</button> : null}
      {offen && ist.bis ? (
        <div className="felder">
          <div className="nebeneinander">
            <Zeitfeld text="Wirklich von" wert={ortszeit(ist.von).minuten} setze={(von) => neueZeit(von, ortszeit(ist.bis ?? 0).minuten)} />
            <Zeitfeld text="Wirklich bis" wert={ortszeit(ist.bis).minuten} setze={(bis) => neueZeit(ortszeit(ist.von).minuten, bis)} />
          </div>
          <Pausenfeld pause={Math.round(pause)} anwesend={anwesend} setze={(m) => setze({ pauseVonHand: m })} />
          <button className="knopf weg" onClick={() => {
            const t = lies(d)
            aendereTag(d, aufgeraeumt({ ...t, eintraege: t.eintraege.flatMap((x) => { if (x.id !== e.id) return [x]; const { ist: _, ...r } = x; return hatZeiten(r) || r.art !== 'arbeit' ? [r] : [] }) }), 'Gestempelte Zeit gelöscht')
          }}>Echte Zeit löschen</button>
        </div>
      ) : null}
    </div>
  )
}

/** Zuletzt benutzte freie Zeiten, damit wechselnde Zeiten nicht jedes Mal neu getippt werden müssen */
function letzteZeiten(z: Zustand): { von: number; bis: number; pause: number }[] {
  const gesehen = new Map<string, { von: number; bis: number; pause: number }>()
  for (const t of [...z.tage.values()].sort((a, b) => b.geaendert - a.geaendert).slice(0, 200)) {
    for (const e of t.eintraege) if (e.art === 'arbeit' && !e.vorlageId && hatZeiten(e)) gesehen.set(`${e.von}-${e.bis}`, gesehen.get(`${e.von}-${e.bis}`) ?? { von: e.von, bis: e.bis, pause: e.pause })
    if (gesehen.size >= 4) break
  }
  return [...gesehen.values()].slice(0, 4)
}

export function TagFeld({ d, z, zu, jetzt, stifte, onWoche, onKopieren, onVorlage }: {
  d: Datum; z: Zustand; zu: () => void; jetzt: number; stifte: Vorlage[]; onWoche: (d: Datum) => void; onKopieren: () => void; onVorlage: (e: Eintrag) => void
}) {
  const t = z.tage.get(d)
  const [offen, setOffen] = useState<string | null>(null)
  const [notizOffen, setNotizOffen] = useState(false)
  const [altD, setAltD] = useState(d)
  const ref = useRef<HTMLElement>(null)
  if (altD !== d) {
    setAltD(d)
    setOffen(null)
    setNotizOffen(false)
  }
  useEffect(() => {
    ref.current?.scrollTo({ top: 0 })
    // Den gewählten Tag über dem Feld sichtbar halten
    const feld = document.querySelector<HTMLElement>(`.papier [data-datum="${d}"]`)
    if (feld && matchMedia('(max-width: 899px)').matches) {
      const unten = window.innerHeight - Math.min(ref.current?.offsetHeight ?? 0, window.innerHeight * 0.6)
      const r = feld.getBoundingClientRect()
      if (r.bottom > unten - 8 || r.top < 8) window.scrollBy({ top: r.top - Math.max(8, (unten - r.height) / 2), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    }
  }, [d])
  const job = z.jobs.find((j) => !j.archiv)
  const f = z.feiertag(d)
  const eintraege = t?.eintraege ?? []
  const mitStift = (v: Vorlage) => {
    if (!job) return
    const strich = strichRichtung(t, v)
    aendereTag(d, male(t, d, v, strich, job.id), strich === 'setzen' ? '' : `${v.name} weggenommen`)
  }
  const eigene = (x: { von: number; bis: number; pause: number }, aufmachen: boolean) => {
    if (!job) return
    const e: Eintrag = { id: kennung(), jobId: job.id, art: 'arbeit', vorlageId: null, ...x }
    const alt = lies(d)
    aendereTag(d, { ...alt, eintraege: [...alt.eintraege.filter((y) => y.art === 'arbeit'), e] })
    if (aufmachen) setOffen(e.id)
  }
  const zeiten = letzteZeiten(z).filter((x) => !stifte.some((s) => s.von === x.von && s.bis === x.bis))
  const setzeNotiz = (notiz: string) => {
    const { notiz: _, ...r } = lies(d)
    aendereTag(d, aufgeraeumt(notiz.trim() ? { ...r, notiz: notiz.slice(0, 1000) } : r))
  }
  return (
    <section className="fenster tagfeld" aria-label={datumLang(d)} ref={ref}>
      <div className="fensterkopf">
        <button className="rundknopf" style={{ marginLeft: -10 }} onClick={() => onWoche(plusTage(d, -1))} aria-label="Tag davor"><Symbol name="links" /></button>
        <h2 aria-live="polite" style={{ textAlign: 'center', fontSize: 19 }}>{datumLang(d)}{f ? <small>{f.name}</small> : null}</h2>
        <button className="rundknopf" onClick={() => onWoche(plusTage(d, 1))} aria-label="Tag danach"><Symbol name="rechts" /></button>
        <button className="rundknopf" style={{ marginRight: -10 }} onClick={zu} aria-label="Schließen"><Symbol name="zu" /></button>
      </div>
      <div className="schnell" role="group" aria-label="Mit einem Tipp eintragen">
        {stifte.map((v) => (
          <button key={v.id} type="button" style={stiftStil(v.farbe)} className={strichRichtung(t, v) === 'wegnehmen' ? 'an' : ''} aria-pressed={strichRichtung(t, v) === 'wegnehmen'} onClick={() => mitStift(v)}>
            <b>{v.name}</b>{hatZeiten(v) ? <i>{zeitraum(v.von, v.bis)}</i> : null}
          </button>
        ))}
        {zeiten.map((x) => <button key={`${x.von}${x.bis}`} type="button" className="eigen" onClick={() => eigene(x, false)}><b>{zeitraum(x.von, x.bis)}</b><i>zuletzt benutzt</i></button>)}
        <button type="button" className="eigen" onClick={() => eigene(zeiten[0] ?? { von: 540, bis: 1020, pause: 30 }, true)}><b>Eigene Zeit</b><i>selbst eintragen</i></button>
      </div>
      {eintraege.map((e) => (
        <div key={e.id}>
          <EintragZeile d={d} e={e} z={z} jetzt={jetzt} offen={offen === e.id} setOffen={(x) => setOffen(x ? e.id : null)} />
          {offen === e.id && e.art === 'arbeit' && !e.vorlageId && hatZeiten(e) ? <button className="knopf leicht" onClick={() => onVorlage(e)}><Symbol name="plus" groesse={20} />Diese Zeit als Stift merken</button> : null}
        </div>
      ))}
      {notizOffen || t?.notiz || t?.symbol ? (
        <div className="eintrag">
          <div className="symbolwahl" role="group" aria-label="Symbol">
            {SYMBOLE.map((s) => (
              <button key={s} type="button" aria-label={SYMBOL_NAMEN[s]} title={SYMBOL_NAMEN[s]} aria-pressed={t?.symbol === s} onClick={() => {
                const { symbol: _, ...r } = lies(d)
                aendereTag(d, aufgeraeumt(t?.symbol === s ? r : { ...r, symbol: s }))
              }}><Symbol name={s} /></button>
            ))}
          </div>
          <label className="feld"><span className="nur-vorlesen">Notiz</span>
            <textarea defaultValue={t?.notiz ?? ''} key={d} placeholder="Notiz, z. B. Geburtstag oder Übergabe" maxLength={1000} onBlur={(e) => { if (e.target.value !== (lies(d).notiz ?? '')) setzeNotiz(e.target.value) }} />
          </label>
        </div>
      ) : null}
      <div className="werkzeuge">
        {!(notizOffen || t?.notiz || t?.symbol) ? <button type="button" onClick={() => setNotizOffen(true)}><Symbol name="notiz" groesse={20} />Notiz</button> : null}
        <button type="button" onClick={onKopieren}><Symbol name="kopieren" groesse={20} />Woche {kalenderwoche(d).kw} kopieren</button>
        {eintraege.length > 0 ? <button type="button" onClick={() => aendereTag(d, aufgeraeumt({ ...lies(d), eintraege: [] }), 'Tag geleert')}><Symbol name="radierer" groesse={20} />Leeren</button> : null}
      </div>
    </section>
  )
}
