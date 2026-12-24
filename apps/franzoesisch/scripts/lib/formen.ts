/** Mehrzahl, weibliche Form und l’ nach festen Regeln; Ausnahmen stehen hier oder als Zusatz in der Wortdatei. */

const X_MEHRZAHL = new Set(['bijou', 'caillou', 'chou', 'genou', 'hibou', 'joujou', 'pou'])
const AL_S = new Set(['bal', 'carnaval', 'festival', 'récital', 'régal', 'final', 'banal', 'fatal', 'naval', 'natal'])
const AIL_AUX = new Set(['travail', 'vitrail', 'corail', 'bail', 'émail'])
const EU_S = new Set(['pneu', 'bleu', 'landau'])
const UNREGEL: Record<string, string> = {
  œil: 'yeux', monsieur: 'messieurs', madame: 'mesdames', mademoiselle: 'mesdemoiselles',
  'grand-mère': 'grands-mères', 'grand-père': 'grands-pères', 'petit-déjeuner': 'petits-déjeuners', 'petit-fils': 'petits-fils', 'petite-fille': 'petites-filles',
  'après-midi': 'après-midi', 'chou-fleur': 'choux-fleurs', 'beau-père': 'beaux-pères', 'belle-mère': 'belles-mères',
  tout: 'tous',
}

/** Mehrzahl eines Nomens oder männlichen Adjektivs. Bei Wortgruppen wird das erste Wort gebeugt (pains au chocolat). */
export function mehrzahl(s: string): string {
  if (UNREGEL[s]) return UNREGEL[s]
  const m = /^(\S+)( .+)$/.exec(s)
  if (m) return mehrzahl(m[1]) + m[2]
  if (/[sxz]$/.test(s)) return s
  if (X_MEHRZAHL.has(s)) return s + 'x'
  if (/(eau|au|eu|œu)$/.test(s) && !EU_S.has(s)) return s + 'x'
  if (/al$/.test(s) && !AL_S.has(s)) return s.replace(/al$/, 'aux')
  if (AIL_AUX.has(s)) return s.replace(/ail$/, 'aux')
  return s + 's'
}

/** Nomen mit „hörbarem“ h bzw. ohne Apostroph trotz Vokal: le haricot, le onze, le yaourt. */
const KEIN_APOSTROPH = new Set(['haricot', 'héros', 'hasard', 'hors-d’œuvre', 'hamster', 'hibou', 'homard', 'handicap', 'hall', 'halte', 'hamburger', 'haine',
  'honte', 'hausse', 'hauteur', 'hanche', 'hollande', 'housse', 'huit', 'huitième', 'onze', 'onzième', 'oui', 'yaourt', 'yoga', 'yacht', 'harcèlement', 'haut', 'hurlement',
  'hollandais', 'hollandaise', 'hongrie', 'hongrois', 'hongroise', 'hockey', 'handball', 'hangar', 'harpe', 'hérisson', 'hêtre', 'houx', 'hutte', 'hublot', 'hachis', 'hasch', 'haie',
  'ouistiti', 'un', 'yen', 'hi-fi', 'hip-hop', 'hot-dog'])

/** Beginnt das Wort so, dass le/la/de/je … zu l’/d’/j’ werden? */
export function mitApostroph(wort: string) {
  const w = wort.toLowerCase()
  if (KEIN_APOSTROPH.has(w.replace(/'/g, '’')) || KEIN_APOSTROPH.has(w.replace(/s$/, ''))) return false
  if (/^haut/.test(w)) return false
  return /^[aeiouyhàâäéèêëîïôöûùüœæ]/.test(w) && !/^(y[aeo]|w)/.test(w)
}

const BESONDERE_VOR_VOKAL: Record<string, string> = { beau: 'bel', nouveau: 'nouvel', vieux: 'vieil', fou: 'fol', mou: 'mol' }
export const vorVokal = (adj: string) => BESONDERE_VOR_VOKAL[adj]
