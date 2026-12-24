import { useEffect, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Check, Lock } from 'lucide-react'
import { db, setzeEinstellung } from '../db'
import { aktuelleSaison, besitz, gluecksbringerDa, stufeAus, tageBisEnde } from '../pass'
import { MINOU, MUSTER_CSS, SAISONS, STUFEN_PRO_SAISON, XP_PRO_STUFE, type Belohnung, type BelohnungsArt } from '../content/pass'
import { THEMEN } from '../motivation'
import { previewPack } from '../sfx'
import { DEFAULT_PROFILE, DEFAULT_SETTINGS, type Settings } from '../types'
import { Titel } from '../components/Bausteine'

type Feld = 'companion' | 'accent' | 'cardPattern' | 'soundPack' | 'edgeEffect' | 'title'
const ARTEN: { art: BelohnungsArt; titel: string; feld: Feld; ohne?: string }[] = [
  { art: 'tier', titel: 'Begleiter', feld: 'companion' }, { art: 'farbe', titel: 'Farben', feld: 'accent' },
  { art: 'muster', titel: 'Kartenmuster', feld: 'cardPattern', ohne: 'Schulheft' }, { art: 'klang', titel: 'Klänge', feld: 'soundPack', ohne: 'Standard' },
  { art: 'effekt', titel: 'Bildschirmrand', feld: 'edgeEffect', ohne: 'Aus' }, { art: 'titel', titel: 'Titel', feld: 'title', ohne: 'Keiner' },
]
const MONAT = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']
const wertVon = (b: Belohnung, feld: Feld) => (feld === 'companion' || feld === 'title' || feld === 'accent' ? b.id : b.wert ?? '')
const Punkt = ({ hell, dunkel }: { hell?: string; dunkel?: string }) => <span className="h-5 w-5 shrink-0 rounded-full" style={{ background: `linear-gradient(90deg, ${hell} 50%, ${dunkel} 50%)` }} />

export default function Pass() {
  const p = { ...DEFAULT_PROFILE, ...useLiveQuery(() => db.profile.get('me')) }
  const s: Settings = { ...DEFAULT_SETTINGS, ...useLiveQuery(() => db.settings.get('me')) }
  const aktuell = aktuelleSaison()
  const [saisonId, setSaisonId] = useState(aktuell.id)
  const saison = SAISONS.find((x) => x.id === saisonId)!
  const xp = p.seasonXp?.[saison.id] ?? 0
  const { stufe, rest, ratio, fertig } = stufeAus(xp)
  const owned = besitz(p)
  const ids = new Set(owned.map((b) => b.id))
  const leiste = useRef<HTMLDivElement>(null)
  const istAktuell = saison.id === aktuell.id
  const tage = tageBisEnde(saison)
  const stempel = SAISONS.flatMap((x) => x.stufen.filter((b) => b.art === 'stempel'))

  useEffect(() => {
    const el = leiste.current?.querySelector<HTMLElement>(`[data-stufe="${Math.min(stufe + 1, STUFEN_PRO_SAISON)}"]`)
    if (el && leiste.current) leiste.current.scrollLeft = el.offsetLeft - leiste.current.offsetLeft - 60
  }, [saisonId, stufe])

  const chip = (key: string, inhalt: React.ReactNode, aktiv: boolean, los?: () => void) => (
    <button key={key} type="button" onClick={los} disabled={!los} aria-pressed={aktiv}
      className={`flex min-h-11 items-center gap-2 rounded-full px-3.5 text-sm font-semibold ${aktiv ? 'bg-akzent text-auf-akzent' : 'bg-blatt-2'} ${los ? 'active:scale-95' : 'text-leise'}`}>{inhalt}</button>
  )

  return (
    <section className="space-y-5">
      <Titel de="Reise-Pass" fr="le passeport" />
      <p>Jede Übung bringt Punkte. Alle {XP_PRO_STUFE} Punkte erreichst du eine Stufe und bekommst etwas für deine Sammlung – es bleibt für immer.</p>

      <div className="grid grid-cols-4 gap-1 rounded-[14px] bg-blatt-2 p-1">
        {SAISONS.map((x) => <button key={x.id} onClick={() => setSaisonId(x.id)} aria-pressed={x.id === saisonId} className={`min-h-11 rounded-[11px] text-sm ${x.id === saisonId ? 'bg-blatt font-bold text-akzent' : 'text-leise'}`}>{x.name}</button>)}
      </div>

      <div className="blatt space-y-2 p-4">
        <div className="flex items-baseline justify-between gap-2"><span><b className="text-xl">{saison.region}</b> <span lang="fr" className="font-hand text-xs text-akzent">{saison.fr}</span></span>
          <span className="shrink-0 text-sm text-leise">{istAktuell ? (tage === 0 ? 'letzter Tag' : `noch ${tage} ${tage === 1 ? 'Tag' : 'Tage'}`) : `ab 1. ${MONAT[saison.monate[0] - 1]}`}</span></div>
        <div className="h-3 overflow-hidden rounded-full bg-blatt-2"><div className="h-full rounded-full bg-gold-flaeche" style={{ width: `${(fertig ? 1 : (stufe + ratio) / STUFEN_PRO_SAISON) * 100}%` }} /></div>
        <p className="text-sm">{fertig ? 'Alle 25 Stufen geschafft. Formidable !' : `Stufe ${stufe} von ${STUFEN_PRO_SAISON}, noch ${XP_PRO_STUFE - rest} Punkte bis Stufe ${stufe + 1}`}</p>
        <div ref={leiste} className="relative -mx-4 flex gap-2 overflow-x-auto px-4 pt-1 pb-1">
          {saison.stufen.map((b, i) => {
            const n = i + 1, hat = n <= stufe
            return (
              <div key={b.id} data-stufe={n} className={`flex w-24 shrink-0 flex-col items-center gap-1 rounded-[12px] p-2 text-center ${hat ? 'bg-gold-flaeche/25' : 'bg-blatt-2'} ${n === stufe + 1 && istAktuell ? 'shadow-[inset_0_0_0_2px_var(--akzent)]' : ''}`}>
                <span className="text-xs text-leise">Stufe {n}</span>
                <span className={`flex h-9 items-center text-3xl ${hat ? '' : 'opacity-55 grayscale'}`} aria-hidden>{b.art === 'farbe' ? <Punkt hell={b.hell} dunkel={b.dunkel} /> : b.icon}</span>
                <span className="line-clamp-2 min-h-8 text-xs leading-4 font-semibold">{b.name}</span>
                {hat ? <Check size={16} className="text-richtig" /> : <Lock size={14} className="text-leise" />}
              </div>
            )
          })}
        </div>
      </div>

      <h2 className="text-xl font-bold">Deine Sammlung</h2>
      {ARTEN.map(({ art, titel, feld, ohne }) => {
        const alle = [...(art === 'tier' ? [MINOU] : []), ...SAISONS.flatMap((x) => x.stufen.filter((b) => b.art === art))]
        const zu = alle.filter((b) => !ids.has(b.id)).length
        return (
          <div key={art} className="space-y-2">
            <div className="flex items-baseline justify-between"><b>{titel}</b>{zu > 0 && <span className="text-sm text-leise">{zu} noch verschlossen</span>}</div>
            <div className="flex flex-wrap gap-2">
              {ohne && chip('ohne', ohne, !s[feld], () => void setzeEinstellung({ [feld]: '' }))}
              {art === 'farbe' && THEMEN.filter((t) => p.unlockedThemes.includes(t.id) || t.id === 'bleu').map((t) => chip(t.id, <><Punkt hell={t.hell} dunkel={t.dunkel} />{t.name}</>, s.accent === t.id, () => void setzeEinstellung({ accent: t.id })))}
              {alle.filter((b) => ids.has(b.id)).map((b) => chip(b.id, <>
                {art === 'farbe' ? <Punkt hell={b.hell} dunkel={b.dunkel} /> : art === 'muster' ? <span className="h-5 w-8 rounded bg-blatt" style={{ background: `${MUSTER_CSS[b.wert!]('color-mix(in srgb, var(--akzent) 45%, transparent)')}, var(--blatt)` }} /> : art === 'titel' ? null : <span aria-hidden>{b.icon}</span>}{b.name}</>,
              s[feld] === wertVon(b, feld), () => { void setzeEinstellung({ [feld]: wertVon(b, feld) }); if (art === 'klang') previewPack(b.wert ?? '', { volume: s.volume, muted: s.muted }) }))}
            </div>
          </div>
        )
      })}

      <div className="blatt space-y-3 p-4">
        <div className="flex items-baseline justify-between"><b className="text-lg">Stempel</b><span className="text-sm text-leise">{stempel.filter((b) => ids.has(b.id)).length} von {stempel.length} gesammelt</span></div>
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
          {[...stempel.filter((b) => ids.has(b.id)), ...stempel.filter((b) => !ids.has(b.id)).slice(0, 3 - (stempel.filter((b) => ids.has(b.id)).length % 3))].map((b, i) => (ids.has(b.id) ? (
            <div key={b.id} className="flex aspect-square flex-col items-center justify-center rounded-full border-2 border-weiblich p-1.5 text-center text-weiblich" style={{ rotate: `${((i * 7) % 13) - 6}deg` }}>
              <span className="grid h-full w-full place-content-center rounded-full border border-weiblich/60 px-1"><span lang="fr" className="text-[0.78rem] leading-tight font-bold">{b.name}</span><span className="text-[0.65rem]">{b.text}</span></span>
            </div>
          ) : <div key={b.id} className="flex aspect-square items-center justify-center rounded-full border-2 border-dashed border-linie text-leise" title="Noch nicht freigeschaltet"><Lock size={16} /></div>))}
        </div>
      </div>

      <div className="blatt flex items-center gap-3 p-4"><span className="text-3xl" aria-hidden>🍀</span><div><b>Glücksbringer: {gluecksbringerDa(p)}</b><div className="text-sm text-leise">Verpasst du einen Tag, rettet einer davon automatisch deine Tage in Folge.</div></div></div>
    </section>
  )
}
