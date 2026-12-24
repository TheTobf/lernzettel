/**
 * Auswahl der französischen Gerätestimme. Handys bringen je nach Hersteller sehr verschiedene Stimmen mit –
 * hier wird die beste vorhandene herausgesucht und, wenn keine da ist, erklärt, wie man sie lädt.
 */
export type StimmeKurz = Pick<SpeechSynthesisVoice, 'name' | 'lang' | 'localService' | 'voiceURI'>

const sprache = (v: StimmeKurz) => v.lang.toLowerCase().replace('_', '-')
export const istFranzoesisch = (v: StimmeKurz) => sprache(v).startsWith('fr')

/** Apples Spaß- und Roboterstimmen: verständlich, aber kein gutes Vorbild für die Aussprache. */
const ROBOTER = /\b(eddy|flo|grandma|grandpa|oma|opa|reed|rocko|sandy|shelley|jacques|mamie|papy)\b/i

export function punkte(v: StimmeKurz) {
  let p = 0
  const l = sprache(v)
  if (l === 'fr-fr' || l === 'fr') p += 100
  else if (l === 'fr-be' || l === 'fr-ch') p += 60
  else p += 40 // Kanada klingt deutlich anders
  const n = v.name
  if (/premium/i.test(n)) p += 35
  if (/enhanced|erweitert|améliorée|amélioré/i.test(n)) p += 28
  if (/natural|neural|online/i.test(n)) p += 30
  if (/google/i.test(n)) p += 18
  if (/\b(audrey|aurélie|aurelie|marie|thomas|denise|henri|vivienne|remy|siri)\b/i.test(n)) p += 8
  if (/compact/i.test(v.voiceURI)) p -= 6
  if (ROBOTER.test(n) || /eloquence/i.test(v.voiceURI)) p -= 70
  if (v.localService) p += 5 // geht auch ohne Netz
  return p
}

/** Französische Stimmen, die beste zuerst. */
export const franzoesische = <T extends StimmeKurz>(alle: readonly T[]) =>
  alle.filter(istFranzoesisch).sort((a, b) => punkte(b) - punkte(a) || a.name.localeCompare(b.name))

/** Gewählte Stimme oder die beste vorhandene. */
export const waehleStimme = <T extends StimmeKurz>(alle: readonly T[], wunsch = ''): T | undefined =>
  alle.find((v) => v.voiceURI === wunsch && istFranzoesisch(v)) ?? franzoesische(alle)[0]

const LAND: Record<string, string> = { 'fr-ca': 'Kanada', 'fr-be': 'Belgien', 'fr-ch': 'Schweiz', 'fr-lu': 'Luxemburg' }

/** Lesbarer Name für die Auswahl in den Einstellungen. */
export function stimmeName(v: StimmeKurz) {
  const roh = v.name.replace(/^(Microsoft|com\.apple\.\S+)\s*/i, '').replace(/\s*-\s*French.*$/i, '').replace(/\s*\((French|Französisch)[^)]*\)/i, '').trim()
  const name = !roh || /^(french|français|französisch|fr[-_]fr)/i.test(roh) ? 'Französisch' : roh.replace(/Google français/i, 'Google Französisch')
  const zusatz = [LAND[sprache(v)], v.localService ? '' : 'braucht Internet'].filter(Boolean).join(', ')
  return zusatz ? `${name} (${zusatz})` : name
}

export type Plattform = 'iphone' | 'android' | 'windows' | 'mac' | 'andere'
export function plattform(ua = typeof navigator === 'undefined' ? '' : navigator.userAgent, beruehrung = typeof navigator === 'undefined' ? 0 : navigator.maxTouchPoints): Plattform {
  if (/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && beruehrung > 1)) return 'iphone'
  if (/android/i.test(ua)) return 'android'
  if (/windows/i.test(ua)) return 'windows'
  if (/macintosh|mac os/i.test(ua)) return 'mac'
  return 'andere'
}

/** Schritt-für-Schritt-Hilfe, wenn die französische Stimme fehlt oder schlecht klingt. */
export const STIMMEN_HILFE: Record<Plattform, { titel: string; schritte: string[]; tipp: string }> = {
  iphone: {
    titel: 'iPhone und iPad',
    schritte: [
      'Einstellungen öffnen → Bedienungshilfen → Gesprochene Inhalte (heißt auf neueren Geräten „Lesen & Sprechen“) → Stimmen.',
      'Französisch wählen, dann „Audrey“ oder „Thomas“ antippen und die Fassung „Erweitert“ oder „Premium“ laden.',
      'Zurück zur App und sie einmal ganz schließen und neu öffnen.',
    ],
    tipp: 'Hörst du gar nichts? Schau nach, ob der Stummschalter an der Seite aus ist und die Lautstärke hoch genug steht.',
  },
  android: {
    titel: 'Android (Samsung, Pixel und andere)',
    schritte: [
      'Im Play Store „Sprachdienste von Google“ installieren oder aktualisieren.',
      'Einstellungen öffnen und nach „Text-in-Sprache“ suchen. Als bevorzugte Engine „Sprachdienste von Google“ wählen.',
      'Auf das Zahnrad daneben tippen → „Sprachdaten installieren“ → Französisch (Frankreich) laden.',
      'Zurück zur App und sie einmal ganz schließen und neu öffnen.',
    ],
    tipp: 'Am besten in Chrome öffnen. Hörst du nichts, prüfe die Medien-Lautstärke (nicht die Klingel-Lautstärke).',
  },
  windows: {
    titel: 'Windows',
    schritte: [
      'Am einfachsten: die App in Microsoft Edge oder Chrome öffnen – beide bringen eine französische Stimme mit (braucht Internet).',
      'Ohne Internet: Einstellungen → Zeit und Sprache → Sprachausgabe → Stimmen hinzufügen → Französisch (Frankreich).',
    ],
    tipp: 'Danach den Browser einmal schließen und neu öffnen.',
  },
  mac: {
    titel: 'Mac',
    schritte: [
      'Systemeinstellungen → Bedienungshilfen → Gesprochene Inhalte → Systemstimme → Stimmen verwalten.',
      'Bei Französisch (Frankreich) „Audrey“ oder „Thomas“ in der Fassung „Erweitert“ oder „Premium“ laden.',
    ],
    tipp: 'Danach den Browser einmal schließen und neu öffnen.',
  },
  andere: {
    titel: 'Dein Gerät',
    schritte: ['Öffne die App in Chrome, Edge oder Safari – diese Browser bringen meist eine französische Stimme mit.'],
    tipp: 'In den Systemeinstellungen heißt der Punkt meist „Sprachausgabe“ oder „Text-in-Sprache“.',
  },
}
