import Dexie, { type EntityTable } from 'dexie'
import {
  DEFAULT_PROFILE, DEFAULT_SETTINGS,
  type CardState, type Profile, type ReviewLogEntry, type Settings,
} from './types'

/** Name der Datenbank, der Sicherung und der Schlüssel im Browser – auf derselben Adresse können andere Apps liegen. */
export const APP_ID = 'mot-a-mot'

/** Nur Nutzerdaten liegen in IndexedDB – die Lerninhalte kommen als statisches JSON. */
export class LernDB extends Dexie {
  cards!: EntityTable<CardState, 'id'>
  reviewLog!: EntityTable<ReviewLogEntry, 'id'>
  profile!: EntityTable<Profile, 'id'>
  settings!: EntityTable<Settings, 'id'>

  constructor(name: string = APP_ID) {
    super(name)
    this.version(1).stores({
      cards: 'id, kind, refId, due, state',
      reviewLog: '++id, cardId, kind, at',
      profile: 'id',
      settings: 'id',
    })
  }
}

export const db = new LernDB()

export async function getSettings(d: LernDB = db): Promise<Settings> {
  return { ...DEFAULT_SETTINGS, ...(await d.settings.get('me')) }
}

/** Ändert einzelne Einstellungen (liest vorher den aktuellen Stand, damit nichts überschrieben wird). */
export async function setzeEinstellung(patch: Partial<Settings>, d: LernDB = db) {
  await d.transaction('rw', d.settings, async () => { await d.settings.put({ ...(await getSettings(d)), ...patch, id: 'me' }) })
}

export async function getProfile(d: LernDB = db): Promise<Profile> {
  return { ...DEFAULT_PROFILE, ...(await d.profile.get('me')) }
}

export interface Backup {
  app: typeof APP_ID
  version: 1
  exportedAt: string
  cards: CardState[]
  reviewLog: ReviewLogEntry[]
  profile?: Profile
  settings?: Settings
}

export async function exportBackup(d: LernDB = db): Promise<Backup> {
  return {
    app: APP_ID,
    version: 1,
    exportedAt: new Date().toISOString(),
    cards: await d.cards.toArray(),
    reviewLog: await d.reviewLog.toArray(),
    profile: await d.profile.get('me'),
    settings: await d.settings.get('me'),
  }
}

/** Prüft eine Sicherung, bevor irgendetwas ersetzt wird. */
export function pruefeBackup(b: unknown): asserts b is Backup {
  const x = b as Partial<Backup> | null
  if (!x || typeof x !== 'object' || x.app !== APP_ID) throw new Error('Das ist keine Sicherung von Mot à Mot.')
  if (!Array.isArray(x.cards) || !Array.isArray(x.reviewLog) || x.cards.some((c) => typeof c?.id !== 'string' || typeof c?.due !== 'number')) {
    throw new Error('Die Sicherung ist beschädigt. Dein Fortschritt auf diesem Gerät bleibt unverändert.')
  }
}

/** Ersetzt alle Nutzerdaten durch die Sicherung (alles oder nichts). */
export async function importBackup(backup: unknown, d: LernDB = db): Promise<void> {
  pruefeBackup(backup)
  await d.transaction('rw', [d.cards, d.reviewLog, d.profile, d.settings], async () => {
    await Promise.all([d.cards.clear(), d.reviewLog.clear(), d.profile.clear(), d.settings.clear()])
    await d.cards.bulkPut(backup.cards)
    await d.reviewLog.bulkPut(backup.reviewLog)
    if (backup.profile) await d.profile.put(backup.profile)
    if (backup.settings) await d.settings.put(backup.settings)
  })
}

/** Alles löschen und von vorn beginnen (nur auf diesem Gerät). */
export async function allesLoeschen(d: LernDB = db) {
  await d.transaction('rw', [d.cards, d.reviewLog, d.profile, d.settings], async () => {
    await Promise.all([d.cards.clear(), d.reviewLog.clear(), d.profile.clear(), d.settings.clear()])
  })
}
