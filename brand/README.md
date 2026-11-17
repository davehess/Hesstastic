# Brand exports

Square, circle-safe exports of the site logo. Built from `/logo.svg`,
`/logo-animated.svg` and `/favicon.svg` at the repo root — those are the
sources of truth; regenerate these rather than editing them by hand.

## Discord

Discord crops icons to a **circle**, so these are not straight exports: the
mark is scaled to ~72–74% and centred, so its half-diagonal stays inside the
inscribed circle. Exported at full bleed, the build plate's bottom corners get
clipped.

| File | Use |
|---|---|
| `hesstastic-discord-1024.png` | Server icon / app icon. Upload this one. |
| `hesstastic-discord-512.png` | Same, if 1024 is refused anywhere. |
| `hesstastic-discord-animated-512.gif` | Animated server icon (needs Boost Level 1+). 25fps, 6.4s loop, 256 colours, 0.31 MB. |
| `hesstastic-discord-filament-*.png` | Alternative using the filament mark — crisper below ~32px, less detailed at 128. |

Backgrounds are **opaque** on purpose: Discord composites icons over both light
and dark themes, and a transparent mark reads inconsistently across them.

## Regenerating

The animation frames are captured by seeking the CSS deterministically
(`animation-delay` negative + `animation-play-state: paused`) rather than
screenshotting against wall-clock, so frames are exact and reproducible.
GIF encoding is ffmpeg `palettegen`/`paletteuse` at 256 colours with
`sierra2_4a` dithering.
