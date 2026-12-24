// ---------- Lerndaten (von scripts/daten-bauen.ts erzeugt, als JSON ausgeliefert) ----------

export type Wortart =
  | 'Nomen' | 'Verb' | 'Adjektiv' | 'Adverb' | 'Pronomen' | 'Präposition'
  | 'Konjunktion' | 'Begleiter' | 'Zahlwort' | 'Interjektion' | 'Ausdruck'

/** Grammatisches Geschlecht; „mf“ = beides möglich (un/une collègue). */
export type Genus = 'm' | 'f' | 'mf'

export interface Word {
  id: string
  rank: number          // Position in der Lernreihenfolge (Reise-Block zuerst, dann nach Häufigkeit)
  lesson: number        // Lektion à 6 Wörter
  thema?: string        // Überschrift der Lektion (nur im Reise-Block)
  reise?: boolean       // gehört zum Reise-Block
  anteil: number        // Anteil an gesprochener Sprache in Prozent (alle Formen zusammen, Film-Untertitel)
  surface: string       // Grundform ohne Artikel
  artikel?: string      // „le“, „la“, „l’“, „les“ (nur Nomen)
  genus?: Genus
  laut?: string         // deutsche Lautschrift; bei l’… mit Artikel. „ʒ“ steht für das weiche sch (siehe lautschrift.ts)
  pos: Wortart
  meaningsDe: string[]
  /** Formen für Karte und Quiz: Adjektiv f/mp/fp, Nomen p (Mehrzahl) */
  formen?: Partial<Record<'f' | 'mp' | 'fp' | 'p', string>>
  sentenceIds: string[]
  emoji?: string
}

export type Role = 'subjekt' | 'objekt' | 'verb' | 'artikel' | 'sonst'

/** Ein Satz, vorab zerlegt. `s` + `n` aneinandergereiht ergeben den Satz. */
export interface Token {
  s: string             // Wort oder Satzzeichen
  n?: string            // Zwischenraum danach
  role?: Role
  target?: boolean      // Zielwort
}

/** Angaben zu einem Artikel im Satz (für die Lücken-Übung). */
export interface ArtikelInfo {
  i: number             // erstes Token der Lücke
  l: number             // Anzahl Tokens (2 bei „de la“, „à l’“)
  g: 'm' | 'f'
  p?: boolean           // Mehrzahl
  nomen: string
  vor: string           // Wort direkt nach dem Artikel (entscheidet über l’, mon amie, cet)
}

export interface Sentence {
  id: string
  wordId: string
  fr: string
  de: string
  laut?: string         // Lautschrift des ganzen Satzes
  grammar: string       // kurze Notiz auf Deutsch ('' = keine)
  tokens: Token[]
  chunks: string[]      // Kacheln für „Sätze bauen“
  artikel?: ArtikelInfo[]
  /** Welche Form des Zielworts im Satz steht: Verben „p3“ (Présent, 4. Person), „inf“, „pp“ …; Adjektive/Nomen „f“, „mp“, „p“ … */
  form?: string
}

/** Zeitformen: p = Présent, i = Imparfait, f = Futur, c = Conditionnel */
export type Tempus = 'p' | 'i' | 'f' | 'c'

export interface Verb {
  id: string            // Word.id
  inf: string
  de: string
  hilfsverb: 'avoir' | 'être'
  partizip: string      // allé (Grundform)
  reflexiv?: boolean    // se lever
  p: string[]           // je, tu, il, nous, vous, ils – ohne Fürwort; '' = gibt es nicht
  i: string[]
  f: string[]
  c: string[]
  imp?: string[]        // tu, nous, vous
  /** Lautschrift der Formen (gleiche Reihenfolge) */
  laut?: Partial<Record<Tempus, string[]>>
}

// ---------- Nutzerdaten (IndexedDB) ----------

/** Welche Übung eine Karte trainiert – jede hat ihren eigenen Wiederholungs-Zustand. */
export type CardKind = 'vokabel' | 'quiz' | 'form'

export interface CardState {
  id: string            // `${kind}:${refId}`
  kind: CardKind
  refId: string         // Word.id bzw. Verbform („p:être:0“)
  due: number           // Zeitstempel (ms)
  stability: number
  difficulty: number
  elapsed_days: number
  scheduled_days: number
  learning_steps: number
  reps: number
  lapses: number
  state: number         // ts-fsrs State
  last_review?: number
  knownSkip?: boolean   // per „Kenn ich schon“ übersprungen
  introducedAt?: number // erste Bewertung (für das Tageslimit neuer Karten)
}

export interface ReviewLogEntry {
  id?: number
  cardId: string
  kind: CardKind
  rating: number        // 1 Nochmal … 4 Einfach
  at: number
  durationMs?: number
}

export interface Profile {
  id: 'me'
  xp: number
  streak: number
  bestStreak: number
  lastActiveDay?: string             // Lerntag YYYY-MM-DD
  achievements: string[]
  unlockedThemes: string[]
  activeDays: Record<string, number> // Lerntag → Anzahl Übungen
  seasonXp?: Record<string, number>  // Reise-Pass: XP je Saison
  gluecksbringerWeg?: number         // verbrauchte Glücksbringer
  lernzeit?: Record<string, number>  // Lerntag → Sekunden aktiv gelernt
}

export interface Settings {
  id: 'me'
  newPerDay: number
  /** Neue Wörter erst, wenn heute keine Wiederholung mehr offen ist (auch keine, die erst in ein paar Minuten kommt) */
  neueNachWiederholungen: boolean
  dailyGoal: number     // Tagesziel in Übungen
  theme: 'hell' | 'dunkel' | 'system'
  lautschrift: boolean
  autoplayAudio: boolean
  volume: number        // 0..1
  muted: boolean
  stimme: string        // voiceURI der französischen Stimme ('' = beste automatisch)
  tempo: number         // Sprechtempo 0.6 … 1.1
  vibration: boolean
  typewriter: boolean   // Bedeutung wird Buchstabe für Buchstabe geschrieben
  vorderseite: 'wort' | 'satz'
  emoji: boolean        // Bild auf Karte und in der Wortliste zeigen
  grosseKnoepfe: boolean // Karteikarte für eine Hand: große Bewerten-Knöpfe unten + Wischen
  accent: string        // Farbthema (muss freigeschaltet sein)
  companion: string     // Begleiter-Tierchen (Belohnungs-ID)
  cardPattern: string   // Kartenmuster ('' = Schulheft)
  soundPack: string     // Klangpaket ('' = Standard)
  title: string         // Titel-ID ('' = keiner)
  edgeEffect: string    // Randeffekt ('' = aus)
  reiseDatum: string    // eigene Reise, YYYY-MM-DD ('' = keine)
  begruesst: boolean    // Startkarte schon benutzt oder weggeklickt
}

export const DEFAULT_SETTINGS: Settings = {
  id: 'me',
  newPerDay: 10,
  neueNachWiederholungen: false,
  dailyGoal: 20,
  theme: 'system',
  lautschrift: true,
  autoplayAudio: true,
  volume: 0.8,
  muted: false,
  stimme: '',
  tempo: 0.9,
  vibration: true,
  typewriter: true,
  vorderseite: 'wort',
  emoji: true,
  grosseKnoepfe: true,
  accent: 'bleu',
  companion: 'tier-minou',
  cardPattern: '',
  soundPack: '',
  title: '',
  edgeEffect: '',
  reiseDatum: '',
  begruesst: false,
}

export const DEFAULT_PROFILE: Profile = {
  id: 'me',
  xp: 0,
  streak: 0,
  bestStreak: 0,
  achievements: [],
  unlockedThemes: ['bleu'],
  activeDays: {},
}
