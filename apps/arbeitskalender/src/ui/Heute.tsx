// Die eine Antwort, wegen der man die App öffnet: Wann arbeite ich als Nächstes – oder wie lange noch?
import type { ReactNode } from 'react'
import { lage, type Lage } from '../kern/auswertung.ts'
import { tageZwischen, type Datum } from '../kern/datum.ts'
import { datumLang, dauerLang, gross, inWorten, tagInWorten, uhr, uhrVon, zeitraum } from '../kern/format.ts'
import type { Eintrag, Tag, Vorlage } from '../kern/modell.ts'
import { gemesseneMinuten, gemessenePause, geplanteSpanne, hatZeiten } from '../kern/schicht.ts'
import { heute, MINUTE } from '../kern/zeit.ts'
import { aendereTag, jetztZustand, melde } from '../daten/speicher.ts'
import { kennung } from '../kern/modell.ts'
import { Symbol } from './Symbol.tsx'
import { stiftStil } from './teile.tsx'

const ersetzeEintrag = (t: Tag, e: Eintrag): Tag => ({ ...t, eintraege: t.eintraege.map((x) => (x.id === e.id ? e : x)) })

/** Findet die Schicht, zu der ein Einstempeln jetzt gehört, sonst wird ein neuer Eintrag angelegt. */
export function stempleEin(jetzt: number): void {
  const z = jetztZustand()
  const h = heute(jetzt)
  const t = z.tage.get(h)
  const l = lage({ tage: z.tage, jetzt })
  const ziel = l.jetzt && !l.jetzt.eintrag.ist ? l.jetzt : l.naechste?.datum === h ? l.naechste : null
  const ist = { von: jetzt, bis: null, pausen: [] }
  if (ziel) {
    const tag = z.tage.get(ziel.datum)
    if (tag) aendereTag(ziel.datum, ersetzeEintrag(tag, { ...ziel.eintrag, ist }))
  } else {
    const job = z.jobs.find((j) => !j.archiv)
    if (!job) return
    const neu: Eintrag = { id: kennung(), jobId: job.id, art: 'arbeit', vorlageId: null, von: null, bis: null, pause: 0, ist }
    aendereTag(h, { ...(t ?? { datum: h, geaendert: 0 }), eintraege: [...(t?.eintraege ?? []), neu] })
  }
  melde(`Eingestempelt um ${uhrVon(jetzt)}`, { rueckgaengig: false })
}

function Stempeluhr({ d, e, jetzt, oeffne }: { d: Datum; e: Eintrag; jetzt: number; oeffne: (d: Datum) => void }) {
  const ist = e.ist
  if (!ist) return null
  const pause = ist.pausen.find((p) => p.bis === null)
  const speichere = (neu: NonNullable<Eintrag['ist']>) => {
    const t = jetztZustand().tage.get(d)
    if (t) aendereTag(d, ersetzeEintrag(t, { ...e, ist: neu }))
  }
  return (
    <div className="stempel">
      <button className="knopf zweit klein" style={{ background: 'var(--wand2)' }} onClick={() => {
        const t = Date.now()
        speichere(pause ? { ...ist, pausen: ist.pausen.map((p) => (p.bis === null ? { ...p, bis: t } : p)) } : { ...ist, pausen: [...ist.pausen, { von: t, bis: null }] })
      }}>{pause ? 'Pause beenden' : 'Pause'}</button>
      <button className="knopf klein" onClick={() => {
        const t = Date.now()
        const fertig = { ...ist, bis: t, pausen: ist.pausen.map((p) => (p.bis === null ? { ...p, bis: t } : p)) }
        speichere(fertig)
        melde(`Ausgestempelt um ${uhrVon(t)}, ${dauerLang(gemesseneMinuten(fertig, t))}`)
        oeffne(d)
      }}>Ausstempeln</button>
      <span className="klein leise" style={{ alignSelf: 'center', flexBasis: '100%' }}>
        Gestempelt seit {uhrVon(ist.von)}, {dauerLang(gemesseneMinuten(ist, jetzt))} gearbeitet
        {gemessenePause(ist, jetzt) > 0 ? `, ${dauerLang(gemessenePause(ist, jetzt))} Pause` : ''}
      </span>
    </div>
  )
}

export function Heute({ tage, vorlagen, jetzt, stempeluhr, oeffne, kopf, leer }: {
  tage: ReadonlyMap<Datum, Tag>; vorlagen: ReadonlyMap<string, Vorlage>; jetzt: number; stempeluhr: boolean; oeffne?: (d: Datum) => void; kopf?: ReactNode; leer: ReactNode
}) {
  const l: Lage = lage({ tage, jetzt })
  const h = heute(jetzt)
  const v = (e: Eintrag) => (e.vorlageId ? vorlagen.get(e.vorlageId) : undefined)
  const name = (e: Eintrag) => v(e)?.name ?? e.name ?? 'Arbeit'
  const schicht = (e: Eintrag) => <span className="markiert" style={stiftStil(v(e)?.farbe ?? 'himmel')}>{name(e)}</span>
  const status = l.jetzt ? '' : l.geschafft ? 'Feierabend' : l.heuteArt === 'urlaub' ? 'heute Urlaub' : l.heuteArt === 'krank' ? 'heute krank' : l.naechste?.datum === h ? '' : tage.size > 0 ? 'heute frei' : ''
  const n = l.naechste
  let titel: ReactNode
  let dazu: ReactNode = null
  let balken: ReactNode = null
  if (l.jetzt) {
    const { eintrag, bis, von } = l.jetzt
    const offen = Math.ceil((bis - jetzt) / MINUTE)
    const plan = hatZeiten(eintrag)
    titel = plan && offen > 0 ? <>Noch {dauerLang(offen)}</> : plan ? <>Schon {dauerLang(-offen)} länger</> : <>Du arbeitest gerade</>
    if (plan) {
      const anteil = Math.min(1, Math.max(0, (jetzt - von) / (bis - von)))
      dazu = <>{schicht(eintrag)} bis {uhr(eintrag.bis)}, {Math.round(anteil * 100)}{'\u00a0'}% geschafft</>
      balken = <div className="fortschritt" style={stiftStil(v(eintrag)?.farbe ?? 'himmel')} aria-hidden="true"><span style={{ width: `${anteil * 100}%` }} /></div>
    }
  } else if (n) {
    const spanne = geplanteSpanne(n.eintrag, n.datum)
    titel = <>{gross(tagInWorten(n.datum, h))} {schicht(n.eintrag)}</>
    dazu = spanne && hatZeiten(n.eintrag) ? <>{zeitraum(n.eintrag.von, n.eintrag.bis)}, {inWorten(spanne[0], jetzt)}</> : null
  } else {
    titel = tage.size > 0 ? 'Keine Schicht geplant' : 'Hier entsteht dein Plan'
    dazu = leer
  }
  const nah = l.jetzt ? !l.jetzt.eintrag.ist : n?.datum === h || (l.geschafft === null && n === null && [...(tage.get(h)?.eintraege ?? [])].length > 0)
  return (
    <header className="heute">
      <div className="zeile zwischen">
        <p className="klein leise" style={{ fontWeight: 600 }}>{datumLang(h)}{status ? `, ${status}` : ''}</p>
        {kopf}
      </div>
      <h1>{titel}</h1>
      {balken}
      {dazu ? <p className="wann">{dazu}</p> : null}
      {l.jetzt && n && tageZwischen(h, n.datum) <= 14 ? <p className="klein leise">Danach: {tagInWorten(n.datum, h)}, {hatZeiten(n.eintrag) ? zeitraum(n.eintrag.von, n.eintrag.bis) : ''}, {name(n.eintrag)}</p> : null}
      {stempeluhr && oeffne ? (l.jetzt?.eintrag.ist
        ? <Stempeluhr d={l.jetzt.datum} e={l.jetzt.eintrag} jetzt={jetzt} oeffne={oeffne} />
        : nah ? <div className="stempel"><button className="knopf zweit klein" style={{ background: 'var(--wand2)' }} onClick={() => stempleEin(Date.now())}><Symbol name="stunden" groesse={20} />Einstempeln</button></div> : null) : null}
    </header>
  )
}
