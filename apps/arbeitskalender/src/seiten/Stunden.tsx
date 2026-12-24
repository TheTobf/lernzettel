// Auswertung: Monat oder Jahr, je Job oder zusammen
import { useMemo, useState } from 'react'
import {
  kontostand, MINIJOB_STAND, minijobGrenze, summiere, urlaubImJahr, werteJahr, werteMonat, werteWochen, type JobAuswertung, type MonatsAuswertung, type Posten,
} from '../kern/auswertung.ts'
import { kalenderwoche, MONATE, MONATE_KURZ, monatPlus, monatVon, type Monat } from '../kern/datum.ts'
import { anzahl, datumKurz, datumMitTag, datumZahl, dauer, dauerLang, dauerPlusMinus, euro, ganz, monatLang, prozent, tageText, tageZahl } from '../kern/format.ts'
import type { Job } from '../kern/modell.ts'
import { heute } from '../kern/zeit.ts'
import { useZustand } from '../daten/speicher.ts'
import { kontextVon, useJetzt } from '../ui/haken.ts'
import { Symbol } from '../ui/Symbol.tsx'
import { Auswahl, Marke, Stift } from '../ui/teile.tsx'
import { Monatswahl } from './Plan.tsx'

let gemerkt: { monat: Monat; art: 'monat' | 'jahr' } | null = null

const POSTEN: Record<Posten['art'], string> = {
  arbeit: 'Arbeit', gehalt: 'Gehalt', urlaub: 'Urlaub', krank: 'Krankheit', feiertagFrei: 'Freie Feiertage', nacht: 'Nachtzuschlag', sonntag: 'Sonntagszuschlag', feiertag: 'Feiertagszuschlag',
}

interface Saeule { name: string; lang: string; minuten: number; fertig: number; soll: number | null; text: string }
function Balken({ werte, titel, sollText }: { werte: Saeule[]; titel: string; sollText: string }) {
  const hoechst = Math.max(60, ...werte.map((w) => Math.max(w.minuten, w.soll ?? 0))) * 1.14
  const solls = werte.map((w) => w.soll).filter((s): s is number => s !== null && s > 0)
  const soll = solls.length ? Math.max(...solls) : null
  return (
    <figure style={{ display: 'grid', gap: 6 }}>
      <div className="balken" role="img" aria-label={`${titel}: ${werte.map((w) => `${w.lang} ${dauer(w.minuten)} Stunden`).join(', ')}`}>
        {soll ? <span className="sollinie" style={{ bottom: `calc(20px + (100% - 20px) * ${soll / hoechst})` }} /> : null}
        {werte.map((w) => (
          <div key={w.lang} title={`${w.lang}: ${dauer(w.minuten)} Std`}>
            <span className={`saeule${w.fertig < w.minuten ? ' kommt' : ''}`} style={{ height: `${(w.minuten / hoechst) * 100}%`, ['--fertig' as string]: `${w.minuten ? (w.fertig / w.minuten) * 100 : 0}%` }}>{w.minuten > 0 ? <b>{w.text}</b> : null}</span>
            <span>{w.name}</span>
          </div>
        ))}
      </div>
      <figcaption className="hinweis">{soll ? sollText : ''}</figcaption>
    </figure>
  )
}

function Kopfwert({ s }: { s: Omit<JobAuswertung, 'jobId'> }) {
  const arbeit = s.gearbeitet + s.offen
  const gut = s.urlaub + s.krank
  const erreicht = arbeit + gut
  const voll = Math.max(erreicht, s.soll ?? 0, 1)
  return (
    <section className="bogen">
      <div>
        <p className="gross">{dauerLang(arbeit)}</p>
        <p>{s.offen > 0 && s.gearbeitet > 0 ? `davon ${dauer(s.gearbeitet)} schon geschafft, ${dauer(s.offen)} noch geplant` : s.offen > 0 ? 'geplant' : 'gearbeitet'}{gut > 0 ? `, dazu ${dauer(gut)} für ${[s.urlaub > 0 ? 'Urlaub' : '', s.krank > 0 ? 'Krankheit' : ''].filter(Boolean).join(' und ')}` : ''}</p>
      </div>
      {s.soll !== null && s.differenz !== null ? (
        <>
          <div className="messer" role="img" aria-label={`${dauer(erreicht)} von ${dauer(s.soll)} Stunden Soll`}>
            <span className="geplant" style={{ width: `${(erreicht / voll) * 100}%` }} /><span style={{ width: `${((s.gearbeitet + (s.offen > 0 ? 0 : gut)) / voll) * 100}%` }} />
          </div>
          <dl className="werte">
            <div><dt>Soll laut Vertrag</dt><dd>{dauer(s.soll)} Std</dd></div>
            <div><dt>{s.offen > 0 ? 'Am Ende voraussichtlich' : 'Unterschied zum Soll'}</dt><dd className={Math.round(s.differenz) < 0 ? 'minus' : Math.round(s.differenz) > 0 ? 'plus' : ''}>{dauerPlusMinus(s.differenz)} Std</dd></div>
          </dl>
        </>
      ) : null}
      {s.gestempelt.anzahl > 0 ? <p className="hinweis">{anzahl(s.gestempelt.anzahl, 'Schicht', 'Schichten')} gestempelt: {dauer(s.gestempelt.minuten)} statt geplanter {dauer(s.gestempelt.geplant)} Std.</p> : null}
    </section>
  )
}

function VerdienstKasten({ s, jobs, jahr, monate, werte }: { s: Omit<JobAuswertung, 'jobId'>; jobs: Job[]; jahr: number; monate: number; werte: MonatsAuswertung[] }) {
  const mini = jobs.filter((j) => j.minijob)
  if (!s.verdienst || s.verdienst.cent <= 0) return null
  return (
    <section className="bogen">
      <h2>Verdienst, geschätzt</h2>
      <div><p className="gross" style={{ fontSize: 34 }}>{euro(s.verdienst.cent)}</p><p>brutto, vor Steuern und Abgaben</p></div>
      <dl className="werte">
        {s.verdienst.posten.map((p) => (
          <div key={`${p.art}${p.prozent ?? ''}`}><dt>{POSTEN[p.art]}<small>{p.minuten !== null ? `${dauer(p.minuten)} Std${p.prozent ? `, ${prozent(p.prozent)}` : ''}` : 'fest vereinbart'}</small></dt><dd>{euro(p.cent)}</dd></div>
        ))}
      </dl>
      {mini.map((j) => {
        const cent = werte.reduce((x, m) => x + (m.jobs.find((a) => a.jobId === j.id)?.verdienst?.cent ?? 0), 0)
        const g = minijobGrenze(jahr)
        const grenze = g.cent * monate
        const rest = grenze - cent
        return (
          <div className="kasten" key={j.id}>
            <p><b>{mini.length > 1 || jobs.length > 1 ? `${j.name}: ` : ''}{rest >= 0 ? `Noch ${euro(rest)} bis zur Minijob-Grenze` : `${euro(-rest)} über der Minijob-Grenze`}</b></p>
            <div className="messer" style={{ background: 'var(--blatt)' }} aria-hidden="true"><span style={{ width: `${Math.min(100, (cent / grenze) * 100)}%`, background: rest < 0 ? 'var(--rot)' : undefined }} /></div>
            <p className="hinweis">Grenze {g.jahr}: {euro(g.cent).replace(',00', '')} im Monat{monate > 1 ? `, ${euro(grenze).replace(',00', '')} im Jahr` : ''}. Stand {MINIJOB_STAND}, ohne Gewähr.{g.jahr !== jahr ? ` Für ${jahr} ist noch keine Grenze hinterlegt.` : ''}</p>
          </div>
        )
      })}
    </section>
  )
}

export function Stunden() {
  const z = useZustand()
  const jetzt = useJetzt(60_000)
  const h = heute(jetzt)
  const [monat, setMonatRoh] = useState<Monat>(gemerkt?.monat ?? monatVon(h))
  const [art, setArtRoh] = useState<'monat' | 'jahr'>(gemerkt?.art ?? 'monat')
  const [nurJob, setNurJob] = useState('alle')
  const [wahl, setWahl] = useState(false)
  const setMonat = (m: Monat) => { gemerkt = { monat: m, art }; setMonatRoh(m) }
  const setArt = (a: 'monat' | 'jahr') => { gemerkt = { monat, art: a }; setArtRoh(a) }
  const jobs = z.jobs.filter((j) => !j.archiv)
  const jobId = nurJob === 'alle' || !jobs.some((j) => j.id === nurJob) ? null : nurJob
  const jahr = Number(monat.slice(0, 4))
  const k = useMemo(() => kontextVon(z, jetzt), [z, jetzt])
  const monate = useMemo(() => (art === 'monat' ? [werteMonat(monat, k, jobId)] : werteJahr(jahr, k, jobId)), [art, monat, jahr, k, jobId])
  const belegt = monate.filter((m) => m.eintraege > 0)
  const s = summiere((art === 'monat' ? monate : belegt).flatMap((m) => m.jobs))
  const gezeigt = jobId ? jobs.filter((j) => j.id === jobId) : jobs
  const konten = gezeigt.map((j) => [j, kontostand(j, k)] as const).filter(([, x]) => x !== null)
  const schichten = new Map<string, MonatsAuswertung['schichten'][number]>()
  for (const m of monate) for (const x of m.schichten) {
    const da = schichten.get(x.id)
    schichten.set(x.id, da ? { ...da, anzahl: da.anzahl + x.anzahl, minuten: da.minuten + x.minuten } : { ...x })
  }
  const liste = [...schichten.values()].sort((a, b) => b.anzahl - a.anzahl)
  const wochenenden = belegt.reduce((x, m) => ({ frei: x.frei + m.wochenenden.frei, gesamt: x.gesamt + m.wochenenden.gesamt }), { frei: 0, gesamt: 0 })
  const ruhe = monate.flatMap((m) => m.kurzeRuhe)
  const leer = belegt.length === 0
  const saeulen: Saeule[] = art === 'monat'
    ? werteWochen(monat, k, jobId).map((w) => {
        const kw = kalenderwoche(w.montag).kw
        const ende = Date.parse(w.montag) + 7 * 86_400_000
        return { name: `KW ${kw}`, lang: `Kalenderwoche ${kw}`, minuten: w.minuten, fertig: ende <= Date.parse(h) + 86_400_000 ? w.minuten : 0, soll: w.soll, text: dauer(w.minuten) }
      })
    : monate.map((m, i) => {
        const a = summiere(m.jobs)
        return { name: MONATE_KURZ[i]?.slice(0, 1) ?? '', lang: MONATE[i] ?? '', minuten: a.gearbeitet + a.offen, fertig: a.gearbeitet, soll: null, text: ganz((a.gearbeitet + a.offen) / 60) }
      })
  const titel = art === 'monat' ? monatLang(monat) : String(jahr)

  return (
    <div className="seite zwei">
      <header className="seitenkopf ganz zwischen"><h1>Stunden</h1></header>
      <div className="ganz felder" style={{ gap: 10 }}>
        <Auswahl name="Zeitraum" wert={art} setze={setArt} werte={[['monat', 'Monat'], ['jahr', 'Jahr']]} />
        <div className="monatsschritt">
          <button className="rundknopf" aria-label="Davor" onClick={() => setMonat(monatPlus(monat, art === 'monat' ? -1 : -12))}><Symbol name="links" /></button>
          <button onClick={() => setWahl(true)} aria-label={`${titel}, ändern`}>{titel}</button>
          <button className="rundknopf" aria-label="Danach" onClick={() => setMonat(monatPlus(monat, art === 'monat' ? 1 : 12))}><Symbol name="rechts" /></button>
        </div>
        {jobs.length > 1 ? <div className="chips" role="group" aria-label="Job"><button className="chip" aria-pressed={!jobId} onClick={() => setNurJob('alle')}>Alle Jobs</button>{jobs.map((j) => <button key={j.id} className="chip" aria-pressed={jobId === j.id} onClick={() => setNurJob(j.id)}>{j.name}</button>)}</div> : null}
      </div>
      {leer ? (
        <section className="bogen leer ganz">
          <div className="stiftbild" aria-hidden="true">{z.vorlagen.filter((v) => !v.archiv && v.art === 'arbeit').slice(0, 3).map((v) => <Stift key={v.id} v={v} />)}</div>
          <h2>{titel} ist noch leer</h2>
          <p>Sobald du Schichten einträgst, stehen hier deine Stunden, Wochenenden und Urlaubstage.</p>
          <a className="knopf" href="#/">Schichten eintragen</a>
        </section>
      ) : (
        <>
          <Kopfwert s={s} />
          {konten.length > 0 ? (
            <section className="bogen">
              <h2>Überstunden-Konto</h2>
              <dl className="werte">
                {konten.map(([j, x]) => x ? (
                  <div key={j.id}><dt>{konten.length > 1 ? j.name : 'Stand gestern Abend'}<small>{x.ab > h ? `Beginnt am ${datumZahl(x.ab)}` : `Gezählt ab ${datumZahl(x.ab)}`}</small></dt>
                    <dd style={{ fontSize: 22 }} className={Math.round(x.minuten) < 0 ? 'minus' : Math.round(x.minuten) > 0 ? 'plus' : ''}>{dauerPlusMinus(x.minuten)}</dd></div>
                ) : null)}
              </dl>
            </section>
          ) : null}
          <section className="bogen">
            <h2>{art === 'monat' ? 'Stunden je Woche' : 'Stunden je Monat'}</h2>
            <Balken werte={saeulen} titel={art === 'monat' ? 'Stunden je Woche' : 'Stunden je Monat'} sollText="Gestrichelt: dein Soll für eine volle Woche." />
            {art === 'monat' ? <p className="hinweis" style={{ marginTop: -8 }}>Ganze Wochen, auch mit Tagen aus dem Nachbarmonat.{saeulen.some((x) => x.fertig < x.minuten) ? ' Heller: noch geplant.' : ''}</p> : <p className="hinweis" style={{ marginTop: -8 }}>Gezählt werden Monate, in denen etwas eingetragen ist.</p>}
          </section>
          <VerdienstKasten s={s} jobs={gezeigt} jahr={jahr} monate={art === 'monat' ? 1 : 12} werte={monate} />
          <section className="bogen">
            <h2>Schichten</h2>
            {liste.length ? <ul className="schichtliste">{liste.map((x) => <li key={x.id}><Marke kuerzel={x.kuerzel} farbe={x.farbe} /><span>{x.name}</span><b>{x.anzahl} ×</b><span className="leise">{dauer(x.minuten)} Std</span></li>)}</ul> : <p className="leise">Keine Schichten in diesem Zeitraum.</p>}
            <dl className="werte">
              <div><dt>Arbeitstage</dt><dd>{monate.reduce((x, m) => x + m.arbeitstage, 0)}</dd></div>
              <div><dt>Freie Wochenenden<small>ohne Schicht an Samstag und Sonntag</small></dt><dd>{wochenenden.frei} von {wochenenden.gesamt}</dd></div>
              <div><dt>Längste Strecke ohne freien Tag</dt><dd>{tageText(Math.max(0, ...monate.map((m) => m.laengsteStrecke)))}</dd></div>
              {s.nacht > 0 ? <div><dt>Nachtstunden</dt><dd>{dauer(s.nacht)} Std</dd></div> : null}
              {s.sonntag > 0 ? <div><dt>Sonntagsstunden</dt><dd>{dauer(s.sonntag)} Std</dd></div> : null}
              {s.feiertag > 0 ? <div><dt>Stunden an Feiertagen</dt><dd>{dauer(s.feiertag)} Std</dd></div> : null}
            </dl>
          </section>
          <section className="bogen">
            <h2>Urlaub und Krankheit</h2>
            {gezeigt.map((j) => {
              const u = urlaubImJahr(j, jahr, k)
              return (
                <dl className="werte" key={j.id}>
                  <div><dt>Urlaub {jahr}{gezeigt.length > 1 ? `, ${j.name}` : ''}<small>{tageZahl(u.genommen)} genommen, {tageZahl(u.geplant)} geplant</small></dt><dd>{u.uebrig === null ? <a href={`#/mehr/jobs/${j.id}`}>Anspruch eintragen</a> : <span className={u.uebrig < 0 ? 'minus' : ''}>{u.uebrig < 0 ? `${tageText(-u.uebrig)} zu viel` : `${tageText(u.uebrig)} übrig`}</span>}</dd></div>
                </dl>
              )
            })}
            <dl className="werte"><div style={{ borderTop: '1px solid var(--linie)', paddingTop: 8 }}><dt>Krank {art === 'monat' ? `im ${MONATE[Number(monat.slice(5)) - 1]}` : jahr}</dt><dd>{tageText(s.krankTage)}</dd></div></dl>
          </section>
          {ruhe.length > 0 ? (
            <section className="bogen">
              <h2>Kurze Nächte</h2>
              <p>Zwischen diesen Schichten liegen weniger als 11 Stunden Ruhe. So viel sieht das Arbeitszeitgesetz normalerweise vor, manche Branchen haben Ausnahmen.</p>
              <div className="werte">{ruhe.slice(0, 6).map((r) => <div key={r.von}><span>{datumMitTag(r.von)} auf {datumMitTag(r.bis)}</span><b>{dauer(r.minuten)} Std</b></div>)}</div>
              {ruhe.length > 6 ? <p className="hinweis">und {ruhe.length - 6} weitere</p> : null}
            </section>
          ) : null}
          <div className="ganz knoepfe">
            <a className="knopf zweit" href="#/teilen"><Symbol name="drucken" groesse={20} />Stundenzettel</a>
            <a className="knopf leicht" href="#/mehr/rechnen">So wird gerechnet</a>
          </div>
        </>
      )}
      {gezeigt.length > 0 && gezeigt.every((j) => !j.soll && !j.lohn) && !leer ? <p className="ganz hinweis" style={{ padding: '0 4px' }}>Trag unter <a href="#/mehr/jobs">Mehr, Jobs</a> deine Vertragsstunden und deinen Lohn ein, dann siehst du hier auch Überstunden und Verdienst ({datumKurz(h)}).</p> : null}
      {wahl ? <Monatswahl monat={monat} setze={setMonat} zu={() => setWahl(false)} /> : null}
    </div>
  )
}
