"""Erzeugt unabhängige Vergleichswerte für die Tests (tests/referenz/*.json).
Quelle: Python-Paket „holidays“ (Feiertage) und die Zeitzonen-Datenbank über zoneinfo.
Aufruf: python3 scripts/referenz.py   (nur nötig, wenn sich Gesetze ändern)"""
import json, random
from datetime import datetime, timedelta, timezone, date
from zoneinfo import ZoneInfo
import holidays

LAENDER = ['BW','BY','BE','BB','HB','HH','HE','MV','NI','NW','RP','SL','SN','ST','SH','TH']
fei = {l: sorted(d.isoformat() for d in holidays.Germany(subdiv=l, years=range(2026, 2031))) for l in LAENDER}
json.dump({'quelle': f'python-holidays {holidays.__version__}', 'laender': fei}, open('tests/referenz/feiertage.json', 'w'), indent=0)

B = ZoneInfo('Europe/Berlin')
zufall = random.Random(20261224)
def ms(dt): return int(dt.timestamp() * 1000)
punkte = []
for jahr in range(2025, 2041):
    for m, d in ((3, 24), (10, 24)):
        t = datetime(jahr, m, d, tzinfo=timezone.utc)
        for _ in range(12):
            x = t + timedelta(minutes=zufall.randrange(0, 9 * 1440))
            l = x.astimezone(B)
            punkte.append([ms(x), l.strftime('%Y-%m-%d'), l.hour * 60 + l.minute])
for _ in range(200):
    x = datetime(2026, 1, 1, tzinfo=timezone.utc) + timedelta(minutes=zufall.randrange(0, 5 * 525600))
    l = x.astimezone(B)
    punkte.append([ms(x), l.strftime('%Y-%m-%d'), l.hour * 60 + l.minute])
schichten = []
tage = [date(2027, 3, 26) + timedelta(i) for i in range(4)] + [date(2027, 10, 29) + timedelta(i) for i in range(4)] + [date(2026, 12, 31), date(2028, 2, 28), date(2028, 2, 29)]
for tag in tage:
    for von, bis in ((360, 840), (840, 1320), (1320, 360), (1200, 480), (1380, 420), (420, 420), (0, 480), (1410, 435), (60, 240), (180, 600)):
        a = datetime(tag.year, tag.month, tag.day, von // 60, von % 60, tzinfo=B)
        e = tag + timedelta(1 if bis <= von else 0)
        b = datetime(e.year, e.month, e.day, bis // 60, bis % 60, tzinfo=B)
        schichten.append([tag.isoformat(), von, bis, round((b.timestamp() - a.timestamp()) / 60)])
json.dump({'punkte': punkte, 'schichten': schichten}, open('tests/referenz/zeit.json', 'w'))
kw = []
for _ in range(400):
    d = date(2024, 1, 1) + timedelta(zufall.randrange(0, 3650))
    j, w, t = d.isocalendar()
    kw.append([d.isoformat(), w, j, t - 1])
json.dump(kw, open('tests/referenz/kw.json', 'w'))
print(len(punkte), len(schichten), {l: len([x for x in fei[l] if x.startswith('2027')]) for l in LAENDER})
