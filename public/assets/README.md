# Graphic assets

Everything here is served directly by Vite from `public/assets`, so paths stay
stable in the browser and inside exported PNGs.

## Folders

| Path | What to put here |
| --- | --- |
| `backgrounds/` | Full-bleed 1080 × 1350 JPG/PNG backgrounds. Add an entry to `src/data/backgrounds.ts`. |
| `branding/` | `crest.png`, `sponsor-left.png`, `sponsor-right.png` (transparent PNGs) and `pitch.webp` (transparent WebP). |
| `kits/` | Transparent kit cutouts: `outfield.png`, `goalkeeper.png`, `alternate.png`, `manager.png`. |
| `flags/` | 1:1 country flags named by ISO code (`pk.svg`, `gb-eng.svg`, …), plus `trialist.png`. |
| `people/` | `manager.png` (transparent cutout) and `glove.png` (goalkeeper icon). |

## Replacing artwork

- Keep the crest circular and transparent outside the ring.
- Kit PNGs look best at 450 × 550 or larger with a transparent background; they render 84 px tall on the graphic, so 2× export needs roughly 168 px.
- The pitch image is drawn with its own perspective; keep the transparent
  trapezoid, the 1800 × 1274 aspect ratio and the WebP format (or update the
  path in `src/config/branding.ts` if you swap in a PNG).
- Backgrounds are dimmed by the built-in gradient overlay, so keep the top and
  bottom of the image relatively dark.
- Add new flags as `1x1` SVG files in `flags/`. The roster stores the code
  without the extension.

The MIT-licensed flag SVGs come from
[flag-icons](https://github.com/lipis/flag-icons). Its license is included in
`flags/LICENSE`.
