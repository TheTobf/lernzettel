/** Inhalte des Konjugations-Trainers: sieben Stufen, ihre Verben, Regeln und die deutschen Formen. */

export type VerbStufe = 'grund' | 'er' | 'weitere' | 'passe' | 'imparfait' | 'futur' | 'conditionnel'
export type Zeit = 'p' | 'pc' | 'i' | 'f' | 'c'

export interface Stufe {
  id: VerbStufe
  label: string
  kurz: string
  zeit: Zeit
  needs?: VerbStufe
  verben: string[]
  regel: string[]
  /** Endungen zum Merken (je, tu, il, nous, vous, ils) */
  endungen?: string[]
  beispiel: { fr: string; de: string }
}

export const STUFEN: Stufe[] = [
  {
    id: 'grund', label: 'Grundverben', kurz: 'être, avoir, aller', zeit: 'p',
    verben: ['être', 'avoir', 'aller', 'faire', 'vouloir', 'pouvoir', 'devoir', 'venir'],
    regel: [
      'Diese acht Verben brauchst du in fast jedem Gespräch. Sie sind unregelmäßig – am besten als ganze Paare merken: je suis, tu es, il est.',
      'Das s, t und ent am Ende hörst du nicht: tu fais und il fait klingen gleich.',
    ],
    beispiel: { fr: 'Je suis à l’hôtel.', de: 'Ich bin im Hotel.' },
  },
  {
    id: 'er', label: 'Verben auf -er', kurz: 'parler, aimer', zeit: 'p', needs: 'grund',
    verben: ['parler', 'aimer', 'habiter', 'chercher', 'manger', 'commencer', 'acheter', 'appeler'],
    endungen: ['e', 'es', 'e', 'ons', 'ez', 'ent'],
    regel: [
      'Die meisten Verben enden auf -er und gehen alle gleich: -er weg, Endung dran.',
      'Vier der sechs Formen klingen gleich: parle, parles, parle, parlent – die Endung bleibt stumm.',
      'Kleine Besonderheiten: nous mangeons (mit e), nous commençons (mit ç), j’achète (mit è), j’appelle (mit ll).',
    ],
    beispiel: { fr: 'Vous parlez français ?', de: 'Sprechen Sie Französisch?' },
  },
  {
    id: 'weitere', label: 'Weitere Verben', kurz: 'prendre, finir', zeit: 'p', needs: 'er',
    verben: ['prendre', 'savoir', 'voir', 'dire', 'finir', 'attendre', 'partir', 'boire', 'comprendre'],
    endungen: ['s', 's', 't / –', 'ons', 'ez', 'ent'],
    regel: [
      'Verben auf -re, -ir und -oir enden oft auf -s, -s, -t. Die Endungen nous -ons, vous -ez und ils -ent bleiben wie gewohnt.',
      'Achte auf den Stamm: je prends, aber nous prenons, ils prennent. Eine Ausnahme bei vous: vous dites.',
    ],
    beispiel: { fr: 'Je prends le menu.', de: 'Ich nehme das Menü.' },
  },
  {
    id: 'passe', label: 'Passé composé', kurz: 'j’ai fait', zeit: 'pc', needs: 'weitere',
    verben: ['faire', 'manger', 'prendre', 'voir', 'avoir', 'être', 'aller', 'arriver'],
    regel: [
      'So erzählst du, was passiert ist – wie im Deutschen: haben oder sein + Partizip. J’ai mangé = ich habe gegessen.',
      'Die meisten Verben nehmen avoir. Bewegungen wie aller, venir, arriver, partir nehmen être: je suis allé.',
      'Mit être richtet sich das Partizip nach der Person: il est allé, elle est allée, ils sont allés.',
      'Aufgepasst: être selbst nimmt avoir – j’ai été.',
    ],
    beispiel: { fr: 'Hier, j’ai vu la tour Eiffel.', de: 'Gestern habe ich den Eiffelturm gesehen.' },
  },
  {
    id: 'imparfait', label: 'Imparfait', kurz: 'j’étais', zeit: 'i', needs: 'passe',
    verben: ['être', 'avoir', 'faire', 'aller', 'vouloir', 'parler', 'prendre', 'habiter'],
    endungen: ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'],
    regel: [
      'So beschreibst du, wie etwas früher war: Quand j’étais petit … = Als ich klein war …',
      'Stamm der nous-Form nehmen, Endung dran: nous faisons → je faisais. Nur être macht es anders: j’étais.',
      'ais, ait und aient klingen alle gleich.',
    ],
    beispiel: { fr: 'Il faisait beau.', de: 'Das Wetter war schön.' },
  },
  {
    id: 'futur', label: 'Futur', kurz: 'je serai', zeit: 'f', needs: 'imparfait',
    verben: ['être', 'avoir', 'aller', 'faire', 'venir', 'voir', 'pouvoir', 'parler'],
    endungen: ['ai', 'as', 'a', 'ons', 'ez', 'ont'],
    regel: [
      'Grundform + Endung: parler → je parlerai. Die Endungen sind fast die Formen von avoir.',
      'Unregelmäßig ist nur der Stamm: être → ser-, avoir → aur-, aller → ir-, faire → fer-, venir → viendr-, voir → verr-, pouvoir → pourr-.',
      'Im Alltag sagt man für Geplantes oft auch einfach aller + Grundform: je vais parler.',
    ],
    beispiel: { fr: 'On sera là à huit heures.', de: 'Wir werden um acht Uhr da sein.' },
  },
  {
    id: 'conditionnel', label: 'Conditionnel', kurz: 'je voudrais', zeit: 'c', needs: 'futur',
    verben: ['vouloir', 'pouvoir', 'aimer', 'avoir', 'être', 'devoir', 'aller', 'faire'],
    endungen: ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'],
    regel: [
      'So bittest du höflich und sagst, was wäre: je voudrais = ich möchte, vous pourriez … ? = könnten Sie … ?',
      'Stamm vom Futur + Endung vom Imparfait: je pourr-ai → je pourr-ais.',
    ],
    beispiel: { fr: 'Je voudrais un café, s’il vous plaît.', de: 'Ich möchte einen Kaffee, bitte.' },
  },
]

/** Deutsche Formen der Übungsverben: Gegenwart und Vergangenheit für ich, du, er, wir, ihr; Partizip mit haben/sein. */
export interface DeutscheFormen { inf: string; p: string[]; i?: string[]; pp?: string; mitSein?: boolean; c?: string[] }

export const DEUTSCH: Record<string, DeutscheFormen> = {
  être: { inf: 'sein', p: ['bin', 'bist', 'ist', 'sind', 'seid'], i: ['war', 'warst', 'war', 'waren', 'wart'], pp: 'gewesen', mitSein: true, c: ['wäre', 'wärst', 'wäre', 'wären', 'wärt'] },
  avoir: { inf: 'haben', p: ['habe', 'hast', 'hat', 'haben', 'habt'], i: ['hatte', 'hattest', 'hatte', 'hatten', 'hattet'], pp: 'gehabt', c: ['hätte', 'hättest', 'hätte', 'hätten', 'hättet'] },
  aller: { inf: 'gehen', p: ['gehe', 'gehst', 'geht', 'gehen', 'geht'], i: ['ging', 'gingst', 'ging', 'gingen', 'gingt'], pp: 'gegangen', mitSein: true },
  faire: { inf: 'machen', p: ['mache', 'machst', 'macht', 'machen', 'macht'], i: ['machte', 'machtest', 'machte', 'machten', 'machtet'], pp: 'gemacht' },
  vouloir: { inf: 'wollen', p: ['will', 'willst', 'will', 'wollen', 'wollt'], i: ['wollte', 'wolltest', 'wollte', 'wollten', 'wolltet'], c: ['möchte', 'möchtest', 'möchte', 'möchten', 'möchtet'] },
  pouvoir: { inf: 'können', p: ['kann', 'kannst', 'kann', 'können', 'könnt'], c: ['könnte', 'könntest', 'könnte', 'könnten', 'könntet'] },
  devoir: { inf: 'müssen', p: ['muss', 'musst', 'muss', 'müssen', 'müsst'], c: ['sollte', 'solltest', 'sollte', 'sollten', 'solltet'] },
  venir: { inf: 'kommen', p: ['komme', 'kommst', 'kommt', 'kommen', 'kommt'] },
  parler: { inf: 'sprechen', p: ['spreche', 'sprichst', 'spricht', 'sprechen', 'sprecht'], i: ['sprach', 'sprachst', 'sprach', 'sprachen', 'spracht'] },
  aimer: { inf: 'mögen', p: ['mag', 'magst', 'mag', 'mögen', 'mögt'], c: ['würde gern', 'würdest gern', 'würde gern', 'würden gern', 'würdet gern'] },
  habiter: { inf: 'wohnen', p: ['wohne', 'wohnst', 'wohnt', 'wohnen', 'wohnt'], i: ['wohnte', 'wohntest', 'wohnte', 'wohnten', 'wohntet'] },
  chercher: { inf: 'suchen', p: ['suche', 'suchst', 'sucht', 'suchen', 'sucht'] },
  manger: { inf: 'essen', p: ['esse', 'isst', 'isst', 'essen', 'esst'], pp: 'gegessen' },
  commencer: { inf: 'anfangen', p: ['fange an', 'fängst an', 'fängt an', 'fangen an', 'fangt an'] },
  acheter: { inf: 'kaufen', p: ['kaufe', 'kaufst', 'kauft', 'kaufen', 'kauft'] },
  appeler: { inf: 'anrufen', p: ['rufe an', 'rufst an', 'ruft an', 'rufen an', 'ruft an'] },
  prendre: { inf: 'nehmen', p: ['nehme', 'nimmst', 'nimmt', 'nehmen', 'nehmt'], i: ['nahm', 'nahmst', 'nahm', 'nahmen', 'nahmt'], pp: 'genommen' },
  savoir: { inf: 'wissen', p: ['weiß', 'weißt', 'weiß', 'wissen', 'wisst'] },
  voir: { inf: 'sehen', p: ['sehe', 'siehst', 'sieht', 'sehen', 'seht'], pp: 'gesehen' },
  dire: { inf: 'sagen', p: ['sage', 'sagst', 'sagt', 'sagen', 'sagt'] },
  finir: { inf: 'beenden', p: ['beende', 'beendest', 'beendet', 'beenden', 'beendet'] },
  attendre: { inf: 'warten', p: ['warte', 'wartest', 'wartet', 'warten', 'wartet'] },
  partir: { inf: 'losfahren', p: ['fahre los', 'fährst los', 'fährt los', 'fahren los', 'fahrt los'] },
  boire: { inf: 'trinken', p: ['trinke', 'trinkst', 'trinkt', 'trinken', 'trinkt'] },
  comprendre: { inf: 'verstehen', p: ['verstehe', 'verstehst', 'versteht', 'verstehen', 'versteht'] },
  arriver: { inf: 'ankommen', p: ['komme an', 'kommst an', 'kommt an', 'kommen an', 'kommt an'], pp: 'angekommen', mitSein: true },
}
