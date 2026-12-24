#!/usr/bin/env python3
"""
Erzeugt scripts/manual/haeufigkeit.json: Anteil jedes Kursworts (alle Formen zusammen) an gesprochener Sprache in Prozent.

Quelle: hermitdave/FrequencyWords, OpenSubtitles 2018 Französisch (fr_50k.txt), Lizenz CC BY-SA 4.0
        https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/fr/fr_50k.txt
Aufruf: python3 scripts/haeufigkeit.py <Pfad zu fr_50k.txt>

Jede Form zählt nur einmal: Gehört sie zu mehreren Kurswörtern, wird sie geteilt – oder nach ZU von Hand zugeordnet.
"""
import json
import os
import re
import sys
from collections import defaultdict

HIER = os.path.dirname(os.path.abspath(__file__))
D = os.path.join(HIER, '..', 'public', 'data')
wort = json.load(open(os.path.join(D, 'woerter.json'), encoding='utf-8'))
verbf = json.load(open(os.path.join(HIER, 'manual', 'verbformen.json'), encoding='utf-8'))
lefff = json.load(open(os.path.join(HIER, '..', 'node_modules', 'french-verbs-lefff', 'dist', 'conjugations.json'), encoding='utf-8'))

roh = defaultdict(int)
gesamt = 0
for z in open(sys.argv[1], encoding='utf-8'):
    w, n = z.split()
    n = int(n)
    gesamt += n
    w = w.replace('coeur', 'cœur').replace('soeur', 'sœur').replace('oeil', 'œil').replace('boeuf', 'bœuf').replace('oeuf', 'œuf').replace('oeuvre', 'œuvre')
    roh[w] += n

# Mehrdeutige Formen: zu welchem Kurswort gehören sie (Anteile)?
ZU = {
    'est': {'être': 1}, 'suis': {'être': .97, 'suivre': .03}, 'es': {'être': 1}, 'a': {'avoir': 1}, 'as': {'avoir': 1}, 'ai': {'avoir': 1}, 'sommes': {'être': 1}, 'sois': {'être': 1}, 'soit': {'être': 1},
    'été': {'être': .97, 'été': .03}, 'fait': {'faire': 1}, 'faits': {'faire': 1}, 'dit': {'dire': 1}, 'vu': {'voir': 1}, 'pu': {'pouvoir': 1}, 'dû': {'devoir': 1}, 'dues': {'devoir': 1}, 'eu': {'avoir': 1}, 'eut': {'avoir': 1},
    'fut': {'être': 1}, 'vis': {'vivre': .9, 'voir': .1}, 'vit': {'vivre': .9, 'voir': .1}, 'mort': {'mort': .6, 'mourir': .4}, 'morts': {'mort': .7, 'mourir': .3}, 'morte': {'mourir': 1},
    'porte': {'porte': .6, 'porter': .4}, 'portes': {'porte': .7, 'porter': .3}, 'livre': {'livre': 1}, 'ferme': {'fermer': .9}, 'montre': {'montrer': .7, 'montre': .3}, 'place': {'place': 1},
    'aide': {'aider': .55, 'aide': .45}, 'marche': {'marcher': .8, 'marché': 0}, 'tour': {'tour': 1}, 'cours': {'cours': .6, 'courir': .4}, 'part': {'part': .5, 'partir': .5}, 'pars': {'partir': 1}, 'sens': {'sens': .5, 'sentir': .5},
    'mets': {'mettre': 1}, 'point': {'point': 1}, 'pas': {'pas': 1}, 'son': {'son': 1}, 'sons': {}, 'sur': {'sur': 1}, 'si': {'si': 1}, 'fin': {'fin': 1}, 'fils': {'fils': 1}, 'vers': {'vers': 1}, 'vol': {'vol': 1}, 'joue': {'jouer': 1},
    'lit': {'lit': .7, 'lire': .3}, 'lis': {'lire': 1}, 'peine': {'peine': 1}, 'face': {'face': 1}, 'droit': {'droit': 1}, 'droite': {'droite': 1}, 'nouvelle': {'nouveau': .6, 'nouvelle': .4}, 'nouvelles': {'nouveau': .3, 'nouvelle': .7},
    'personne': {'personne': 1}, 'court': {'court': .5, 'courir': .5}, 'cuisine': {'cuisine': 1}, 'danse': {'danser': 1}, 'fête': {'fête': 1}, 'visite': {'visite': .7, 'visiter': .3}, 'voyage': {'voyage': .85, 'voyager': .15}, 'travail': {'travail': 1},
    'reste': {'rester': .85, 'reste': .15}, 'compte': {'compte': .5, 'compter': .5}, 'demande': {'demander': .75, 'demande': .25}, 'recherche': {'recherche': 1}, 'rencontre': {'rencontrer': .5, 'rencontre': .5}, 'cherche': {'chercher': 1},
    'le': {'le': 1}, 'la': {'le': 1}, 'les': {'le': 1}, "l'": {'le': 1}, 'un': {'un': 1}, 'une': {'un': 1}, 'des': {'un': 1}, "d'": {'de': 1}, 'de': {'de': 1}, "j'": {'je': 1}, "n'": {'ne': 1}, "m'": {'me': 1}, "t'": {'te': 1},
    "s'": {'se': 1}, 'se': {'se': 1}, "qu'": {'que': 1}, 'qu': {'que': 1}, "c'": {'ce': 1}, 'ce': {'ce': 1}, 'cet': {'ce': 1}, 'cette': {'ce': 1}, 'ces': {'ce': 1}, 'ma': {'mon': 1}, 'mes': {'mon': 1}, 'ta': {'ton': 1}, 'tes': {'ton': 1},
    'sa': {'son': 1}, 'ses': {'son': 1}, 'nos': {'notre': 1}, 'vos': {'votre': 1}, 'leurs': {'leur': 1}, 'aux': {'au': 1}, 'tout': {'tout': 1}, 'tous': {'tout': 1}, 'toute': {'tout': 1}, 'toutes': {'tout': 1},
    'plaît': {"s'il vous plaît": .85, 'plaire': .15}, 'parce': {'parce que': 1}, 'est-ce': {'est-ce que': 1}, "quelqu'": {"quelqu'un": .97, 'quelque': .03}, 'quelque': {'quelque': 1}, 'quelques': {'quelque': 1}, "aujourd'hui": {"aujourd'hui": 1},
    'accord': {"d'accord": .95, 'accord': .05}, 'abord': {"d'abord": 1}, "jusqu'": {"jusqu'à": 1}, 'quel': {'quel': 1}, 'quelle': {'quel': 1}, 'quels': {'quel': 1}, 'quelles': {'quel': 1}, 'lequel': {'lequel': 1}, 'laquelle': {'lequel': 1},
    'ceux': {'celui': 1}, 'celle': {'celui': 1}, 'celles': {'celui': 1}, 'cela': {'cela': 1}, 'revoir': {'au revoir': .8, 'revoir': .2}, 'petite': {'petit': 1}, 'fille': {'fille': 1}, 'monde': {'monde': 1}, 'messieurs': {'monsieur': 1},
    'mesdames': {'madame': 1}, 'yeux': {'œil': 1}, 'bel': {'beau': 1}, 'belle': {'beau': 1}, 'vieil': {'vieux': 1}, 'vieille': {'vieux': 1}, 'nouvel': {'nouveau': 1}, 'bon': {'bon': 1}, 'bonne': {'bon': 1}, 'bien': {'bien': 1},
    'plus': {'plus': 1}, 'moins': {'moins': 1}, 'car': {'car': 1}, 'bois': {'bois': .4, 'boire': .6}, 'boit': {'boire': 1}, 'verre': {'verre': 1}, 'doit': {'devoir': 1}, 'dois': {'devoir': 1}, 'peut': {'pouvoir': 1},
    'puis': {'puis': 1}, 'sent': {'sentir': 1}, 'seul': {'seul': 1}, 'état': {'état': 1}, 'appelle': {'appeler': .6, "s'appeler": .4}, 'appelles': {'appeler': .3, "s'appeler": .7}, 'appel': {'appel': 1}, 'signe': {'signe': .7, 'signer': .3},
    'garde': {'garder': 1}, 'joie': {'joie': 1}, 'vue': {'vue': .7, 'voir': .3}, 'entrée': {'entrée': 1}, 'sortie': {'sortie': 1}, 'arrivée': {'arrivée': .5, 'arriver': .5}, 'mari': {'mari': 1}, 'maris': {'mari': 1}, 'marie': {'se marier': .3},
    'pense': {'penser': 1}, 'sorte': {'sorte': .6, 'sortir': .4}, 'sortes': {'sorte': 1}, 'suite': {'suite': .3, 'tout de suite': .7}, 'coup': {'coup': 1}, 'sûr': {'sûr': 1}, 'soir': {'soir': 1}, 'temps': {'temps': 1}, 'fois': {'fois': 1}, 'os': {},
    'souvenir': {'se souvenir': .6, 'souvenir': .4}, 'souviens': {'se souvenir': 1}, 'manger': {'manger': 1}, 'dîner': {'dîner': 1}, 'déjeuner': {'déjeuner': 1}, 'pouvoir': {'pouvoir': 1}, 'être': {'être': 1}, 'devoir': {'devoir': 1}, 'rire': {'rire': 1},
    'droits': {'droit': 1}, 'fleuve': {'fleuve': 1}, 'glace': {'glace': 1}, 'orange': {'orange': 1}, 'rose': {'rose': 1}, 'marron': {'marron': 1}, 'poste': {'poste': 1}, 'page': {'page': 1}, 'tomate': {'tomate': 1}, 'note': {'note': 1}, 'notes': {'note': 1},
    'cent': {'cent': 1}, 'cents': {'cent': 1}, 'aucune': {'aucun': 1}, 'mille': {'mille': 1}, 'mieux': {'mieux': 1}, 'content': {'content': 1}, 'contente': {'content': 1}, 'parent': {'parent': 1}, 'parents': {'parent': 1}, 'couvert': {'couvert': 1},
    'pomme': {'pomme': 1}, 'coupe': {'couper': 1}, 'coupes': {'couper': 1}, 'neige': {'neige': 1}, 'pluie': {'pluie': 1}, 'pleine': {'plein': 1}, 'mer': {'mer': 1}, 'glaces': {'glace': 1}, 'pêche': {'pêche': 1}, 'cousine': {'cousin': 1}, 'voisine': {'voisin': 1},
    'amis': {'ami': 1}, 'amie': {'amie': 1, 'ami': 0}, 'amies': {'amie': 1, 'ami': 0}, 'importe': {"n'importe quoi": .5}, 'prie': {'je vous en prie': .8}, 'salle': {'salle de bains': .3}, 'grâce': {'grâce à': .7},
    'propos': {'à propos': .8}, 'peu': {'un peu': .8, 'peu': .2}, 'chocolat': {'chocolat': .9, 'pain au chocolat': .02}, 'copine': {'copine': 1}, 'journée': {'journée': 1}, 'soirée': {'soirée': 1}, 'année': {'année': 1}, 'années': {'année': 1}, 'ans': {'an': 1}, 'an': {'an': 1}, 'pièce': {'pièce': 1}, 'pied': {'pied': 1},
}

BESITZT = defaultdict(set)   # Form → Kurswörter
for w in wort:
    s = w['surface'].replace('’', "'")
    if ' ' in s and w['pos'] != 'Verb':
        continue   # Wortgruppen nur über ZU
    kern = re.sub(r"^(se |s')", '', s) if w['pos'] == 'Verb' else s
    formen = {kern.lower()}
    for f in (w.get('formen') or {}).values():
        formen.add(f.replace('’', "'").lower())
    if w['pos'] == 'Verb':
        for k, liste in lefff.get(kern, {}).items():
            if k in ('J', 'T') and kern not in ('être', 'avoir'):
                continue
            formen.update(x for x in liste if x and x != 'NA')
        for t in 'pifc':
            formen.update(x for x in verbf[kern][t] if x)
    for f in formen:
        BESITZT[f].add(s)

vorhanden = {w['surface'].replace('’', "'") for w in wort}
summe = defaultdict(float)
for f, n in roh.items():
    if f in ZU:
        ziele = {k: a for k, a in ZU[f].items() if k in vorhanden}
        if not ziele and ZU[f]:
            besitzer = BESITZT.get(f, set())
            ziele = {k: 1 / len(besitzer) for k in besitzer}
        for k, a in ziele.items():
            summe[k] += n * a
    else:
        besitzer = BESITZT.get(f, ())
        for k in besitzer:
            summe[k] += n / len(besitzer)

out = {}
for w in wort:
    s = w['surface'].replace('’', "'")
    out[w['id'][2:]] = round(100 * summe[s] / gesamt, 5)
json.dump(out, open(os.path.join(HIER, 'manual', 'haeufigkeit.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(f'{len(out)} Wörter, zusammen {sum(out.values()):.1f} % der gesprochenen Wörter; ohne Wert: {[k for k, v in out.items() if not v]}')

if '--fehlend' in sys.argv:
    # Häufige Wörter, die im Kurs noch fehlen (zum Erweitern der Liste)
    n = 0
    for f, z in sorted(roh.items(), key=lambda x: -x[1]):
        if f in BESITZT or f in ZU or not re.match(r"^[a-zàâäéèêëîïôöùûüçœæ'-]{2,}$", f):
            continue
        print(f'{f}:{z}', end=' ')
        n += 1
        if n >= int(sys.argv[sys.argv.index('--fehlend') + 1]):
            break
    print()
