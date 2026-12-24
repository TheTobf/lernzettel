#!/usr/bin/env python3
"""
Erzeugt scripts/manual/verbformen.json: alle Formen der Verben aus den Wortdateien.

Quelle 1 (hier): verbecc 2.x (Daten aus Verbiste) –  pip install verbecc
Quelle 2 (Test): npm-Paket french-verbs-lefff – scripts/daten.test.ts vergleicht jede Form.

Aufruf:  python3 scripts/verbformen.py      (nur nötig, wenn neue Verben dazukommen)
"""
import glob
import json
import logging
import os
import re

logging.disable(logging.CRITICAL)
from verbecc import CompleteConjugator  # noqa: E402

HIER = os.path.dirname(os.path.abspath(__file__))
ZIEL = os.path.join(HIER, 'manual', 'verbformen.json')

# Verben mit être im Passé composé (dazu alle rückbezüglichen)
ETRE = {'aller', 'venir', 'arriver', 'partir', 'entrer', 'rentrer', 'retourner', 'rester', 'tomber', 'naître', 'mourir',
        'devenir', 'revenir', 'sortir', 'monter', 'descendre', 'passer', 'repartir', 'intervenir', 'parvenir'}
ETRE.discard('passer')  # passer la journée → avoir ist im Alltag häufiger

# verbecc liefert zu manchen Formen zwei Schreibweisen; wir lehren die gängige
VORZUG = {('pouvoir', 'p', 0): 'peux', ('asseoir', 'p', None): 'assieds'}

# Unpersönliche Verben: nur „il …“; verbecc liefert hier Lücken oder unübliche Mehrzahlformen
HAND = {
    'falloir': {'p': 'faut', 'i': 'fallait', 'f': 'faudra', 'c': 'faudrait', 'pp': 'fallu'},
    'pleuvoir': {'p': 'pleut', 'i': 'pleuvait', 'f': 'pleuvra', 'c': 'pleuvrait', 'pp': 'plu'},
    'neiger': {'p': 'neige', 'i': 'neigeait', 'f': 'neigera', 'c': 'neigerait', 'pp': 'neigé'},
}

cg = CompleteConjugator('fr')


def infinitive():
    out = []
    for f in sorted(glob.glob(os.path.join(HIER, 'manual', '*.txt'))):
        for z in open(f, encoding='utf-8'):
            m = re.match(r"^([^>=+#|]+?)\s*\|\s*V\s*\|", z)
            if m:
                out.append(m.group(1).strip())
    return out


def ohne_fuerwort(s):
    s = s.replace('’', "'")
    return re.sub(r"^(?:je |j'|tu |il |elle |on |nous |vous |ils |elles |qu'il |que je )", '', s)


def person(liste, p, n, inf, tempus, k):
    for e in liste:
        if e.get('p') == p and e.get('n') == n and e.get('pr') not in ('elle', 'elles', 'on'):
            formen = [ohne_fuerwort(x) for x in e['c']]
            wunsch = VORZUG.get((inf, tempus, k)) or VORZUG.get((inf, tempus, None))
            if wunsch:
                for f in formen:
                    if f.startswith(wunsch[:5]):
                        return f
            return formen[0]
    return ''


def formen(inf):
    if inf in HAND:
        h = HAND[inf]
        return {**{t: ['', '', h[t], '', '', ''] for t in 'pifc'}, 'pp': h['pp'], 'hilfsverb': 'avoir'}
    d = cg.conjugate(inf).get_data()
    ind = d['moods']['indicatif']
    kon = d['moods']['conditionnel']
    paare = [('1', 's'), ('2', 's'), ('3', 's'), ('1', 'p'), ('2', 'p'), ('3', 'p')]
    hol = lambda l, t: [person(l, p, n, inf, t, k) for k, (p, n) in enumerate(paare)]
    pp = d['moods']['participe']['participe-passé'][0]['c'][0]
    imp = d['moods']['imperatif']['imperatif-présent'] if 'imperatif' in d['moods'] else []
    imp_f = [x['c'][0] for x in imp]
    r = {
        'p': hol(ind['présent'], 'p'), 'i': hol(ind['imparfait'], 'i'), 'f': hol(ind['futur-simple'], 'f'),
        'c': hol(kon['présent'], 'c'), 'pp': pp, 'hilfsverb': 'être' if inf in ETRE else 'avoir',
    }
    if imp_f:
        r['imp'] = imp_f
    if inf == 'protéger':  # wie bei espérer, préférer …: é bleibt im Futur (Schreibung vor 1990, überall richtig)
        for t in 'fc':
            r[t] = [x.replace('protèg', 'protég') for x in r[t]]
    return r


if __name__ == '__main__':
    erg = {}
    for v in infinitive():
        refl = re.match(r"^(se |s'|s’)(.+)$", v)
        kern = refl.group(2) if refl else v
        if kern in erg:
            continue
        try:
            erg[kern] = formen(kern)
        except Exception as e:  # noqa: BLE001
            print('FEHLER', v, e)
    json.dump(erg, open(ZIEL, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
    print(len(erg), 'Verben →', ZIEL)
