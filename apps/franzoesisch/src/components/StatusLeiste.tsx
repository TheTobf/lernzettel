import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { Check, Flame } from 'lucide-react'
import { db } from '../db'
import { aktuellerStreak, levelInfo, rangFuer } from '../motivation'
import { gluecksbringerDa } from '../pass'
import { lerntag } from '../tag'
import { DEFAULT_PROFILE, DEFAULT_SETTINGS } from '../types'

/** Tage in Folge, Tagesziel und Level – kompakt für Kopfzeile und Seitenleiste. */
export default function StatusLeiste({ kompakt = false }: { kompakt?: boolean }) {
  const p = { ...DEFAULT_PROFILE, ...useLiveQuery(() => db.profile.get('me')) }
  const s = { ...DEFAULT_SETTINGS, ...useLiveQuery(() => db.settings.get('me')) }
  const heute = p.activeDays[lerntag()] ?? 0
  const ziel = Math.min(1, heute / s.dailyGoal)
  const streak = aktuellerStreak(p, Date.now(), gluecksbringerDa(p))
  const lv = levelInfo(p.xp)
  const R = 15, U = 2 * Math.PI * R
  return (
    <Link to="/statistik" className={`flex min-h-11 items-center gap-2.5 ${kompakt ? '' : 'rounded-xl p-2'}`} aria-label={`${streak} Tage in Folge, Tagesziel ${heute} von ${s.dailyGoal}, Level ${lv.level}`}>
      <span className={`flex items-center gap-0.5 font-bold tabular-nums ${streak ? 'text-gold' : 'text-leise'}`}><Flame size={20} />{streak}</span>
      <svg width={34} height={34} viewBox="0 0 36 36" aria-hidden>
        <circle cx={18} cy={18} r={R} fill="none" stroke="var(--linie)" strokeWidth={4} />
        <circle cx={18} cy={18} r={R} fill="none" strokeWidth={4} strokeLinecap="round" stroke={ziel >= 1 ? 'var(--richtig)' : 'var(--akzent)'}
          strokeDasharray={U} strokeDashoffset={U * (1 - ziel)} opacity={ziel ? 1 : 0} transform="rotate(-90 18 18)" />
        {ziel >= 1 ? <Check x={10} y={10} size={16} stroke="var(--richtig)" strokeWidth={3} /> : <text x={18} y={22} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--tinte)">{heute}</text>}
      </svg>
      {!kompakt && <span className="leading-tight"><span lang="fr" className="block font-bold">{rangFuer(lv.level).fr}</span><span className="text-sm text-leise">Level {lv.level}</span></span>}
    </Link>
  )
}
