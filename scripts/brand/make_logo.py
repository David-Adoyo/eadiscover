"""East Africa Discover logo (Dec 2026).

The mark: an acacia against a rising sun over still water. Where the tree crosses the sun it is
cut out of it, so the mark holds in one colour at any size. The wordmark is Archivo in expanded
capitals, converted to outlines so the logo files need no font.

Run:  python3 scripts/brand/make_logo.py   (needs fonttools: pip install fonttools brotli)
Writes public/brand/*.svg and app/icon.svg. PNG icons: node scripts/brand/make_icons.mjs
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from glyphs import text_path, cap_height

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
TREE = ('M12 33.2 C 18 27.6, 30 25.4, 41 25.8 C 47 24.2, 56 24.0, 63 25.4 C 74 25.8, 84 28.4, 89 33.0 '
        'C 85 35.6, 76 36.6, 67 36.2 C 63 37.2, 57 37.4, 53 36.8 C 47 37.6, 40 37.4, 35 36.6 C 26 37.0, 17 36.2, 12 33.2 Z '
        'M48.6 67 C 49.2 60, 49.6 55, 49.8 51 C 46.4 46.6, 41.6 41.4, 36.4 36.4 L 40.6 36.4 C 44.4 40.2, 47.8 43.6, 50.4 46.6 '
        'C 50.6 43.4, 50.9 40.0, 51.1 36.6 L 54.3 36.6 C 53.9 40.6, 53.5 44.4, 53.2 47.8 C 56.4 44.4, 60.0 40.6, 63.2 36.4 L 67.4 36.4 '
        'C 63.0 42.0, 58.2 47.4, 53.4 52.6 C 53.2 57.2, 53.4 62.0, 54.0 67 Z')
HZ = 66

def mark(c, uid, reflection=True):
    """The mark in a 100 × 100 box, in one colour."""
    out = [
        '<defs>',
        f'<clipPath id="{uid}a"><rect x="0" y="0" width="100" height="{HZ-2.2}"/></clipPath>',
        f'<mask id="{uid}t" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><rect width="100" height="100" fill="#fff"/><path d="{TREE}" fill="#000"/></mask>',
        f'<mask id="{uid}s" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><rect width="100" height="100" fill="#fff"/><g clip-path="url(#{uid}a)"><circle cx="50" cy="50" r="31" fill="#000"/></g></mask>',
        '</defs>',
        f'<g clip-path="url(#{uid}a)" mask="url(#{uid}t)" fill="{c}"><circle cx="50" cy="50" r="31"/></g>',
        f'<g mask="url(#{uid}s)" fill="{c}"><path d="{TREE}"/></g>',
        f'<rect x="5" y="{HZ-1}" width="90" height="2.4" rx="1.2" fill="{c}"/>',
    ]
    if not reflection:
        return ''.join(out)
    y = HZ + 4.4
    for w, h in [(52, 3.4), (36, 2.8), (22, 2.2), (10, 1.8)]:
        out.append(f'<rect x="{50-w/2}" y="{y:.1f}" width="{w}" height="{h}" rx="{h/2}" fill="{c}"/>')
        y += h + 3.2
    return ''.join(out)

def wordmark(main, sub, size=40):
    """EAST AFRICA over DISCOVER; DISCOVER is centred between two fine rules that square it to the
    width of the line above. Returns (svg, width, height)."""
    ch = cap_height(size)
    d1, w1 = text_path('EAST AFRICA', size, 0, ch, 800, 125, 0.01)
    s2 = size * 0.4
    ch2 = cap_height(s2, 640, 125)
    tr = 0.5
    _, w2 = text_path('DISCOVER', s2, 0, 0, 640, 125, tr)
    gap = size * 0.34
    x2 = (w1 - w2) / 2
    y2 = ch + gap + ch2
    d2, _ = text_path('DISCOVER', s2, x2, y2, 640, 125, tr)
    rule_y = y2 - ch2 / 2 - 0.6
    pad = s2 * 0.9
    rules = (f'<rect x="0" y="{rule_y:.2f}" width="{x2 - pad:.2f}" height="1.4" fill="{sub}"/>'
             f'<rect x="{x2 + w2 + pad:.2f}" y="{rule_y:.2f}" width="{w1 - (x2 + w2 + pad):.2f}" height="1.4" fill="{sub}"/>')
    return f'<path d="{d1}" fill="{main}"/><path d="{d2}" fill="{sub}"/>{rules}', w1, y2

def svg(w, h, body, title='East Africa Discover'):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.1f} {h:.1f}" width="{w:.1f}" height="{h:.1f}" role="img"><title>{title}</title>{body}</svg>\n'

def lockup(sun, main, sub, uid):
    body, w, h = wordmark(main, sub)
    tx, ty = 118, (100 - h) / 2 - 1
    W = tx + w + 1
    return svg(W, 100, f'{mark(sun, uid)}<g transform="translate({tx} {ty:.2f})">{body}</g>'), W

def stacked(sun, main, sub, uid):
    body, w, h = wordmark(main, sub, size=44)
    W = w + 2
    msize = 150
    top = msize + 14
    H = top + h + 2
    return svg(W, H, f'<g transform="translate({(W-msize)/2:.2f} 0) scale(1.5)">{mark(sun, uid)}</g><g transform="translate(1 {top})">{body}</g>'), (W, H)

DARK = dict(sun='#E2B77A', main='#EFE9DF', sub='#E2B77A')    # on the site's ink
LIGHT = dict(sun='#C18B51', main='#0B0F0E', sub='#8A5A2B')   # on paper or white

def write(rel, text):
    p = os.path.join(ROOT, rel); open(p, 'w').write(text); print('wrote', rel)

if __name__ == '__main__':
    s, W = lockup(LIGHT['sun'], LIGHT['main'], LIGHT['sub'], 'l'); write('public/brand/logo-lockup.svg', s)
    s, _ = lockup(DARK['sun'], DARK['main'], DARK['sub'], 'd'); write('public/brand/logo-lockup-on-dark.svg', s)
    s, WH = stacked(LIGHT['sun'], LIGHT['main'], LIGHT['sub'], 'l'); write('public/brand/logo-stacked.svg', s)
    s, _ = stacked(DARK['sun'], DARK['main'], DARK['sub'], 'd'); write('public/brand/logo-stacked-on-dark.svg', s)
    write('public/brand/mark.svg', svg(100, 100, mark(LIGHT['sun'], 'l'), ''))
    write('public/brand/mark-on-dark.svg', svg(100, 100, mark(DARK['sun'], 'd'), ''))
    # Favicon: the mark on an ink tile, scaled up to fill it (small sizes need every pixel)
    write('app/icon.svg', f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="22" fill="#0B0F0E"/><g transform="translate(-9 2) scale(1.18)">{mark(DARK["sun"], "f", reflection=False)}</g></svg>\n')
    print('lockup', round(W, 1), 'x 100; stacked', [round(x, 1) for x in WH])
