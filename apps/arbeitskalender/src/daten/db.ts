// IndexedDB über Dexie. Eigener Datenbankname – auf derselben Adresse liegen noch andere Apps.
import Dexie, { type Table } from 'dexie'
import type { FremderPlan, Job, Muster, Tag, Vorlage } from '../kern/modell.ts'

class Datenbank extends Dexie {
  jobs!: Table<Job, string>
  vorlagen!: Table<Vorlage, string>
  tage!: Table<Tag, string>
  plaene!: Table<FremderPlan, string>
  muster!: Table<Muster, string>
  werte!: Table<{ name: string; wert: unknown }, string>

  constructor() {
    super('arbeitskalender')
    this.version(1).stores({ jobs: 'id', vorlagen: 'id', tage: 'datum', plaene: 'id', muster: 'id', werte: 'name' })
  }
}

export const db = new Datenbank()
