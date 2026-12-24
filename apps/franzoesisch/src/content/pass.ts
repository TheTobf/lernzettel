/**
 * Reise-Pass: vier Saisons nach Kalendermonaten, eine Reise durch Frankreich. Jede Saison hat 25 Stufen;
 * die letzte schaltet einen Effekt am Bildschirmrand frei. Die Saisons kommen jedes Jahr wieder,
 * der Stand jeder Saison und alles Freigeschaltete bleiben erhalten.
 */

export const XP_PRO_STUFE = 400
export const STUFEN_PRO_SAISON = 25

export type BelohnungsArt = 'tier' | 'farbe' | 'muster' | 'klang' | 'titel' | 'effekt' | 'stempel' | 'gluecksbringer'

export interface Belohnung {
  id: string
  art: BelohnungsArt
  name: string         // Anzeigename (meist Französisch)
  icon: string
  text?: string        // deutsche Erklärung bzw. Ort des Stempels
  wert?: string        // Muster-/Klang-/Effekt-ID
  hell?: string        // Farbe im hellen Design
  dunkel?: string      // Farbe im dunklen Design
}

export interface Saison {
  id: string
  name: string
  fr: string
  region: string
  icon: string
  monate: [number, number, number]
  stufen: Belohnung[]  // Index 0 = Stufe 1
}

// ---------- Belohnungen ----------

const tier = (id: string, icon: string, name: string, text: string): Belohnung => ({ id: `tier-${id}`, art: 'tier', icon, name, text })
const farbe = (id: string, name: string, text: string, hell: string, dunkel: string): Belohnung => ({ id: `farbe-${id}`, art: 'farbe', icon: '🎨', name, text, hell, dunkel })
const muster = (id: string, name: string, text: string): Belohnung => ({ id: `muster-${id}`, art: 'muster', icon: '🧵', name, text, wert: id })
const klang = (id: string, name: string, text: string): Belohnung => ({ id: `klang-${id}`, art: 'klang', icon: '🎵', name, text, wert: id })
const titel = (id: string, name: string): Belohnung => ({ id: `titel-${id}`, art: 'titel', icon: '🏷️', name })
const effekt = (id: string, icon: string, name: string, text: string): Belohnung => ({ id: `effekt-${id}`, art: 'effekt', icon, name, text, wert: id })
const stempel = (id: string, name: string, ort: string): Belohnung => ({ id: `stempel-${id}`, art: 'stempel', icon: '📮', name, text: ort })
const gluecksbringer = (saison: string, n: number): Belohnung => ({
  id: `gluecksbringer-${saison}-${n}`, art: 'gluecksbringer', icon: '🍀', name: 'Porte-bonheur',
  text: 'Glücksbringer: rettet deine Tage in Folge, wenn du einen Tag verpasst',
})

/** Begleiter der ersten Stunde, immer verfügbar. */
export const MINOU: Belohnung = tier('minou', '🐈', 'Minou', 'Die Café-Katze begleitet dich von Anfang an.')

/** Reihenfolge der Belohnungsarten je Saison (25 Stufen). */
const PLAN: BelohnungsArt[] = [
  'stempel', 'tier', 'titel', 'stempel', 'gluecksbringer', 'farbe', 'stempel', 'muster', 'titel', 'tier',
  'stempel', 'klang', 'gluecksbringer', 'stempel', 'farbe', 'titel', 'stempel', 'muster', 'gluecksbringer', 'tier',
  'stempel', 'titel', 'stempel', 'gluecksbringer', 'effekt',
]

function saison(id: string, name: string, fr: string, region: string, icon: string, monate: [number, number, number], inhalt: Partial<Record<BelohnungsArt, Belohnung[]>>): Saison {
  const zaehler: Partial<Record<BelohnungsArt, number>> = {}
  let g = 0
  const stufen = PLAN.map((art) => {
    if (art === 'gluecksbringer') return gluecksbringer(id, ++g)
    const i = zaehler[art] ?? 0
    zaehler[art] = i + 1
    const b = inhalt[art]?.[i]
    if (!b) throw new Error(`Saison ${id}: zu wenige ${art}`)
    return b
  })
  return { id, name, fr, region, icon, monate, stufen }
}

export const SAISONS: Saison[] = [
  saison('winter', 'Winter', 'l’hiver', 'Paris und die Alpen', '❄️', [12, 1, 2], {
    tier: [
      tier('caniche', '🐩', 'Caniche', 'Der Pudel vom Boulevard – immer frisch frisiert.'),
      tier('ecureuil', '🐿️', 'Écureuil', 'Das Eichhörnchen aus dem Jardin du Luxembourg.'),
      tier('ours', '🐻', 'Ours', 'Ein Bär aus den Bergen, der gern lange schläft.'),
    ],
    farbe: [farbe('nuit', 'Nuit', 'Nachtblau', '#2b4a8f', '#9db9f5'), farbe('glacier', 'Glacier', 'Gletscherblau', '#0b6a86', '#7ed3ec')],
    muster: [muster('chevron', 'Point de Hongrie', 'Fischgrät-Parkett aus Pariser Altbauten'), muster('ardoise', 'Ardoises', 'Schieferdächer')],
    klang: [klang('boite', 'Boîte à musique', 'Spieluhr')],
    titel: [titel('chocolat', 'Chocolat-chaud-Fan'), titel('metro', 'Métro-Navi'), titel('galette', 'Krone in der Galette'), titel('raclette', 'Raclette-Team')],
    effekt: [effekt('neige', '❄️', 'Neige', 'Leise Schneeflocken am Bildschirmrand')],
    stempel: [
      stempel('eiffel', 'Tour Eiffel', 'Paris'), stempel('louvre', 'Louvre', 'Paris'), stempel('montmartre', 'Montmartre', 'Paris'),
      stempel('notredame', 'Notre-Dame', 'Paris'), stempel('versailles', 'Versailles', 'Île-de-France'), stempel('annecy', 'Annecy', 'Haute-Savoie'),
      stempel('montblanc', 'Mont Blanc', 'Chamonix'), stempel('lyon', 'Vieux Lyon', 'Lyon'),
    ],
  }),
  saison('fruehling', 'Frühling', 'le printemps', 'Loire und Elsass', '🌷', [3, 4, 5], {
    tier: [
      tier('cygne', '🦢', 'Cygne', 'Ein Schwan vom Schlossgraben an der Loire.'),
      tier('lapin', '🐇', 'Lapin', 'Bringt die Schokoladeneier – zusammen mit den Glocken.'),
      tier('papillon', '🦋', 'Papillon', 'Ein Schmetterling aus Monets Garten.'),
    ],
    farbe: [farbe('muguet', 'Muguet', 'Maiglöckchen-Grün', '#2f6d2b', '#9ad98f'), farbe('glycine', 'Glycine', 'Blauregen', '#5b49b3', '#b9adff')],
    muster: [muster('vichy', 'Vichy', 'Karierter Stoff'), muster('fleurs', 'Petites fleurs', 'Kleine Blumen')],
    klang: [klang('oiseau', 'Oiseaux', 'Vogelgezwitscher')],
    titel: [titel('macaron', 'Macaron-Fan'), titel('pique', 'Picknick-Profi'), titel('jardin', 'Stammplatz im Park'), titel('tarte', 'Tarte-Talent')],
    effekt: [effekt('petales', '🌸', 'Pétales', 'Blütenblätter schweben am Bildschirmrand herab')],
    stempel: [
      stempel('chambord', 'Chambord', 'Loire'), stempel('chenonceau', 'Chenonceau', 'Loire'), stempel('strasbourg', 'Strasbourg', 'Alsace'),
      stempel('colmar', 'Colmar', 'Alsace'), stempel('giverny', 'Giverny', 'Normandie'), stempel('reims', 'Reims', 'Champagne'),
      stempel('dijon', 'Dijon', 'Bourgogne'), stempel('fontainebleau', 'Fontainebleau', 'Île-de-France'),
    ],
  }),
  saison('sommer', 'Sommer', 'l’été', 'Provence und Mittelmeer', '☀️', [6, 7, 8], {
    tier: [
      tier('flamant', '🦩', 'Flamant rose', 'Ein Flamingo aus der Camargue.'),
      tier('dauphin', '🐬', 'Dauphin', 'Springt vor der Küste bei Nizza.'),
      tier('cigale', '🦗', 'Cigale', 'Die Zikade singt den ganzen Nachmittag.'),
    ],
    farbe: [farbe('mer', 'Méditerranée', 'Mittelmeerblau', '#00658f', '#74cdf2'), farbe('tournesol', 'Tournesol', 'Sonnenblume', '#7a5700', '#ffcf5c')],
    muster: [muster('mariniere', 'Marinière', 'Streifenshirt'), muster('vagues', 'Vagues', 'Wellen')],
    klang: [klang('cigales', 'Cigales', 'Hohe, sirrende Töne wie im Pinienwald')],
    titel: [titel('plage', 'Sand im Buch'), titel('glace', 'Zwei Kugeln, bitte'), titel('petanque', 'Pétanque-Runde'), titel('terrasse', 'Tisch auf der Terrasse')],
    effekt: [effekt('feux', '🎆', 'Feux d’artifice', 'Feuerwerk wie am 14. Juli am Bildschirmrand')],
    stempel: [
      stempel('nice', 'Nice', 'Côte d’Azur'), stempel('marseille', 'Marseille', 'Provence'), stempel('avignon', 'Avignon', 'Provence'),
      stempel('arles', 'Arles', 'Provence'), stempel('gordes', 'Gordes', 'Luberon'), stempel('calanques', 'Calanques', 'Cassis'),
      stempel('pontdugard', 'Pont du Gard', 'Occitanie'), stempel('carcassonne', 'Carcassonne', 'Occitanie'),
    ],
  }),
  saison('herbst', 'Herbst', 'l’automne', 'Bretagne, Normandie und Südwesten', '🍂', [9, 10, 11], {
    tier: [
      tier('renard', '🦊', 'Renard', 'Der Fuchs, den der kleine Prinz gezähmt hat.'),
      tier('escargot', '🐌', 'Escargot', 'Langsam, aber jeden Tag ein Stück.'),
      tier('coq', '🐓', 'Coq', 'Der gallische Hahn weckt dich zum Lernen.'),
    ],
    farbe: [farbe('chataigne', 'Châtaigne', 'Kastanie', '#8a4513', '#e8a876'), farbe('raisin', 'Raisin', 'Traube', '#77246d', '#e6a0dd')],
    muster: [muster('damier', 'Damier', 'Schachbrett-Boden im Café'), muster('losanges', 'Losanges', 'Rauten')],
    klang: [klang('cloche', 'Cloches', 'Tiefe, lang nachklingende Glocken')],
    titel: [titel('crepe', 'Crêpe-Wender'), titel('rentree', 'Neue Hefte gekauft'), titel('vendange', 'Weinlese-Hilfe'), titel('pluie', 'Regenfest')],
    effekt: [effekt('feuilles', '🍂', 'Feuilles mortes', 'Herbstlaub treibt am Bildschirmrand herab')],
    stempel: [
      stempel('msm', 'Mont-Saint-Michel', 'Normandie'), stempel('etretat', 'Étretat', 'Normandie'), stempel('honfleur', 'Honfleur', 'Normandie'),
      stempel('saintmalo', 'Saint-Malo', 'Bretagne'), stempel('quimper', 'Quimper', 'Bretagne'), stempel('bordeaux', 'Bordeaux', 'Gironde'),
      stempel('pilat', 'Dune du Pilat', 'Arcachon'), stempel('biarritz', 'Biarritz', 'Pays basque'),
    ],
  }),
]

export const ALLE_BELOHNUNGEN = [MINOU, ...SAISONS.flatMap((s) => s.stufen)]

/** Muster als CSS-Hintergrund (auf der Kartenvorderseite statt der Heft-Lineatur). `c` = Farbe als CSS-Wert mit Deckkraft. */
export const MUSTER_CSS: Record<string, (c: string) => string> = {
  chevron: (c) => `repeating-linear-gradient(45deg, ${c} 0 2px, transparent 2px 14px) 0 0 / 40px 40px, repeating-linear-gradient(-45deg, ${c} 0 2px, transparent 2px 14px) 20px 0 / 40px 40px`,
  ardoise: (c) => `radial-gradient(circle at 50% 0, transparent 19px, ${c} 20px, transparent 21px) 0 0 / 40px 24px, radial-gradient(circle at 50% 0, transparent 19px, ${c} 20px, transparent 21px) 20px 12px / 40px 24px`,
  vichy: (c) => `repeating-linear-gradient(90deg, ${c} 0 16px, transparent 16px 32px), repeating-linear-gradient(0deg, ${c} 0 16px, transparent 16px 32px)`,
  fleurs: (c) => `radial-gradient(circle, ${c} 3px, transparent 4px) 0 0 / 28px 28px, radial-gradient(circle, ${c} 2px, transparent 3px) 14px 14px / 28px 28px`,
  mariniere: (c) => `repeating-linear-gradient(0deg, ${c} 0 7px, transparent 7px 24px)`,
  vagues: (c) => `radial-gradient(circle at 50% 100%, transparent 30%, ${c} 31% 36%, transparent 37% 52%, ${c} 53% 58%, transparent 59%) 0 0 / 40px 20px`,
  damier: (c) => `repeating-conic-gradient(${c} 0 25%, transparent 0 50%) 0 0 / 36px 36px`,
  losanges: (c) => `linear-gradient(45deg, ${c} 25%, transparent 25% 75%, ${c} 75%) 0 0 / 30px 30px, linear-gradient(-45deg, ${c} 25%, transparent 25% 75%, ${c} 75%) 0 0 / 30px 30px`,
}
