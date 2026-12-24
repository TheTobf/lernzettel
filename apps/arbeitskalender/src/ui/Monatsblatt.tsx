// Das Monatsblatt: jede Schicht ein Strich mit dem Textmarker, gleiche Nachbartage laufen ineinander.
import { memo, useRef, type PointerEvent as Zeiger, type KeyboardEvent } from 'react'
import { kalenderwoche, monatVon, plusTage, tagVon, tageVonBis, WOCHENTAGE, WOCHENTAGE_KURZ, wochenDesMonats, wochentag, type Datum, type Monat } from '../kern/datum.ts'
import type { FeiertagSuche } from '../kern/feiertage.ts'
import { datumLang, uhrVon, zeitraum, zeitraumKnapp } from '../kern/format.ts'
import type { Eintrag, StiftFarbe, Tag, Vorlage } from '../kern/modell.ts'
import { hatZeiten, TAGESZEIT_NAMEN, tageszeit } from '../kern/schicht.ts'
import { Symbol, SYMBOL_NAMEN } from './Symbol.tsx'
import { stiftStil } from './teile.tsx'

export interface Streifen {
  schluessel: string
  kuerzel: string
  zeit: string
  name: string
  farbe: StiftFarbe
  art: Eintrag['art']
}

const FREI_FARBEN: Record<string, StiftFarbe> = { urlaub: 'wiese', krank: 'rosa', frei: 'stein' }
const ART_TEXT = { urlaub: ['U', 'Urlaub'], krank: ['K', 'krank'], frei: ['', 'frei'] } as const

/** Was in einem Tagesfeld steht. Mehrere gleiche Abwesenheiten werden zu einem Streifen. */
export function streifen(t: Tag | undefined, vorlagen: ReadonlyMap<string, Vorlage>): Streifen[] {
  const aus: Streifen[] = []
  for (const e of t?.eintraege ?? []) {
    if (e.art === 'arbeit') {
      const v = e.vorlageId ? vorlagen.get(e.vorlageId) : undefined
      const zeiten = hatZeiten(e) ? tageszeit(e.von, e.bis) : 'tag'
      aus.push({
        schluessel: `${e.vorlageId}${e.von}-${e.bis}`,
        kuerzel: v?.kuerzel ?? (e.name ? Array.from(e.name)[0]?.toUpperCase() ?? 'A' : TAGESZEIT_NAMEN[zeiten].kuerzel),
        zeit: hatZeiten(e) ? zeitraumKnapp(e.von, e.bis) : e.ist ? `${uhrVon(e.ist.von)}${e.ist.bis ? `–${uhrVon(e.ist.bis)}` : ''}` : '',
        name: v?.name ?? e.name ?? 'Eigene Zeit',
        farbe: v?.farbe ?? 'himmel', art: 'arbeit',
      })
    } else if (!aus.some((s) => s.art === e.art)) {
      const v = [...vorlagen.values()].find((x) => x.art === e.art && !x.archiv)
      aus.push({ schluessel: e.art, kuerzel: ART_TEXT[e.art][0], zeit: ART_TEXT[e.art][1], name: v?.name ?? ART_TEXT[e.art][1], farbe: v?.farbe ?? FREI_FARBEN[e.art] ?? 'stein', art: e.art })
    }
  }
  return aus
}

export function tagAnsage(d: Datum, t: Tag | undefined, vorlagen: ReadonlyMap<string, Vorlage>, feiertag: FeiertagSuche): string {
  const f = feiertag(d)
  const teile = (t?.eintraege ?? []).map((e) => {
    if (e.art !== 'arbeit') return e.art
    const name = (e.vorlageId ? vorlagen.get(e.vorlageId)?.name : undefined) ?? e.name ?? 'Eigene Zeit'
    return hatZeiten(e) ? `${name} ${zeitraum(e.von, e.bis)} Uhr` : name
  })
  return [datumLang(d), f?.name, teile.length ? teile.join(', ') : 'nichts eingetragen', t?.symbol ? SYMBOL_NAMEN[t.symbol] : '', t?.notiz ? `Notiz: ${t.notiz}` : ''].filter(Boolean).join(', ')
}

const Tagesfeld = memo(function Tagesfeld({ d, t, links, rechts, neben, heute, gewaehlt, vorlagen, feiertag, kw, neu, fokus }: {
  d: Datum; t: Tag | undefined; links: string; rechts: string; neben: boolean; heute: boolean; gewaehlt: boolean
  vorlagen: ReadonlyMap<string, Vorlage>; feiertag: FeiertagSuche; kw: number | null; neu: boolean; fokus: boolean
}) {
  const s = streifen(t, vorlagen)
  const rot = wochentag(d) === 6 || feiertag(d) !== undefined
  const tausch = t?.eintraege.some((e) => e.tausch)
  return (
    <button
      type="button" data-datum={d} tabIndex={fokus ? 0 : -1} aria-label={tagAnsage(d, t, vorlagen, feiertag)} aria-current={heute ? 'date' : undefined}
      className={`tag${rot ? ' rot' : ''}${neben ? ' neben' : ''}${heute ? ' heute-tag' : ''}${gewaehlt ? ' gewaehlt' : ''}${neu ? ' auf' : ''}`}
    >
      <span className="kopf">
        <span className="nr">{tagVon(d)}</span>
        <span className="zeichen">
          {tausch ? <Symbol name="tausch" groesse={14} /> : null}
          {t?.symbol ? <Symbol name={t.symbol} groesse={15} /> : t?.notiz ? <Symbol name="notiz" groesse={14} /> : null}
        </span>
        {kw !== null && !t?.symbol && !t?.notiz && !tausch ? <span className="kw">KW{'\u200a'}{kw}</span> : null}
      </span>
      <span className="striche" data-n={s.length > 2 ? 3 : s.length}>
        {s.slice(0, 3).map((x, i) => (
          <span key={i} className={`strich${x.art === 'frei' ? ' frei' : ''}${x.zeit.length > 7 && s.length === 1 ? ' eng' : ''}`} style={stiftStil(x.farbe)}
            data-l={(s.length === 1 && links === x.schluessel) || undefined} data-r={(s.length === 1 && rechts === x.schluessel) || undefined}>
            {x.kuerzel ? <b>{x.kuerzel}</b> : null}
            {x.zeit && s.length > 1 && x.zeit.length > 5 && x.zeit.includes('–') ? <i className="knapp">ab {x.zeit.split('–')[0]}</i> : null}
            {x.zeit ? <i className={s.length > 1 && x.zeit.length > 5 && x.zeit.includes('–') ? 'voll' : undefined}>{x.zeit.length <= 7 || s.length > 1 ? x.zeit : x.zeit.split('–').map((z, n) => <span key={n}>{n ? z : `${z}–`}</span>)}</i> : null}
          </span>
        ))}
      </span>
    </button>
  )
})

export interface MonatsblattProps {
  monat: Monat
  tage: ReadonlyMap<Datum, Tag>
  vorlagen: ReadonlyMap<string, Vorlage>
  feiertag: FeiertagSuche
  heute: Datum
  gewaehlt?: Datum | null
  kwZeigen?: boolean
  /** Ist ein Stift in der Hand, malt jede Berührung – auch über mehrere Tage gewischt. */
  malt?: boolean
  /** erstes Feld eines Strichs / weitere Felder */
  onMalen?: (d: Datum[], erstes: boolean) => void
  onTag?: (d: Datum) => void
  onBlaettern?: (n: 1 | -1) => void
  frisch?: ReadonlySet<Datum>
  richtung?: number
}

const feldUnter = (x: number, y: number): Datum | null =>
  document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-datum]')?.dataset.datum ?? null

export function Monatsblatt(p: MonatsblattProps) {
  const zug = useRef<{ x: number; y: number; start: Datum | null; letztes: Datum | null; malt: boolean; id: number } | null>(null)
  const klickWeg = useRef(false)
  const wochen = wochenDesMonats(p.monat)
  const einziger = (d: Datum): string => {
    const s = streifen(p.tage.get(d), p.vorlagen)
    return s.length === 1 ? (s[0]?.schluessel ?? '') : ''
  }

  const runter = (e: Zeiger<HTMLDivElement>) => {
    klickWeg.current = false
    if (e.button !== 0) return
    const d = feldUnter(e.clientX, e.clientY)
    zug.current = { x: e.clientX, y: e.clientY, start: d, letztes: null, malt: false, id: e.pointerId }
  }
  const zieht = (e: Zeiger<HTMLDivElement>) => {
    const z = zug.current
    if (!z || z.id !== e.pointerId || !p.malt || !p.onMalen) return
    if (!z.malt) {
      if (Math.abs(e.clientX - z.x) < 10 || !z.start) return
      z.malt = true
      klickWeg.current = true
      z.letztes = z.start
      p.onMalen([z.start], true)
    }
    const d = feldUnter(e.clientX, e.clientY)
    if (!d || !z.letztes || d === z.letztes) return
    // Bei schnellem Wischen übersprungene Tage derselben Reihe mitnehmen
    const [a, b] = d > z.letztes ? [z.letztes, d] : [d, z.letztes]
    const strecke = tageVonBis(a, b)
    p.onMalen(strecke.length <= 7 ? strecke.filter((x) => x !== z.letztes) : [d], false)
    z.letztes = d
  }
  const hoch = (e: Zeiger<HTMLDivElement>) => {
    const z = zug.current
    zug.current = null
    if (!z || z.malt || p.malt || !p.onBlaettern) return
    const dx = e.clientX - z.x
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(e.clientY - z.y) * 1.6) {
      klickWeg.current = true
      p.onBlaettern(dx < 0 ? 1 : -1)
    }
  }
  const klick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (klickWeg.current) {
      klickWeg.current = false
      return
    }
    const d = (e.target as HTMLElement).closest<HTMLElement>('[data-datum]')?.dataset.datum
    if (!d) return
    if (p.malt && p.onMalen) p.onMalen([d], true)
    else p.onTag?.(d)
  }
  const taste = (e: KeyboardEvent<HTMLDivElement>) => {
    const schritt = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]
    const d = (e.target as HTMLElement).dataset.datum
    if (!schritt || !d) return
    e.preventDefault()
    const ziel = plusTage(d, schritt)
    const feld = e.currentTarget.querySelector<HTMLElement>(`[data-datum="${ziel}"]`)
    if (feld) feld.focus()
    else p.onBlaettern?.(schritt > 0 ? 1 : -1)
  }
  const fokusTag = p.gewaehlt && monatVon(p.gewaehlt) === p.monat ? p.gewaehlt : monatVon(p.heute) === p.monat ? p.heute : `${p.monat}-01`

  return (
    <div className="monat">
      <div className="wochentage" aria-hidden="true">{WOCHENTAGE_KURZ.map((t) => <span key={t}>{t}</span>)}</div>
      <div
        key={p.monat} className={`raster${p.malt ? ' malt' : ''}${p.richtung ? ` blaettern-${p.richtung}` : ''}`} role="group" aria-label="Monatsblatt"
        onPointerDown={runter} onPointerMove={zieht} onPointerUp={hoch} onPointerCancel={() => { zug.current = null }} onClick={klick} onKeyDown={taste}
      >
        {wochen.map((woche) => (
          <div className="woche" key={woche[0]}>
            {woche.map((d, i) => (
              <Tagesfeld
                key={d} d={d} t={p.tage.get(d)} neben={monatVon(d) !== p.monat} heute={d === p.heute} gewaehlt={d === p.gewaehlt}
                links={i > 0 ? einziger(plusTage(d, -1)) : ''} rechts={i < 6 ? einziger(plusTage(d, 1)) : ''} vorlagen={p.vorlagen} feiertag={p.feiertag}
                kw={p.kwZeigen && i === 0 ? kalenderwoche(d).kw : null} neu={p.frisch?.has(d) ?? false} fokus={d === fokusTag}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

/** Eine Woche als Liste mit vollen Namen, Zeiten und Notizen */
export function Wochenliste({ montag, tage, vorlagen, feiertag, heute, gewaehlt, onTag }: {
  montag: Datum; tage: ReadonlyMap<Datum, Tag>; vorlagen: ReadonlyMap<string, Vorlage>; feiertag: FeiertagSuche; heute: Datum; gewaehlt?: Datum | null; onTag?: (d: Datum) => void
}) {
  return (
    <div className="wochenliste">
      {tageVonBis(montag, plusTage(montag, 6)).map((d) => {
        const t = tage.get(d)
        const f = feiertag(d)
        const s = streifen(t, vorlagen)
        return (
          <button type="button" key={d} data-datum={d} onClick={() => onTag?.(d)} aria-label={tagAnsage(d, t, vorlagen, feiertag)}
            className={`${wochentag(d) === 6 || f ? 'rot' : ''}${d === gewaehlt ? ' gewaehlt' : ''}`}>
            <span className="datum"><b>{tagVon(d)}</b><span className="klein leise">{d === heute ? 'heute' : WOCHENTAGE[wochentag(d)]?.slice(0, 2)}</span></span>
            <span>
              {s.map((x, i) => (
                <span key={i} className="breitstrich" style={stiftStil(x.farbe)}><b>{x.name}</b>{x.art === 'arbeit' ? <span>{x.zeit.includes('–') ? `${x.zeit} Uhr` : x.zeit}</span> : null}</span>
              ))}
              {f ? <span className="klein minus">{f.name} </span> : null}
              {t?.notiz ? <span className="klein leise">{t.notiz}</span> : null}
              {s.length === 0 && !f && !t?.notiz ? <span className="leise">–</span> : null}
            </span>
          </button>
        )
      })}
    </div>
  )
}
