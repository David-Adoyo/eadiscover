"""Text to SVG path data from Archivo at a fixed weight and width (static instance)."""
import sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

import os
SRC = os.path.join(os.path.dirname(__file__), 'archivo-latin-wdth-normal.woff2')
_cache = {}
def font(wght, wdth):
    k = (wght, wdth)
    if k not in _cache:
        _cache[k] = instancer.instantiateVariableFont(TTFont(SRC), {'wght': wght, 'wdth': wdth})
    return _cache[k]

def text_path(text, size, x=0, y=0, wght=800, wdth=125, tracking=0.0):
    """Return (path_d, advance_width) for text drawn with baseline at y, starting at x. tracking in em."""
    f = font(wght, wdth)
    upm = f['head'].unitsPerEm
    cmap = f.getBestCmap(); gs = f.getGlyphSet(); hmtx = f['hmtx']
    s = size / upm
    pen = SVGPathPen(gs)
    cx = 0.0
    for i, ch in enumerate(text):
        g = cmap.get(ord(ch))
        if g is None: continue
        tp = TransformPen(pen, (s, 0, 0, -s, x + cx, y))
        gs[g].draw(tp)
        cx += hmtx[g][0] * s
        if i < len(text) - 1: cx += tracking * size
    return pen.getCommands(), cx

def cap_height(size, wght=800, wdth=125):
    f = font(wght, wdth)
    return f['OS/2'].sCapHeight * size / f['head'].unitsPerEm
