"""Logo della PRIMA versione del sito (commit ac7cd0d del 07/10/2026, public/brand/logo.png 541 x 197 px)
ricostruito in vettoriale, così resta nitido a ogni dimensione.

Composizione e colori misurati al pixel sul PNG originale:
  - marchio TECNOLAMBRO: tracciati originali dei datasheet aziendali (public/brand/tecnolambro-marchio.svg,
    da scripts/brand/estrai-logo.py) con i colori del PNG: blu #0070be, ondulazioni #b0b1b3;
  - riga «MANUFACTURER OF TWISTABLE FLEXIBLE AND SEAMLESS FLEXIBLE WAVEGUIDE»: Arial Narrow Bold #2c2e35;
  - filetto blu, riga «components for microwave applications» (Bauhaus 93: verde, bianco, rosso con
    contorno grigio #c3c4c6, la stessa dei datasheet), filetto blu.
Il testo è convertito in tracciati (nessun font richiesto per vederlo).

Uscite (public/brand):
  tecnolambro-logo.svg        logo per fondi chiari (colori originali)
  tecnolambro-logo-scuro.svg  stesso logo per fondi scuri: cambia solo la riga nera, che diventa bianca
  src/lib/brand-logo.ts       stessi tracciati per i datasheet e i disegni generati
I PNG si fanno dopo con scripts/brand/logo-png.mjs.

Uso: python scripts/brand/logo-prima-versione.py
"""
import os
import re
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BRAND = os.path.join(ROOT, "public", "brand")
FONTS = os.environ.get("WINDIR", r"C:\Windows") + r"\Fonts"

BLUE = "#0070be"
CORR = "#b0b1b3"
INK = "#2c2e35"
GREEN = "#00ab4f"
RED = "#ff2e17"
OUTLINE = "#c3c4c6"

f2 = lambda v: ("%.2f" % v).rstrip("0").rstrip(".")


def text_path(font_file, text, x0, x1, baseline, ref_top, ref_glyph):
    """Testo come tracciato SVG: altezza data dal glifo di riferimento (ref_top = sua cima),
    allargato/stretto in orizzontale per stare tra x0 e x1 (come nel PNG originale)."""
    font = TTFont(os.path.join(FONTS, font_file))
    gs = font.getGlyphSet()
    cmap = font.getBestCmap()
    hmtx = font["hmtx"]
    bp = BoundsPen(gs)
    gs[cmap[ord(ref_glyph)]].draw(bp)
    ref_h = bp.bounds[3]  # cima del glifo di riferimento sopra la linea di base, in unità font
    sy = (baseline - ref_top) / ref_h
    # larghezza "a inchiostro" della stringa
    adv, ink_l, ink_r = 0, None, 0
    glyphs = []
    for ch in text:
        g = cmap[ord(ch)]
        b = BoundsPen(gs)
        gs[g].draw(b)
        if b.bounds:
            l, r = adv + b.bounds[0], adv + b.bounds[2]
            ink_l = l if ink_l is None else min(ink_l, l)
            ink_r = max(ink_r, r)
        glyphs.append((g, adv))
        adv += hmtx[g][0]
    sx = (x1 - x0) / (ink_r - ink_l)
    out = []
    for g, a in glyphs:
        pen = SVGPathPen(gs, ntos=f2)
        tx = x0 + (a - ink_l) * sx
        gs[g].draw(TransformPen(pen, (sx, 0, 0, -sy, tx, baseline)))
        d = pen.getCommands()
        if d:
            out.append(d)
    return out, sx


def words_path(font_file, words, x0, x1, baseline, ref_top, ref_glyph):
    """Come text_path ma restituisce i tracciati divisi per parola (per colorarle diversamente)."""
    text = " ".join(w for w, _ in words)
    paths, _ = text_path(font_file, text, x0, x1, baseline, ref_top, ref_glyph)
    # text_path salta gli spazi (nessun tracciato): ricostruisco i gruppi contando i caratteri non spazio
    groups, i = [], 0
    for w, color in words:
        n = len(w.replace(" ", ""))
        groups.append(("".join(paths[i:i + n]), color))
        i += n
    return groups


def build(dark):
    ink = "#ffffff" if dark else INK
    # 1) marchio originale (tracciati dei datasheet), ricolorato come nel PNG della prima versione
    src = open(os.path.join(BRAND, "tecnolambro-marchio.svg"), encoding="utf-8").read()
    vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', src).group(1).split()]
    g = re.search(r'<g transform="matrix\(0 1 -1 0 ([\d.-]+) ([\d.-]+)\)">(.*)</g></svg>', src, re.S)
    e, fy, paths = float(g.group(1)), float(g.group(2)), re.findall(r"<path [^>]*/>", g.group(3))
    nums = lambda p: [float(v) for v in re.findall(r"-?\d+\.?\d*", re.search(r'd="([^"]+)"', p).group(1))]
    corr = [p for p in paths if "#d9dada" in p]
    rest = [p for p in paths if "#d9dada" not in p]
    # nel PNG della prima versione le ondulazioni grigie corrono per tutta la larghezza, anche sotto le
    # flange: aggiungo copie degli stessi tracciati, al passo originale, fino a 3,5 pt oltre le flange.
    # (coordinate prima della rotazione: la y del PDF diventa la x del logo, invertita)
    ys = lambda p: nums(p)[1::2]
    flange = [v for p in rest for v in ys(p)]  # noqa: F841 (ingombro flange, per riferimento)
    cy = sorted((sum(ys(p)) / len(ys(p)), p) for p in corr)
    step = cy[2][0] - cy[0][0]  # passo tra due ondulazioni uguali
    extra, all_y = [], [v for p in paths for v in ys(p)]
    # misurato sul PNG: a sinistra le ondulazioni passano la flangia di ~4 pt, a destra di ~2 pt
    # -> 3 ondulazioni in più a sinistra (y alte), 2 a destra (y basse)
    for side, base, count in ((+1, cy[-2:], 3), (-1, cy[:2], 2)):
        for n in range(1, count + 1):
            dy = side * step * n
            for _, p in base:
                extra.append(f'<g transform="translate(0 {f2(dy)})">{p}</g>')
                all_y += [v + dy for v in ys(p)]
    # ingombro reale dopo l'aggiunta (x del logo = -y + e, y del logo = x + fy), con mezzo tratto
    xs_all = [v for p in paths for v in nums(p)[0::2]]
    lo_x, hi_x = -max(all_y) + e - 0.4, -min(all_y) + e + 0.4
    lo_y, hi_y = min(xs_all) + fy - 0.4, max(xs_all) + fy + 0.4
    inner = f'<g transform="matrix(0 1 -1 0 {f2(e)} {f2(fy)})">' + "".join(extra) + "".join(corr) + "".join(rest) + "</g>"
    inner = inner.replace("#009ee3", BLUE).replace("#d9dada", CORR)
    # il marchio occupa nel PNG x 18-519,5 e y 20-112 (ondulazioni comprese)
    k = (519.5 - 18) / (hi_x - lo_x)
    mark_top = 66 - (hi_y - lo_y) * k / 2
    parts = [f'<g transform="translate({f2(18 - lo_x * k)} {f2(mark_top - lo_y * k)}) scale({k:.5f})">{inner}</g>']
    # 2) riga in maiuscolo (Arial Narrow Bold), cima delle maiuscole 126,5 e linea di base 137,5 px
    line1, _ = text_path("ARIALNB.TTF", "MANUFACTURER OF TWISTABLE FLEXIBLE AND SEAMLESS FLEXIBLE WAVEGUIDE", 20, 519, 137.6, 126.4, "H")
    # colore dal CSS della pagina (--logo-ink, vedi BrandLogo) quando il file è richiamato con <use>;
    # da solo (img, PDF) vale il colore scritto dopo la virgola
    parts.append(f'<path style="fill:var(--logo-ink,{ink})" d="{"".join(line1)}"/>')
    # 3) filetti blu
    parts.append(f'<rect x="18" y="143.6" width="502.5" height="3" fill="{BLUE}"/>')
    parts.append(f'<rect x="18" y="178.6" width="502.5" height="2.4" fill="{BLUE}"/>')
    # 4) «components for microwave applications» (Bauhaus 93), occhio della x 159 -> base 170,6 px
    #    contorni come nel PNG: verde e rosso scuriti, bianco con grigio chiaro
    for d, (color, line) in words_path("BAUHS93.TTF", [("components", (GREEN, "#0c8747")), ("for microwave", ("#ffffff", OUTLINE)), ("applications", (RED, "#c32e1f"))], 21, 517.5, 170.6, 159.2, "x"):
        parts.append(f'<path fill="{color}" stroke="{line}" stroke-width="1.4" stroke-linejoin="round" paint-order="stroke" d="{d}"/>')
    x0, y0, w, h = 15, 16, 508, 168
    body = f'<g id="logo" transform="translate({-x0} {-y0})">' + "".join(parts) + "</g>"
    note = ("Logo della prima versione del sito (07/10/2026) in vettoriale, versione per fondi scuri: cambia solo la riga in maiuscolo, bianca."
            if dark else "Logo della prima versione del sito (07/10/2026) in vettoriale. Generato da scripts/brand/logo-prima-versione.py: non modificare a mano.")
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w * 2}" height="{h * 2}">'
           f"<title>Tecnolambro</title><!-- {note} -->{body}</svg>")
    return svg, body, (w, h)


light, body_light, (W, H) = build(False)
dark, body_dark, _ = build(True)
open(os.path.join(BRAND, "tecnolambro-logo.svg"), "w", encoding="utf-8").write(light)
open(os.path.join(BRAND, "tecnolambro-logo-scuro.svg"), "w", encoding="utf-8").write(dark)

ts = f'''/**
 * Logo Tecnolambro della PRIMA versione del sito (07/10/2026), in vettoriale, per gli SVG generati
 * (datasheet, disegni). Stessi tracciati di public/brand/tecnolambro-logo.svg e -scuro.svg.
 * File generato da scripts/brand/logo-prima-versione.py: non modificare a mano.
 */
export const LOGO_VIEWBOX = {{ w: {W}, h: {H} }} as const;
export const LOGO_INNER = {{light_json}};
export const LOGO_INNER_SCURO = {{dark_json}};

/** Logo largo `w` (stesse unità dell'SVG che lo contiene), proporzioni bloccate. `dark`: versione per fondi scuri. */
export function logoSvgAt(x: number, y: number, w: number, dark = false): string {{
  const h = (w * LOGO_VIEWBOX.h) / LOGO_VIEWBOX.w;
  return `<svg x="${{x}}" y="${{y}}" width="${{w}}" height="${{h}}" viewBox="0 0 ${{LOGO_VIEWBOX.w}} ${{LOGO_VIEWBOX.h}}">${{dark ? LOGO_INNER_SCURO : LOGO_INNER}}</svg>`;
}}
'''
import json
ts = ts.replace("{light_json}", json.dumps(body_light)).replace("{dark_json}", json.dumps(body_dark))
open(os.path.join(ROOT, "src", "lib", "brand-logo.ts"), "w", encoding="utf-8", newline="\n").write(ts)
print("ok", W, "x", H, len(light), "byte")
