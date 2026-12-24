/**
 * Ziele: Was kann ich in Frankreich schon? Und welche Medien sind in Reichweite?
 * `words` sind Kennungen aus dem Kurs (Word.id ohne „w-“) – ein Test prüft, dass es sie gibt.
 * Die Wortschwellen bei Medien sind grobe Schätzungen, keine Messung.
 */
export type SituationsBild = 'hand' | 'person' | 'baecker' | 'geld' | 'cafe' | 'restaurant' | 'uhr' | 'weg' | 'metro' | 'zug' | 'hotel' | 'einkauf' | 'notfall' | 'sehen' | 'wetter' | 'reden'

export interface Situation {
  id: string
  bild: SituationsBild
  title: string
  canDo: string        // Was du dann kannst
  phrase: { fr: string; de: string }
  words: string[]
  minWords?: number    // zusätzlich nötiger Gesamtwortschatz (für freiere Gespräche)
}

export const SITUATIONEN: Situation[] = [
  { id: 'gruessen', bild: 'hand', title: 'Grüßen und danken', canDo: 'Höflich grüßen, dich bedanken und entschuldigen.',
    phrase: { fr: 'Bonjour, madame. Merci beaucoup !', de: 'Guten Tag. Vielen Dank!' },
    words: ['bonjour', 'merci', 'oui', 'non', 'sil-vous-plaît', 'au-revoir', 'pardon', 'bonsoir', 'salut'] },
  { id: 'vorstellen', bild: 'person', title: 'Dich vorstellen', canDo: 'Sagen, wie du heißt, woher du kommst und was du verstehst.',
    phrase: { fr: 'Je m’appelle Léa, je viens d’Allemagne.', de: 'Ich heiße Léa, ich komme aus Deutschland.' },
    words: ['je', 'être', 'sappeler', 'venir', 'allemagne', 'parler', 'comprendre', 'français', 'un-peu', 'répéter'] },
  { id: 'baeckerei', bild: 'baecker', title: 'In der Bäckerei', canDo: 'Brot, Croissants und Kuchen kaufen.',
    phrase: { fr: 'Une baguette et deux croissants, s’il vous plaît.', de: 'Ein Baguette und zwei Croissants, bitte.' },
    words: ['boulangerie', 'pain', 'baguette', 'croissant', 'pain-au-chocolat', 'gâteau', 'vouloir', 'un', 'ça'] },
  { id: 'bezahlen', bild: 'geld', title: 'Preise und Bezahlen', canDo: 'Nach dem Preis fragen, Zahlen verstehen, bar oder mit Karte zahlen.',
    phrase: { fr: 'C’est combien ? Je peux payer par carte ?', de: 'Wie viel kostet das? Kann ich mit Karte bezahlen?' },
    words: ['combien', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'vingt', 'cent', 'euro', 'payer', 'carte', 'espèces', 'monnaie', 'cher'] },
  { id: 'cafe', bild: 'cafe', title: 'Im Café', canDo: 'Etwas zu trinken bestellen und draußen sitzen.',
    phrase: { fr: 'Un café et un verre d’eau, s’il vous plaît.', de: 'Einen Kaffee und ein Glas Wasser, bitte.' },
    words: ['café', 'thé', 'eau', 'jus', 'sucre', 'lait', 'boire', 'bière', 'vin', 'verre', 'terrasse', 'addition'] },
  { id: 'restaurant', bild: 'restaurant', title: 'Im Restaurant', canDo: 'Einen Tisch bekommen, bestellen und sagen, was du nicht isst.',
    phrase: { fr: 'Une table pour deux, s’il vous plaît. Je ne mange pas de viande.', de: 'Einen Tisch für zwei, bitte. Ich esse kein Fleisch.' },
    words: ['restaurant', 'table', 'réserver', 'menu', 'commander', 'manger', 'plat', 'dessert', 'poulet', 'poisson', 'viande', 'légume', 'fromage', 'sans', 'végétarien', 'allergique', 'délicieux'] },
  { id: 'zeit', bild: 'uhr', title: 'Uhrzeit und Tage', canDo: 'Dich verabreden: Uhrzeit, Wochentag, heute oder morgen.',
    phrase: { fr: 'On se retrouve demain à midi ?', de: 'Treffen wir uns morgen um zwölf?' },
    words: ['quand', 'heure', 'aujourdhui', 'demain', 'hier', 'matin', 'soir', 'midi', 'maintenant', 'tôt', 'tard', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche', 'semaine'] },
  { id: 'weg', bild: 'weg', title: 'Nach dem Weg fragen', canDo: 'Fragen, wo etwas ist, und einfache Antworten verstehen.',
    phrase: { fr: 'Excusez-moi, où est la gare ?', de: 'Entschuldigen Sie, wo ist der Bahnhof?' },
    words: ['excusez-moi', 'où', 'rue', 'gauche', 'droite', 'tout-droit', 'près', 'loin', 'ville', 'centre', 'place', 'pont', 'plan', 'ici', 'toilettes'] },
  { id: 'metro', bild: 'metro', title: 'Métro, Bus und Taxi', canDo: 'In der Stadt fahren, umsteigen und richtig aussteigen.',
    phrase: { fr: 'C’est la bonne direction ?', de: 'Ist das die richtige Richtung?' },
    words: ['métro', 'station', 'ligne', 'direction', 'descendre', 'changer', 'bus', 'arrêt', 'taxi', 'ticket'] },
  { id: 'zug', bild: 'zug', title: 'Bahnhof und Flughafen', canDo: 'Fahrkarten kaufen, den richtigen Bahnsteig finden, Verspätungen verstehen.',
    phrase: { fr: 'Le train pour Lyon part de quel quai ?', de: 'Von welchem Bahnsteig fährt der Zug nach Lyon ab?' },
    words: ['gare', 'train', 'billet', 'aller-retour', 'quai', 'retard', 'aéroport', 'avion', 'valise'] },
  { id: 'hotel', bild: 'hotel', title: 'Im Hotel', canDo: 'Einchecken, nach dem Zimmer fragen und sagen, was nicht funktioniert.',
    phrase: { fr: 'J’ai une réservation au nom de Martin.', de: 'Ich habe eine Reservierung auf den Namen Martin.' },
    words: ['hôtel', 'chambre', 'nuit', 'réservation', 'clé', 'lit', 'douche', 'serviette', 'petit-déjeuner', 'étage', 'ascenseur', 'wifi'] },
  { id: 'einkaufen', bild: 'einkauf', title: 'Einkaufen', canDo: 'Im Laden und auf dem Markt einkaufen, Kleidung anprobieren.',
    phrase: { fr: 'Je peux essayer cette robe ?', de: 'Kann ich dieses Kleid anprobieren?' },
    words: ['magasin', 'marché', 'acheter', 'sac', 'taille', 'essayer', 'chercher', 'trouver', 'ouvert', 'fermé'] },
  { id: 'notfall', bild: 'notfall', title: 'Notfall und Apotheke', canDo: 'Um Hilfe bitten, sagen, was wehtut, Arzt oder Polizei finden.',
    phrase: { fr: 'J’ai besoin d’aide. Appelez un médecin !', de: 'Ich brauche Hilfe. Rufen Sie einen Arzt!' },
    words: ['aide', 'police', 'hôpital', 'médecin', 'urgence', 'perdre', 'pharmacie', 'médicament', 'malade', 'mal', 'tête', 'fièvre'] },
  { id: 'sehen', bild: 'sehen', title: 'Sehenswürdigkeiten', canDo: 'Museen und Schlösser besuchen, Öffnungszeiten verstehen, um ein Foto bitten.',
    phrase: { fr: 'Vous pouvez prendre une photo de nous ?', de: 'Können Sie ein Foto von uns machen?' },
    words: ['musée', 'église', 'tour-turm', 'photo', 'château', 'visiter', 'entrée', 'plage', 'mer', 'beau'] },
  { id: 'plaudern', bild: 'wetter', title: 'Ein bisschen plaudern', canDo: 'Über Wetter, Familie und Vorlieben reden und Einladungen annehmen.',
    phrase: { fr: 'J’adore cette ville, les gens sont très sympas.', de: 'Ich liebe diese Stadt, die Leute sind sehr nett.' },
    words: ['soleil', 'pluie', 'vent', 'chaud', 'froid', 'aimer', 'famille', 'ami', 'travail', 'temps', 'sympa', 'gens'], minWords: 400 },
  { id: 'erzaehlen', bild: 'reden', title: 'Von der Reise erzählen', canDo: 'Erzählen, was du gestern gemacht hast und was du noch vorhast.',
    phrase: { fr: 'Hier, on a visité le musée et on a mangé une glace.', de: 'Gestern haben wir das Museum besichtigt und ein Eis gegessen.' },
    words: ['voyage', 'vacances', 'faire', 'voir', 'aller', 'prendre', 'après', 'encore', 'penser', 'parce-que', 'jour', 'histoire'], minWords: 800 },
]

export type MedienArt = 'YouTube' | 'Podcast' | 'Serie' | 'Lesen' | 'Üben' | 'Film'

export interface Medium {
  id: string
  art: MedienArt
  title: string
  note: string        // worum es geht / wie anfangen
  url: string
  minWords: number    // geschätzte Schwelle
}

const yt = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`

export const MEDIEN: Medium[] = [
  { id: 'ayel', art: 'YouTube', title: 'Alice Ayel', minWords: 40, url: yt('Alice Ayel French beginner stories'),
    note: 'Erzählt mit Zeichnungen und ganz einfachen Sätzen. Fang mit den Anfänger-Geschichten an.' },
  { id: 'tv5', art: 'Üben', title: 'TV5MONDE – Apprendre le français', minWords: 100, url: 'https://apprendre.tv5monde.com/',
    note: 'Kurze Videos mit Aufgaben, nach Niveau sortiert. Starte bei A1.' },
  { id: 'trotro', art: 'Serie', title: 'L’âne Trotro', minWords: 200, url: yt('Trotro dessin animé français'),
    note: 'Drei-Minuten-Folgen über einen kleinen Esel – kurze, klare Sätze.' },
  { id: 'peppa', art: 'Serie', title: 'Peppa Pig auf Französisch', minWords: 300, url: yt('Peppa Pig français épisode complet'),
    note: 'Familienalltag in einfacher Sprache. Gut, um das Ohr zu schulen.' },
  { id: 'easy', art: 'YouTube', title: 'Easy French', minWords: 400, url: 'https://www.youtube.com/channel/UCoUWq2QawqdC3-nRXKk-JUw',
    note: 'Leute auf der Straße antworten auf einfache Fragen, mit Untertiteln.' },
  { id: 'karambolage', art: 'Serie', title: 'Karambolage (Arte)', minWords: 500, url: yt('Karambolage ARTE français'),
    note: 'Kleine Filme über Eigenheiten von Deutschen und Franzosen – gibt es in beiden Sprachen.' },
  { id: 'rfi', art: 'Podcast', title: 'Journal en français facile (RFI)', minWords: 700, url: 'https://savoirs.rfi.fr/fr/apprendre-enseigner/langue-francaise/journal-en-francais-facile',
    note: 'Die Nachrichten des Tages in einfachem Französisch, mit Text zum Mitlesen.' },
  { id: 'inner', art: 'Podcast', title: 'innerFrench', minWords: 850, url: yt('innerFrench podcast'),
    note: 'Ruhig gesprochene Folgen über Alltag und Gesellschaft, ganz auf Französisch.' },
  { id: 'prince', art: 'Lesen', title: 'Le Petit Prince', minWords: 950, url: 'https://www.google.com/search?q=Le+Petit+Prince+livre+fran%C3%A7ais',
    note: 'Kurze Kapitel, einfache Sätze. Am schönsten mit der deutschen Ausgabe daneben.' },
]
