#!/usr/bin/env python3
"""Rebuild the HESSTASTIC hero wordmark's animation with a visible extruder.

Usage: wordmark_print.py MODE INDEX_HTML OUT_SVG
  MODE b: prints one letter at a time, layer by layer, nozzle zig-zagging each layer
  MODE c: prints each layer across the whole word, nozzle sweeping end to end

Keeps the letter artwork from index.html as is; replaces the clip paths, the
<style> block and the nozzle. Default state (no CSS / reduced motion) is the
finished word with no nozzle, same as before.
"""
import re
import sys

MODE, SRC, OUT = sys.argv[1], sys.argv[2], sys.argv[3]

html = open(SRC, encoding="utf-8").read()
m = re.search(r'<svg class="wordmark[^>]*>.*?</svg>', html, re.S)
svg = m.group(0)

LH = 3.5           # layer height (matches the layer lines on the front face)
BOTTOM = 55.0      # bottom of every letter
LAYERS = 14        # 55 down to 6 (front face + extruded top)
VB_TOP = -14.0     # room above the letters for the hotend
VB_H = 75.0

# letter clip boxes from the existing clip paths: (x, width)
boxes = [(float(x), float(w)) for x, w in re.findall(
    r'<rect class="hw-c\d" x="([\d.]+)" y="[\d.]+" width="([\d.]+)"', svg)]
assert len(boxes) == 10, boxes

def layer_top(k):          # y of the top edge of layer k (0 = bottom layer)
    return BOTTOM - LH * (k + 1)

# ---------------------------------------------------------------- timeline
# Each sweep: (group, layer, x_from, x_to, t_start, t_end). Groups are the
# letters in mode b; in mode c every letter follows group 0's timing.
sweeps = []
t = 0.4
if MODE == "b":
    SWEEP, TRAVEL, TURN = 0.062, 0.2, 0.01
    for g, (bx, bw) in enumerate(boxes):
        for k in range(LAYERS):
            a, b = (bx, bx + bw) if k % 2 == 0 else (bx + bw, bx)
            sweeps.append((g, k, a, b, t, t + SWEEP))
            t += SWEEP + TURN
        t += TRAVEL
    PRINT_END = t
else:
    SWEEP, TURN = 0.74, 0.02
    x0, x1 = boxes[0][0], boxes[-1][0] + boxes[-1][1]
    for k in range(LAYERS):
        a, b = (x0, x1) if k % 2 == 0 else (x1, x0)
        sweeps.append((0, k, a, b, t, t + SWEEP))
        t += SWEEP + TURN
    PRINT_END = t

PARK_X, PARK_Y = boxes[-1][0] + boxes[-1][1] + 2, 2.0
HOLD_END = PRINT_END + 0.5 + 1.8   # park, admire the finished word
CYCLE = round(HOLD_END + 1.4, 2)   # nozzle fades, then the print sinks back
RESET_END = CYCLE - 0.25
EPS = 0.004                 # % gap for instant jumps

def pct(sec):
    return sec / CYCLE * 100

def fmt(p):
    return f"{p:.3f}%"

def keyframes(name, frames):
    """frames: list of (percent, css). Sorted, de-duplicated, strictly increasing."""
    out, last = [], -1.0
    for p, css in sorted(frames, key=lambda f: f[0]):
        p = max(p, last + 0.001) if last >= 0 else max(p, 0.0)
        p = min(p, 100.0)
        if out and abs(p - last) < 1e-9:
            continue
        out.append(f"{fmt(p)}{{{css}}}")
        last = p
    return f"@keyframes {name}{{{''.join(out)}}}"

groups = list(range(10)) if MODE == "b" else [0]
css, clip_defs = [], {}

for g in groups:
    gs = [s for s in sweeps if s[0] == g]
    if MODE == "b":
        bx, bw = boxes[g]
    else:
        bx, bw = boxes[0][0], boxes[-1][0] + boxes[-1][1] - boxes[0][0]
    # "done" rect: y=5..60, translateY(d). Reveal line = 5 + d.
    def d_after(n):          # n layers complete
        return 0.0 if n >= LAYERS else (BOTTOM - LH * n) - 5.0
    hidden = BOTTOM - 5.0 + 1.0
    done = [(0, f"transform:translateY({hidden}px)"),
            (pct(gs[0][4]) - EPS, f"transform:translateY({hidden}px)")]
    prev = "transform:translate(0px,60px)"
    band = [(0, prev)]
    for (_, k, a, b, s, e) in gs:
        ltr = a < b
        start_dx = -bw if ltr else bw
        dy = -LH * k
        startcss = f"transform:translate({start_dx:.2f}px,{dy:.2f}px)"
        done.append((pct(s), f"transform:translateY({d_after(k):.2f}px)"))
        done.append((pct(e), f"transform:translateY({d_after(k):.2f}px)"))
        done.append((pct(e) + EPS, f"transform:translateY({d_after(k + 1):.2f}px)"))
        band.append((pct(s) - 2 * EPS, prev))
        band.append((pct(s) - EPS, startcss))
        band.append((pct(s), startcss))
        prev = f"transform:translate(0px,{dy:.2f}px)"
        band.append((pct(e), prev))
    band.append((pct(gs[-1][5]) + EPS, prev))
    band.append((pct(gs[-1][5]) + 2 * EPS, "transform:translate(0px,60px)"))
    done.append((pct(HOLD_END + 0.4), "transform:translateY(0px)"))
    done.append((pct(RESET_END), f"transform:translateY({hidden}px)"))
    done.append((100, f"transform:translateY({hidden}px)"))
    band.append((100, "transform:translate(0px,60px)"))
    css.append(keyframes(f"hpD{g}", done))
    css.append(keyframes(f"hpB{g}", band))
    css.append(f".hp-d{g}{{animation:hpD{g} {CYCLE}s linear infinite}}"
               f".hp-b{g}{{animation:hpB{g} {CYCLE}s linear infinite}}")
    clip_defs[g] = (bx, bw)

# nozzle + gantry: tip follows the top of the layer being laid
noz, rail = [], []
first = sweeps[0]
noz.append((0, f"transform:translate({first[2]:.2f}px,{layer_top(0) - 14:.2f}px);opacity:0"))
rail.append((0, f"transform:translateY({layer_top(0) - 14:.2f}px);opacity:0"))
noz.append((pct(first[4]) - 1.2, f"transform:translate({first[2]:.2f}px,{layer_top(0) - 8:.2f}px);opacity:1"))
rail.append((pct(first[4]) - 1.2, f"transform:translateY({layer_top(0) - 8:.2f}px);opacity:1"))
for (_, k, a, b, s, e) in sweeps:
    y = layer_top(k)
    noz.append((pct(s), f"transform:translate({a:.2f}px,{y:.2f}px);opacity:1"))
    noz.append((pct(e), f"transform:translate({b:.2f}px,{y:.2f}px);opacity:1"))
    rail.append((pct(s), f"transform:translateY({y:.2f}px);opacity:1"))
    rail.append((pct(e), f"transform:translateY({y:.2f}px);opacity:1"))
noz.append((pct(PRINT_END + 0.5), f"transform:translate({PARK_X:.2f}px,{PARK_Y:.2f}px);opacity:1"))
rail.append((pct(PRINT_END + 0.5), f"transform:translateY({PARK_Y:.2f}px);opacity:1"))
noz.append((pct(HOLD_END), f"transform:translate({PARK_X:.2f}px,{PARK_Y:.2f}px);opacity:1"))
rail.append((pct(HOLD_END), f"transform:translateY({PARK_Y:.2f}px);opacity:1"))
noz.append((pct(HOLD_END + 0.4), f"transform:translate({PARK_X:.2f}px,{PARK_Y:.2f}px);opacity:0"))
rail.append((pct(HOLD_END + 0.4), f"transform:translateY({PARK_Y:.2f}px);opacity:0"))
noz.append((100, f"transform:translate({first[2]:.2f}px,{layer_top(0) - 14:.2f}px);opacity:0"))
rail.append((100, f"transform:translateY({layer_top(0) - 14:.2f}px);opacity:0"))
css.append(keyframes("hpNoz", noz))
css.append(keyframes("hpRail", rail))
css.append(f".hp-noz{{animation:hpNoz {CYCLE}s linear infinite}}"
           f".hp-rail{{animation:hpRail {CYCLE}s linear infinite}}")
# filament bead flickers a little while printing
css.append("@keyframes hpBead{0%,100%{opacity:1}50%{opacity:.55}}"
           ".hp-bead{animation:hpBead .18s linear infinite}")

style = ("<style>.hp-noz,.hp-rail{opacity:0}"
         "@media (prefers-reduced-motion:no-preference){" + "".join(css) + "}</style>")

# ---------------------------------------------------------------- clip paths
def clip_rects(g):
    bx, bw = clip_defs[g if MODE == "b" else 0]
    return (f'<rect class="hp-d{g if MODE == "b" else 0}" x="{bx:.1f}" y="5.0" width="{bw:.1f}" height="55.0"/>'
            f'<rect class="hp-b{g if MODE == "b" else 0}" x="{bx:.1f}" y="{layer_top(0) - 0.15:.2f}" '
            f'width="{bw:.1f}" height="{LH + 0.3:.2f}"/>')

for i in range(10):
    svg = re.sub(rf'<clipPath id="hwc{i}">.*?</clipPath>',
                 f'<clipPath id="hwc{i}">{clip_rects(i)}</clipPath>', svg, flags=re.S)

svg = re.sub(r"<style>.*?</style>", style, svg, flags=re.S)

# hotend: tip at (0,0). Grey = machine, blue = heat, gold = filament (logo rule).
nozzle = (
    '<g class="hp-noz">'
    '<rect x="-8" y="-15" width="16" height="4.5" rx="1" fill="#6f7c8d"/>'
    '<rect x="-2" y="-18.5" width="4" height="3.5" fill="#8b98a9"/>'
    '<rect x="-5.5" y="-10.5" width="11" height="5" rx=".6" fill="#58a6ff"/>'
    '<path d="M-3 -5.5H3L1.1 -1.3H-1.1Z" fill="#8b98a9"/>'
    '<path class="hp-bead" d="M0 -1.4V0.4" stroke="#f0b429" stroke-width="1.8" stroke-linecap="round"/>'
    '</g>')
rail = ('<g class="hp-rail"><path d="M0 -12.75H445" stroke="#4a5668" stroke-width="1.6" '
        'stroke-opacity=".75"/></g>')

svg = re.sub(r'\s*<g class="hw-noz">.*?</g></g>', "\n    " + nozzle, svg, flags=re.S)
# rail goes behind the letters: right after </defs>
svg = svg.replace("</defs>", "</defs>\n    " + rail, 1)
label = ("HESSTASTIC, printing letter by letter" if MODE == "b"
         else "HESSTASTIC, printing layer by layer across the word")
svg = re.sub(r'viewBox="[^"]*"', f'viewBox="0 {VB_TOP} 445.0 {VB_H}"', svg, count=1)
svg = re.sub(r'aria-label="[^"]*"', f'aria-label="{label}"', svg, count=1)

assert "hw-noz" not in svg and "hwBob" not in svg
open(OUT, "w", encoding="utf-8").write(svg)
print(OUT, len(svg), "bytes", f"cycle {CYCLE}s print ends {PRINT_END:.2f}s")
