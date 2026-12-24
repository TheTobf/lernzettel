import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Download, RefreshCw, Trash2, Upload } from 'lucide-react'
import { allesLoeschen, APP_ID, db, exportBackup, importBackup, pruefeBackup, setzeEinstellung } from '../db'
import { useStimmen } from '../audio'
import { franzoesische, stimmeName } from '../stimmen'
import { DEFAULT_PROFILE, DEFAULT_SETTINGS, type Settings } from '../types'
import { THEMEN } from '../motivation'
import { ALLE_BELOHNUNGEN } from '../content/pass'
import { besitztId } from '../pass'
import { isoTag } from '../tag'
import { letzterSync, synchronisieren, syncToken } from '../sync'
import StimmeTesten, { StimmenAnleitung } from '../components/StimmeHilfe'
import LautHilfe from '../components/LautHilfe'
import { Titel } from '../components/Bausteine'

const feld = 'min-h-12 rounded-[10px] bg-blatt-2 px-3 text-base'

export default function Einstellungen() {
  const s: Settings = { ...DEFAULT_SETTINGS, ...useLiveQuery(() => db.settings.get('me')) }
  const profile = { ...DEFAULT_PROFILE, ...useLiveQuery(() => db.profile.get('me')) }
  const { stimmen } = useStimmen()
  const fr = franzoesische(stimmen)
  const [laut, setLaut] = useState(false)
  const set = (p: Partial<Settings>) => void setzeEinstellung(p)
  const farben = [...THEMEN.map((t) => ({ ...t, frei: profile.unlockedThemes.includes(t.id) || t.id === 'bleu' })), ...ALLE_BELOHNUNGEN.filter((b) => b.art === 'farbe' && besitztId(profile, b.id)).map((b) => ({ id: b.id, name: b.name, hell: b.hell!, dunkel: b.dunkel!, bedingung: '', frei: true }))]

  return (
    <section className="space-y-5">
      <Titel de="Einstellungen" fr="les réglages" />

      <Gruppe titel="Lernen">
        <Zeile label="Neue Wörter am Tag" wert={`${s.newPerDay}`}><input type="range" min={0} max={60} step={5} value={s.newPerDay} aria-label="Neue Wörter am Tag" onChange={(e) => set({ newPerDay: +e.target.value })} className="h-11 w-full" /></Zeile>
        <Zeile label="Tagesziel" wert={`${s.dailyGoal} Übungen`}><input type="range" min={5} max={100} step={5} value={s.dailyGoal} aria-label="Tagesziel in Übungen" onChange={(e) => set({ dailyGoal: +e.target.value })} className="h-11 w-full" /></Zeile>
        <Schalter label="Neue Wörter erst nach allen Wiederholungen" an={s.neueNachWiederholungen} setze={(v) => set({ neueNachWiederholungen: v })} />
      </Gruppe>

      <Gruppe titel="Aussprache">
        <Zeile label="Stimme">
          <select value={fr.some((v) => v.voiceURI === s.stimme) ? s.stimme : ''} aria-label="Französische Stimme" onChange={(e) => set({ stimme: e.target.value })} className={`${feld} w-full`}>
            <option value="">Automatisch{fr[0] ? `: ${stimmeName(fr[0])}` : ''}</option>
            {fr.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{stimmeName(v)}</option>)}
          </select>
        </Zeile>
        <Zeile label="Sprechtempo" wert={`${Math.round(s.tempo * 100)} %`}><input type="range" min={0.6} max={1.1} step={0.05} value={s.tempo} aria-label="Sprechtempo" onChange={(e) => set({ tempo: +e.target.value })} className="h-11 w-full" /></Zeile>
        <Zeile label="Lautstärke" wert={`${Math.round(s.volume * 100)} %`}><input type="range" min={0.1} max={1} step={0.05} value={s.volume} aria-label="Lautstärke" onChange={(e) => set({ volume: +e.target.value })} className="h-11 w-full" /></Zeile>
        <div className="px-4 py-3"><StimmeTesten volume={s.volume} /></div>
        <Schalter label="Karten automatisch vorlesen" an={s.autoplayAudio} setze={(v) => set({ autoplayAudio: v })} />
        <Schalter label="Lautschrift zeigen" an={s.lautschrift} setze={(v) => set({ lautschrift: v })} />
        <button onClick={() => setLaut(true)} className="min-h-12 w-full px-4 text-left font-semibold text-akzent">Wie lese ich die Lautschrift?</button>
        <Schalter label="Alles stumm" an={s.muted} setze={(v) => set({ muted: v })} />
        <details className="px-4 py-3"><summary className="min-h-8 cursor-pointer font-semibold">Bessere Stimme laden</summary><div className="pt-2"><StimmenAnleitung /></div></details>
      </Gruppe>

      <Gruppe titel="Aussehen">
        <Zeile label="Design">
          <div className="grid grid-cols-3 gap-1 rounded-[12px] bg-blatt-2 p-1">
            {([['system', 'wie Gerät'], ['hell', 'hell'], ['dunkel', 'dunkel']] as const).map(([id, l]) => <button key={id} onClick={() => set({ theme: id })} aria-pressed={s.theme === id} className={`min-h-11 rounded-[9px] ${s.theme === id ? 'bg-blatt font-bold text-akzent' : 'text-leise'}`}>{l}</button>)}
          </div>
        </Zeile>
        <Zeile label="Farbe">
          <div className="flex flex-wrap gap-2">
            {farben.map((t) => (
              <button key={t.id} type="button" disabled={!t.frei} onClick={() => set({ accent: t.id })} aria-pressed={s.accent === t.id} className={`flex min-h-11 items-center gap-2 rounded-full px-3.5 text-sm font-semibold ${s.accent === t.id ? 'bg-akzent text-auf-akzent' : 'bg-blatt-2'} ${t.frei ? '' : 'text-leise'}`}>
                <span className="h-4 w-4 rounded-full" style={{ background: `linear-gradient(90deg, ${t.hell} 50%, ${t.dunkel} 50%)` }} />{t.frei ? t.name : t.bedingung}
              </button>
            ))}
          </div>
        </Zeile>
        <Schalter label="Kleine Bilder zu den Wörtern" an={s.emoji} setze={(v) => set({ emoji: v })} />
        <Schalter label="Beispielsatz schon auf der Vorderseite" an={s.vorderseite === 'satz'} setze={(v) => set({ vorderseite: v ? 'satz' : 'wort' })} />
        <Schalter label="Große Knöpfe und Wischen" an={s.grosseKnoepfe} setze={(v) => set({ grosseKnoepfe: v })} />
        <Schalter label="Bedeutung Buchstabe für Buchstabe" an={s.typewriter} setze={(v) => set({ typewriter: v })} />
        <Schalter label="Vibration" an={s.vibration} setze={(v) => set({ vibration: v })} />
      </Gruppe>

      <Daten />
      <Abgleich />

      <details className="blatt p-4 text-sm">
        <summary className="cursor-pointer font-semibold">Über die App, Quellen und Lizenzen</summary>
        <div className="space-y-2 pt-2 text-leise">
          <p>App-Stand: {new Date(__APP_STAND__).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })} Uhr</p>
          <p>Sätze, Übersetzungen und Erklärungen hat eine KI (Claude) geschrieben und durchgesehen. Muttersprachler haben sie nicht gegengelesen, einzelne Fehler sind möglich.</p>
          <p>Reihenfolge der Alltagswörter: FrequencyWords von Hermit Dave (OpenSubtitles 2018, CC BY-SA 4.0). Lautschrift abgeleitet aus ipa-dict (MIT). Verbformen geprüft mit verbecc und Lefff.</p>
          <p>Schriften: Bricolage Grotesque und Playwrite France Moderne (SIL Open Font License 1.1). Symbole: Lucide (ISC).</p>
        </div>
      </details>
      {laut && <LautHilfe onClose={() => setLaut(false)} />}
    </section>
  )
}

const Gruppe = ({ titel, children }: { titel: string; children: React.ReactNode }) => <div className="space-y-2"><h2 className="text-xl font-bold">{titel}</h2><div className="blatt zeilen">{children}</div></div>
const Zeile = ({ label, wert, children }: { label: string; wert?: string; children: React.ReactNode }) => (
  <div className="space-y-1 px-4 py-3"><div className="flex justify-between gap-3"><span>{label}</span>{wert && <b className="tabular-nums">{wert}</b>}</div>{children}</div>
)
const Schalter = ({ label, an, setze }: { label: string; an: boolean; setze: (v: boolean) => void }) => (
  <label className="flex min-h-14 cursor-pointer items-center justify-between gap-4 px-4 py-2"><span>{label}</span>
    <span className="relative inline-flex shrink-0"><input type="checkbox" role="switch" checked={an} onChange={(e) => setze(e.target.checked)} className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0" />
      <span className="h-7 w-12 rounded-full bg-leise/50 transition peer-checked:bg-akzent peer-focus-visible:outline-3 peer-focus-visible:outline-akzent" /><span className="absolute top-1 left-1 h-5 w-5 rounded-full bg-blatt transition-transform peer-checked:translate-x-5" /></span></label>
)

function Daten() {
  const [msg, setMsg] = useState<string>()
  const sichern = async () => {
    const b = await exportBackup()
    const datei = new File([JSON.stringify(b)], `${APP_ID}-${isoTag(new Date())}.json`, { type: 'application/json' })
    // iPhone: über „Teilen“ in Dateien sichern; sonst normaler Download
    if (/iphone|ipad/i.test(navigator.userAgent) && navigator.canShare?.({ files: [datei] })) {
      try { await navigator.share({ files: [datei] }) } catch { return }
    } else {
      const url = URL.createObjectURL(datei)
      const a = document.createElement('a')
      a.href = url
      a.download = datei.name
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 10_000)
    }
    setMsg(`Gesichert: ${b.cards.length} Karten.`)
  }
  const laden = async (f?: File) => {
    if (!f) return
    try {
      const b: unknown = JSON.parse(await f.text())
      pruefeBackup(b)
      if (!confirm(`Sicherung${b.exportedAt ? ` vom ${new Date(b.exportedAt).toLocaleDateString('de-DE')}` : ''} mit ${b.cards.length} Karten laden? Der Fortschritt auf diesem Gerät wird ersetzt.`)) return
      await importBackup(b)
      setMsg(`Geladen: ${b.cards.length} Karten.`)
    } catch (e) { setMsg(e instanceof SyntaxError ? 'Das ist keine Sicherung von Mot à Mot.' : (e as Error).message) }
  }
  const loeschen = async () => {
    if (!confirm('Wirklich den ganzen Fortschritt auf diesem Gerät löschen? Das lässt sich nicht rückgängig machen.')) return
    await allesLoeschen()
    setMsg('Alles gelöscht. Du startest wieder von vorn.')
  }
  return (
    <div className="space-y-2">
      <h2 className="text-xl font-bold">Sicherung</h2>
      <div className="blatt space-y-3 p-4">
        <p>Dein Fortschritt liegt nur auf diesem Gerät. Speichere ab und zu eine Datei – damit ziehst du auch auf ein neues Handy um.</p>
        <button onClick={() => void sichern()} className="knopf-haupt w-full"><Download size={20} /> Sicherung speichern</button>
        <label className="knopf-rand relative w-full cursor-pointer"><Upload size={20} /> Sicherung laden<input type="file" accept="application/json,.json" className="sr-only" onChange={(e) => { void laden(e.target.files?.[0]); e.target.value = '' }} /></label>
        {msg && <p role="status" className="font-semibold">{msg}</p>}
        <button onClick={() => void loeschen()} className="flex min-h-11 items-center gap-2 text-sm text-falsch"><Trash2 size={16} /> Fortschritt löschen und neu anfangen</button>
      </div>
    </div>
  )
}

/** Automatischer Abgleich zwischen zwei Geräten über ein privates GitHub-Gist (für Fortgeschrittene, deshalb zugeklappt). */
function Abgleich() {
  const [token, setToken] = useState(syncToken.get())
  const [eingabe, setEingabe] = useState('')
  const [msg, setMsg] = useState<string>()
  const [busy, setBusy] = useState(false)
  const zeit = letzterSync()
  const jetzt = async () => {
    setBusy(true)
    try { setMsg(await synchronisieren()) } catch (e) { setMsg((e as Error).message) }
    setBusy(false)
  }
  return (
    <details className="blatt p-4" open={!!token}>
      <summary className="cursor-pointer font-semibold">Zwei Geräte automatisch abgleichen</summary>
      <div className="space-y-3 pt-3">
        {token ? (
          <>
            <p>Aktiv: Der Abgleich läuft beim Öffnen und Verlassen der App.{zeit && ` Zuletzt am ${new Date(zeit).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })} Uhr.`}</p>
            <div className="flex gap-2"><button onClick={() => void jetzt()} disabled={busy} className="knopf-haupt flex-1"><RefreshCw size={18} /> {busy ? 'Gleicht ab …' : 'Jetzt abgleichen'}</button>
              <button onClick={() => { if (confirm('Abgleich auf diesem Gerät beenden? Dein Fortschritt bleibt erhalten.')) { syncToken.set(''); setToken('') } }} className="knopf-leise">Trennen</button></div>
          </>
        ) : (
          <>
            <p className="text-sm">Dafür brauchst du ein kostenloses GitHub-Konto. Erstelle dort einen Schlüssel mit dem Recht „gist“ und füge ihn auf beiden Geräten ein. Er bleibt nur auf dem Gerät. Einfacher geht der Umzug mit der Sicherungsdatei oben.</p>
            <a className="flex min-h-11 items-center font-semibold text-akzent underline" target="_blank" rel="noreferrer" href="https://github.com/settings/tokens/new?scopes=gist&description=Mot%20a%20Mot">Schlüssel bei GitHub erstellen</a>
            <div className="flex gap-2"><input type="password" value={eingabe} onChange={(e) => setEingabe(e.target.value)} placeholder="ghp_…" aria-label="GitHub-Schlüssel" autoComplete="off" className={`${feld} min-w-0 flex-1`} />
              <button onClick={() => { syncToken.set(eingabe); setToken(syncToken.get()); setEingabe(''); void jetzt() }} disabled={!eingabe.trim() || busy} className="knopf-haupt">Verbinden</button></div>
          </>
        )}
        {msg && <p role="status">{msg}</p>}
      </div>
    </details>
  )
}
