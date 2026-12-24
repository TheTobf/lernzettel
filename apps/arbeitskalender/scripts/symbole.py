"""Erzeugt die App-Symbole als PNG aus public/icon.svg (nur nötig, wenn sich das Symbol ändert).
Aufruf: python3 scripts/symbole.py"""
import pathlib
from playwright.sync_api import sync_playwright

ORDNER = pathlib.Path(__file__).parent.parent / 'public'
svg = (ORDNER / 'icon.svg').read_text()
voll = svg.replace(' rx="112"', '')
# maskierbar: Motiv auf 80 % verkleinert, damit runde Ausschnitte nichts abschneiden
maske = voll.replace('fill="#a3cddb"/>', 'fill="#a3cddb"/><g transform="translate(51 51) scale(.8)">', 1).replace('</svg>', '</g></svg>')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for name, quelle, g in (('icon-192', svg, 192), ('icon-512', svg, 512), ('icon-maskable-512', maske, 512), ('apple-touch-icon', voll, 180)):
        s = b.new_page(viewport={'width': g, 'height': g})
        s.set_content(f'<style>body{{margin:0}}svg{{display:block;width:{g}px;height:{g}px}}</style>{quelle}')
        s.screenshot(path=str(ORDNER / f'{name}.png'), omit_background=True)
    b.close()
