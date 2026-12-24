// Startseite: Heute, Monatsblatt, Stifte
import { useEffect, useMemo, useRef, useState } from 'react'
import { alsTage } from '../kern/teilen.ts'
import { werteMonat } from '../kern/auswertung.ts'
import { ersterVon, istDatum, kalenderwoche, letzterVon, monatPlus, monatVon, montagVon, plusTage, tageDesMonats, tageVonBis, type Datum, type Monat, MONATE } from '../kern/datum.ts'
import { anzahl, datumKurz, datumMitTag, dauer, monatLang } from '../kern/format.ts'
import { feiertagSuche } from '../kern/feiertage.ts'
import { kopiereWoche, male, radiere, strichRichtung, type Strich } from '../kern/malen.ts'
import type { Tag, Vorlage } from '../kern/modell.ts'
import { heute } from '../kern/zeit.ts'
import { aendereEinstellungen, aendereTage, jetztZustand, melde, meldungWeg, rueckgaengig, useZustand } from '../daten/speicher.ts'
import { kontextVon, useJetzt, useMedia } from '../ui/haken.ts'
import { Heute } from '../ui/Heute.tsx'
import { Monatsblatt, Wochenliste } from '../ui/Monatsblatt.tsx'
import { Symbol } from '../ui/Symbol.tsx'
import { TagFeld } from '../ui/TagFeld.tsx'
import { Auswahl, Fenster, Frage, Stift } from '../ui/teile.tsx'
import { geheZu, zurueck } from '../ui/weg.ts'
import { ladeEntwurf } from './Schichten.tsx'

type Hand = { art: 'stift'; id: string } | { art: 'radierer' } | { art: 'woche'; montag: Datum }

/** bleibt beim Wechsel zwischen den Seiten erhalten */
let gemerkterMonat: Monat | null = null
let gemerkteAnsicht: 'monat' | 'woche' = 'monat'
let gemerkterPlan: string | null = null

/** Reihenfolge in der Ablage: Schichten nach Job, dann Urlaub, krank, frei */
export function alsStifte(vorlagen: Vorlage[], jobs: { id: string }[]): Vorlage[] {
  const rang = new Map(jobs.map((j, i) => [j.id, i]))
  return vorlagen.filter((v) => !v.archiv && (v.jobId === null || rang.has(v.jobId))).sort((a, b) => {
    const x = (v: Vorlage) => (v.art === 'arbeit' ? (rang.get(v.jobId ?? '') ?? 0) : 100)
    return x(a) - x(b) || a.reihe - b.reihe
  })
}

export function Monatswahl({ monat, setze, zu }: { monat: Monat; setze: (m: Monat) => void; zu: () => void }) {
  const [jahr, setJahr] = useState(Number(monat.slice(0, 4)))
  return (
    <Fenster titel="Monat wählen" zu={zu}>
      <div className="felder">
        <div className="zeile zwischen">
          <button className="rundknopf" aria-label="Jahr davor" onClick={() => setJahr(jahr - 1)}><Symbol name="links" /></button>
          <b style={{ fontSize: 22 }} aria-live="polite">{jahr}</b>
          <button className="rundknopf" aria-label="Jahr danach" onClick={() => setJahr(jahr + 1)}><Symbol name="rechts" /></button>
        </div>
        <div className="monatswahl">
          {MONATE.map((n, i) => {
            const m = `${jahr}-${String(i + 1).padStart(2, '0')}`
            return <button key={n} aria-current={m === monat ? 'true' : undefined} onClick={() => { setze(m); zu() }}>{n}</button>
          })}
        </div>
      </div>
    </Fenster>
  )
}

export function Plan({ tag }: { tag: string | undefined }) {
  const z = useZustand()
  const jetzt = useJetzt()
  const h = heute(jetzt)
  const breit = useMedia('(min-width: 900px)')
  const gewaehlt = istDatum(tag) ? tag : null
  const [monat, setMonatRoh] = useState<Monat>(() => (gewaehlt ? monatVon(gewaehlt) : (gemerkterMonat ?? monatVon(h))))
  const [ansicht, setAnsichtRoh] = useState(gemerkteAnsicht)
  const [montag, setMontag] = useState<Datum>(() => montagVon(gewaehlt ?? h))
  const [richtung, setRichtung] = useState(0)
  const [hand, setHandRoh] = useState<Hand | null>(null)
  const [nurJob, setNurJob] = useState<string>('alle')
  const [fenster, setFenster] = useState<'menue' | 'monat' | 'leeren' | null>(null)
  const [frisch, setFrisch] = useState<ReadonlySet<Datum>>(new Set())
  const [plan, setPlanRoh] = useState<string | null>(() => (z.plaene.some((p) => p.id === gemerkterPlan) ? gemerkterPlan : z.jobs.length === 0 ? (z.plaene[0]?.id ?? null) : null))
  const strich = useRef<{ richtung: Strich; tage: Set<Datum> } | null>(null)

  const setMonat = (m: Monat) => {
    setRichtung(m > monat ? 1 : m < monat ? -1 : 0)
    gemerkterMonat = m
    setMonatRoh(m)
    if (monatVon(montag) !== m) setMontag(montagVon(m === monatVon(h) ? h : ersterVon(m)))
  }
  const setAnsicht = (a: 'monat' | 'woche') => {
    gemerkteAnsicht = a
    setAnsichtRoh(a)
    if (a === 'woche') setMontag(montagVon(gewaehlt ?? (monatVon(h) === monat ? h : ersterVon(monat))))
  }
  const setPlan = (p: string | null) => {
    gemerkterPlan = p
    setPlanRoh(p)
    setHandRoh(null)
  }
  const setHand = (x: Hand | null) => {
    setHandRoh(x)
    strich.current = null
    if (x && gewaehlt) zurueck('/')
    if (x) meldungWeg()
  }

  // Wird ein Tag außerhalb des Blatts gewählt, blättert das Blatt mit.
  const [altTag, setAltTag] = useState(gewaehlt)
  if (altTag !== gewaehlt) {
    setAltTag(gewaehlt)
    if (gewaehlt) {
      const m = monatVon(gewaehlt)
      if (m !== monat) {
        setRichtung(m > monat ? 1 : -1)
        gemerkterMonat = m
        setMonatRoh(m)
      }
      if (montagVon(gewaehlt) !== montag) setMontag(montagVon(gewaehlt))
      if (hand) setHandRoh(null)
    }
  }
  useEffect(() => {
    if (frisch.size === 0) return
    const t = setTimeout(() => setFrisch(new Set()), 260)
    return () => clearTimeout(t)
  }, [frisch])
  useEffect(() => {
    if (!hand) return
    const taste = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setHandRoh(null)
    }
    document.addEventListener('keydown', taste)
    return () => document.removeEventListener('keydown', taste)
  }, [hand])

  const fremd = plan ? z.plaene.find((p) => p.id === plan) : undefined
  const fremdTage = useMemo(() => (fremd ? alsTage(fremd) : null), [fremd])
  const vorlagen = useMemo(() => new Map((fremdTage?.vorlagen ?? z.vorlagen).map((v) => [v.id, v])), [fremdTage, z.vorlagen])
  const tage = fremdTage?.tage ?? z.tage
  const feiertag = useMemo(() => (fremd ? feiertagSuche(fremd.land) : z.feiertag), [fremd, z.feiertag])
  const jobs = z.jobs.filter((j) => !j.archiv)
  const stifte = alsStifte(z.vorlagen, jobs)
  const erster = jobs[0]
  const vHand = hand?.art === 'stift' ? stifte.find((v) => v.id === hand.id) : undefined

  const malen = (ds: Datum[], erstes: boolean) => {
    if (!hand || !erster) return
    const jetztTage = jetztZustand().tage
    if (hand.art === 'woche') {
      if (!erstes || !ds[0]) return
      const ziel = montagVon(ds[0])
      if (ziel === hand.montag) return melde('Das ist die kopierte Woche selbst')
      const neu = kopiereWoche(hand.montag, ziel, jetztTage)
      aendereTage(neu, `Woche ${kalenderwoche(hand.montag).kw} in Woche ${kalenderwoche(ziel).kw} eingesetzt`)
      setFrisch(new Set(neu.keys()))
      return
    }
    if (erstes || !strich.current) {
      const t = ds[0] ? jetztTage.get(ds[0]) : undefined
      strich.current = { richtung: vHand ? strichRichtung(t, vHand) : 'wegnehmen', tage: new Set() }
    }
    const s = strich.current
    const neu = new Map<Datum, Tag | null>()
    for (const d of ds) {
      if (s.tage.has(d)) continue
      const alt = jetztTage.get(d)
      if (hand.art === 'radierer') {
        if (alt?.eintraege.length) neu.set(d, radiere(alt))
      } else if (vHand && (s.richtung === 'setzen' || strichRichtung(alt, vHand) === 'wegnehmen')) {
        neu.set(d, male(alt, d, vHand, s.richtung, erster.id, vHand.art !== 'arbeit' && nurJob !== 'alle' ? nurJob : null))
      }
      s.tage.add(d)
    }
    if (neu.size === 0) return
    aendereTage(neu, 'Strich', { still: true, anhaengen: !erstes })
    setGemalt((g) => g + 1)
    if (s.richtung === 'setzen') setFrisch(new Set(neu.keys()))
  }
  const [gemalt, setGemalt] = useState(0)

  const k = kontextVon(z, jetzt)
  const werte = fremd ? null : werteMonat(monat, k)
  const stunden = werte ? werte.jobs.reduce((s, j) => s + j.gearbeitet + j.offen, 0) : 0
  const schichten = werte ? werte.schichten.reduce((s, x) => s + x.anzahl, 0) : 0
  const feiertage = tageDesMonats(monat).flatMap((d) => {
    const f = feiertag(d)
    return f ? [`${datumKurz(d)} ${f.name}`] : []
  })
  const kwText = (d: Datum) => `KW ${kalenderwoche(d).kw}, ${datumKurz(d)}–${datumKurz(plusTage(d, 6))}`
  const blaettern = (n: 1 | -1) => {
    if (ansicht === 'monat') setMonat(monatPlus(monat, n))
    else {
      const neu = plusTage(montag, 7 * n)
      setMontag(neu)
      gemerkterMonat = monatVon(plusTage(neu, 3))
      setMonatRoh(gemerkterMonat)
    }
  }
  const woanders = ansicht === 'monat' ? monat !== monatVon(h) : montag !== montagVon(h)
  const waehle = (d: Datum) => {
    if (fremd) return
    meldungWeg()
    if (d === gewaehlt) zurueck('/')
    else geheZu(`/tag/${d}`, { ersetzen: gewaehlt !== null })
  }
  const leeren = () => {
    const neu = new Map<Datum, Tag | null>()
    for (const d of tageDesMonats(monat)) if (z.tage.get(d)?.eintraege.length) neu.set(d, radiere(z.tage.get(d)))
    if (neu.size) aendereTage(neu, `${monatLang(monat)} geleert`)
  }

  const tagfeld = gewaehlt && !fremd ? (
    <TagFeld d={gewaehlt} z={z} jetzt={jetzt} stifte={stifte} zu={() => zurueck('/')} onWoche={(d) => geheZu(`/tag/${d}`, { ersetzen: true })}
      onKopieren={() => { setHand({ art: 'woche', montag: montagVon(gewaehlt) }) }}
      onVorlage={(e) => { ladeEntwurf({ von: e.von, bis: e.bis, pause: e.pause, name: e.name ?? '' }); geheZu('/mehr/schichten/neu') }} />
  ) : null

  return (
    <div className={`plan${gewaehlt && !fremd ? ' mit-tag' : ''}`}>
      <Heute tage={tage} vorlagen={vorlagen} jetzt={jetzt} stempeluhr={!fremd && z.einstellungen.stempeluhr} oeffne={fremd ? undefined : (d) => geheZu(`/tag/${d}`)}
        kopf={null}
        leer={fremd ? 'In diesem Plan steht keine kommende Schicht mehr.' : z.tage.size > 0 ? 'Such dir unten einen Stift aus und tippe auf deine nächsten Arbeitstage.' : 'Such dir unten einen Stift aus und tippe auf deine Arbeitstage.'} />
      <div className="links">
        {fremd && !erster && z.plaene.length === 1 ? <p style={{ padding: '0 16px 10px', fontWeight: 700, fontSize: 18 }}>Plan von {fremd.name || 'jemandem'}</p> : z.plaene.length > 0 ? (
          <div style={{ padding: '0 12px 10px' }}>
            <Auswahl name="Welcher Plan?" wert={plan ?? 'ich'} setze={(x) => setPlan(x === 'ich' ? null : x)}
              werte={[...(jobs.length ? [['ich', 'Mein Plan'] as const] : []), ...z.plaene.map((p) => [p.id, p.name || 'Geteilter Plan'] as const)]} />
          </div>
        ) : null}
        <div className="papier">
          <div className="monatskopf">
            <button className="rundknopf" aria-label={ansicht === 'monat' ? 'Monat davor' : 'Woche davor'} onClick={() => blaettern(-1)}><Symbol name="links" /></button>
            <h2><button aria-label={`${monatLang(monat)}, anderen Monat wählen`} onClick={() => setFenster('monat')}>{ansicht === 'monat' ? monatLang(monat) : <span style={{ fontSize: 20 }}>{kwText(montag)}</span>}</button></h2>
            <button className="rundknopf" aria-label={ansicht === 'monat' ? 'Monat danach' : 'Woche danach'} onClick={() => blaettern(1)}><Symbol name="rechts" /></button>
            <div className="rest">
              {woanders ? <button className="pille" onClick={() => { setMonat(monatVon(h)); setMontag(montagVon(h)) }}>Heute</button> : null}
              <button className="rundknopf" aria-label="Mehr zu diesem Blatt" onClick={() => setFenster('menue')}><Symbol name="punkte" /></button>
            </div>
          </div>
          {ansicht === 'monat' ? (
            <Monatsblatt monat={monat} tage={tage} vorlagen={vorlagen} feiertag={feiertag} heute={h} gewaehlt={gewaehlt} kwZeigen={z.einstellungen.kwZeigen} richtung={richtung}
              malt={hand !== null && !fremd} onMalen={malen} onTag={waehle} onBlaettern={blaettern} frisch={frisch} />
          ) : (
            <Wochenliste montag={montag} tage={tage} vorlagen={vorlagen} feiertag={feiertag} heute={h} gewaehlt={gewaehlt} onTag={(d) => (hand && !fremd ? malen([d], true) : waehle(d))} />
          )}
          <div className="unterm-blatt">
            {werte && werte.eintraege > 0 ? (
              <p>{anzahl(schichten, 'Schicht', 'Schichten')} im {monatLang(monat).split(' ')[0]}, {dauer(stunden)} Std. <a href="#/stunden">Auswertung ansehen</a></p>
            ) : null}
            {fremd ? <p className="leise">Plan von {fremd.name || 'jemandem'}, Stand {datumMitTag(fremd.stand)}. Änderungen kommen erst mit einem neuen Link.</p> : null}
            {feiertage.length > 0 ? <p className="fei">{feiertage.join(', ')}</p> : null}
            <button className="knopf leicht klein" style={{ justifySelf: 'start', marginLeft: -10 }} onClick={() => setAnsicht(ansicht === 'monat' ? 'woche' : 'monat')}>
              <Symbol name={ansicht === 'monat' ? 'mehr' : 'plan'} groesse={20} />{ansicht === 'monat' ? 'Als Wochenliste zeigen' : 'Als Monatsblatt zeigen'}
            </button>
          </div>
        </div>
        {!fremd && erster && !(gewaehlt && !breit) ? (
          <div className="ablage">
            {hand ? (
              <div className="ansage" role="status">
                <span>{hand.art === 'radierer' ? 'Radierer: Tippe auf Tage, die leer werden sollen.' : hand.art === 'woche' ? `Woche ${kalenderwoche(hand.montag).kw} kopiert: Tippe in die Woche, in die sie soll.` : `${vHand?.name}: Tippe auf die Tage oder wisch darüber.`}</span>
                {gemalt > 0 ? <button onClick={() => { rueckgaengig(); setGemalt((g) => Math.max(0, g - 1)) }} aria-label="Letzten Strich rückgängig machen" style={{ display: 'grid', placeItems: 'center' }}><Symbol name="rueck" /></button> : null}
                <button onClick={() => { setHand(null); setGemalt(0) }}>Fertig</button>
              </div>
            ) : null}
            {vHand && vHand.art !== 'arbeit' && jobs.length > 1 ? (
              <div style={{ background: 'var(--blatt)', padding: '6px 10px' }}>
                <Auswahl name="Für welchen Job?" wert={nurJob} setze={setNurJob} werte={[['alle', 'Alle Jobs'], ...jobs.map((j) => [j.id, j.name] as const)]} />
              </div>
            ) : null}
            <div className="stifte" role="toolbar" aria-label="Schichten zum Eintragen">
              {stifte.filter((v) => v.art === 'arbeit').map((v) => (
                <Stift key={v.id} v={v} an={hand?.art === 'stift' && hand.id === v.id} onClick={() => setHand(hand?.art === 'stift' && hand.id === v.id ? null : { art: 'stift', id: v.id })} />
              ))}
              <i className="strennung" aria-hidden="true" />
              {stifte.filter((v) => v.art !== 'arbeit').map((v) => (
                <Stift key={v.id} v={v} an={hand?.art === 'stift' && hand.id === v.id} onClick={() => setHand(hand?.art === 'stift' && hand.id === v.id ? null : { art: 'stift', id: v.id })} />
              ))}
              <button type="button" className="stift gummi" aria-label="Radierer" aria-pressed={hand?.art === 'radierer'} onClick={() => setHand(hand?.art === 'radierer' ? null : { art: 'radierer' })}><span /><span className="koerper"><b>Radierer</b></span></button>
              <button type="button" className="stift neu" aria-label="Neuer Stift" onClick={() => geheZu('/mehr/schichten/neu')}><span /><span className="koerper"><Symbol name="plus" groesse={20} /><b>Neuer Stift</b></span></button>
            </div>
          </div>
        ) : null}
      </div>
      {breit ? (tagfeld ?? (
        <aside className="bogen">
          {fremd ? <p>Tage in geteilten Plänen kannst du nur ansehen.</p> : <><h2>Tag auswählen</h2><p className="leise">Klick auf einen Tag, um Zeiten zu ändern, eine Notiz zu schreiben oder eine Woche zu kopieren. Schneller geht es mit den Stiften unter dem Blatt.</p></>}
        </aside>
      )) : tagfeld}

      {fenster === 'monat' ? <Monatswahl monat={monat} setze={setMonat} zu={() => setFenster(null)} /> : null}
      {fenster === 'leeren' ? <Frage titel={`${monatLang(monat)} leeren?`} ja="Alles wegnehmen" text="Alle Schichten, Urlaubs- und Kranktage in diesem Monat verschwinden. Notizen bleiben. Du kannst es danach rückgängig machen." zu={() => setFenster(null)} tu={leeren} /> : null}
      {fenster === 'menue' ? (
        <Fenster titel={ansicht === 'monat' ? monatLang(monat) : kwText(montag)} zu={() => setFenster(null)}>
          <div className="menue">
            {!fremd && erster ? (
              <>
                <button onClick={() => { setFenster(null); geheZu('/muster') }}><Symbol name="muster" /><span>Wochenmuster eintragen<small>Zum Beispiel Mo–Fr oder Früh und Spät im Wechsel</small></span></button>
                <button onClick={() => { setFenster(null); melde('Tippe auf einen Tag der Woche und dann auf „Woche kopieren“') }}><Symbol name="kopieren" /><span>Woche kopieren<small>Eine Woche in andere Wochen einsetzen</small></span></button>
              </>
            ) : null}
            <button onClick={() => { setFenster(null); setAnsicht(ansicht === 'monat' ? 'woche' : 'monat') }}><Symbol name={ansicht === 'monat' ? 'mehr' : 'plan'} /><span>{ansicht === 'monat' ? 'Als Wochenliste zeigen' : 'Als Monatsblatt zeigen'}</span></button>
            {!fremd && erster ? (
              <>
                <button onClick={() => { setFenster(null); geheZu('/suche') }}><Symbol name="suche" /><span>Suchen<small>Notizen, Schichten, Tausch</small></span></button>
                <button onClick={() => { setFenster(null); geheZu('/teilen') }}><Symbol name="teilen" /><span>Monat teilen oder drucken</span></button>
                <button onClick={() => { aendereEinstellungen({ kwZeigen: !z.einstellungen.kwZeigen }); setFenster(null) }}><Symbol name="plan" /><span>Kalenderwochen {z.einstellungen.kwZeigen ? 'ausblenden' : 'einblenden'}</span></button>
                {tageVonBis(ersterVon(monat), letzterVon(monat)).some((d) => z.tage.get(d)?.eintraege.length) ? <button style={{ color: 'var(--rot)' }} onClick={() => setFenster('leeren')}><Symbol name="papierkorb" /><span>Monat leeren</span></button> : null}
              </>
            ) : null}
          </div>
        </Fenster>
      ) : null}
    </div>
  )
}
