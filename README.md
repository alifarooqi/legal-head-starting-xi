# Legal Head · Starting XI Studio

A local-first, static matchday graphic builder for Legal Head FC. Pick the
opponent and kick-off details, choose a formation, fill the XI and bench, then
download a crisp 1080 × 1350 portrait JPG — or 2160 × 2700 at 2×. PNG is one
click away when you need a lossless file.

Built from the slide 4 layout in `assets/LegalHead_StartingXI_2026_Template.key` and
designed to run entirely in the browser. No backend, database, paid API or
build-time secrets.

![Starting XI preview](docs/preview.jpg)

## Features

- Faithful **1080 × 1350** version of the slide-4 composition: crest, sponsor
  marks, gold STARTING XI title, VS opponent line, meta banner, perspective
  pitch, bench row and vertical MANAGER slot.
- Editable opponent, date, kick-off time and location.
- Five local background choices, four formation presets and 0–7 substitutes.
  Bench slots fill from the left, so a short bench stays grouped instead of
  being stretched across the full width.
- Searchable player dropdowns with duplicate prevention across the XI, bench
  and manager. Used players are labelled with where they already appear.
- Per-player badge presets (`C`, `VC`) or a custom 1–3 character badge that also
  accepts emoji. Badge style is Auto, Gold or Bare: Auto keeps text badges gold
  and drops the fill behind emoji so their own colours show against the dark
  name pill. Kit override (auto, outfield, goalkeeper, alternate, manager) and
  manager photo/kit toggle included.
- Automatic nationality flag and default kit selection; goalkeepers get the
  purple kit and glove icon automatically.
- Local export at **2×** (default) or **1×**, as **JPG** (default, ~1.1 MB at
  2×) or **PNG** (~8.7 MB at 2×), with fonts and images embedded before capture.
- **Share** to WhatsApp or Instagram. On a phone this hands a JPG to the OS
  share sheet, so WhatsApp, Instagram and anything else installed can take it.
  On desktop it downloads the JPG and opens WhatsApp with the caption filled
  in; Instagram is app-only, so the file is downloaded with a prompt instead.
- **Quick add** for anyone not in the squad: name, flag and position, straight
  from the panel or from any player dropdown. Unknown or missing countries fall
  back to the Legal Head Tryouts badge.
- Autosave to `localStorage`, plus lineup JSON export/import for backups and
  moving a lineup between devices. Custom players travel with the lineup.
- Responsive studio UI: preview beside the controls on desktop, stacked on
  mobile, with the player picker and quick-add dialog turning into bottom
  sheets on phones.

## Quick start

Requires Node 20.19+ or 22.12+ (Node 22 LTS recommended).

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build in dist/
npm run preview   # preview the production build
npm run typecheck
```

The project is a standard Vite + React + TypeScript + Tailwind CSS app. All
assets are local, so the app also works from a subdirectory such as a GitHub
Pages project site (`base: './'`).

## Editing the squad

The squad lives in [`src/data/roster.ts`](src/data/roster.ts).

```ts
{
  id: 'ali',                 // stable id used by saved lineups
  name: 'ALI',               // printed on the graphic
  nationality: 'pk',         // flags/pk.svg, gb-eng.svg, or "trialist"
  defaultPositionGroup: 'DEF', // GK, DEF, MID, FWD or MGR
  defaultKit: 'outfield',    // optional override
  photo: 'people/manager.png' // optional; used by the manager photo toggle
}
```

The roster is the 2026-27 squad from the Starting XI Studio responses sheet,
grouped by position. Countries were collected as free text on that sheet, so
`roster.ts` stores ISO codes and the comment block at the top records how each
spelling maps (`Pakistan`/`Pakistani` → `pk`, `Britain`/`UK`/`United Kingdom` →
`gb`, `CHINA` → `cn`, and so on).

A fresh browser opens with an empty graphic — no demo lineup. Use **Add
player** in the Starting XI header, or the add button at the bottom of any
player dropdown, to create someone on the spot. A player added from a dropdown
is assigned to that slot immediately. Quick-add players are stored with the
lineup and listed under **Custom players**, where they can be removed.

Three trialists from the 2025-26 template (Cris, Muaadh, Waqas) are kept with
`active: false`: they never appear in the picker, but older saved lineups that
referenced them still resolve. Delete those lines if you want them gone.

Nationality codes are ISO 3166-1 alpha-2 codes (`pk`, `ar`, `hk`, `kz`, …) or
home-nation codes (`gb-eng`, `gb-sct`, `gb-wls`, `gb-nir`). Add any new flag as
`public/assets/flags/<code>.svg`.

## Customising the graphic

- **Backgrounds:** drop a 1080 × 1350 image in `public/assets/backgrounds/` and
  register it in [`src/data/backgrounds.ts`](src/data/backgrounds.ts).
- **Branding:** replace `crest.png`, `sponsor-left.png`, `sponsor-right.png` or
  `pitch.webp` in `public/assets/branding/`.
- **Kits:** replace the transparent PNGs in `public/assets/kits/`.
- **Formations:** edit the percentage positions in
  [`src/data/formations.ts`](src/data/formations.ts). `x` is 0–100 across the
  pitch and `y` is 0–100 down it; the name pill's bottom edge sits at `y`.
- **Layout:** pixel positions for the 1080 × 1350 canvas are in
  [`src/styles/graphic.css`](src/styles/graphic.css). Keep the canvas size in
  [`src/config/template.ts`](src/config/template.ts) in sync if you change it.

See [`public/assets/README.md`](public/assets/README.md) for asset specs.

## Exporting

The preview is CSS-scaled for the screen, but export captures a separate
unscaled 1080 × 1350 node with [`html-to-image`](https://github.com/bubkoo/html-to-image).
Fonts are self-hosted through Fontsource and explicitly loaded before capture,
and all images are same-origin local assets.

Two controls sit above the download button:

| | Options | Default |
| --- | --- | --- |
| Size | 1× (1080 × 1350) or 2× (2160 × 2700) | 2× |
| Format | JPG (quality 0.90) or PNG (lossless) | JPG |

JPG is the default because the graphic is photographic and lands on WhatsApp
and Instagram, which re-compress uploads anyway: a 2× JPG is about 1.1 MB
against 8.7 MB for the PNG, with text edges and the pitch texture still clean
at 100%. Choose PNG if you want a lossless master to drop back into Keynote or
re-edit later.

### Sharing

The two share buttons sit beside the download button and always share a JPG at
the selected size, with the caption `Legal Head FC · vs OPPONENT · date ·
time · venue`.

- **Phones:** the image goes to the native share sheet (`navigator.share`), so
  you pick WhatsApp, Instagram or any other app. Cancelling shares nothing.
- **Desktops:** browsers cannot reliably share files, so the studio downloads
  the JPG, opens WhatsApp Web/Desktop with the caption pre-filled and leaves
  you to attach the file. Instagram has no web story upload, so the Instagram
  button downloads the JPG with a reminder to add it from the app.
- The graphic is 4:5. Instagram places it on its own story background; pinch to
  fill in the story editor if you want it edge to edge.

## Lineup files

- Autosave key: `legal-head:lineup:v1`.
- JSON files use `version: 1` and contain `match`, `design`, `starters`,
  `subs`, `manager` and `customPlayers`.
- Imported files are normalised: unknown players, kits, backgrounds, badge
  styles and formations fall back safely, and substitute counts are clamped to
  0–7. Files without a `badgeStyle` default to `auto`.
- Badges keep multi-code-point emoji intact (flags, ZWJ sequences, skin tones)
  instead of slicing them to three UTF-16 units.
- Duplicate players in an imported file are flagged in the panel with a
  one-click **Fix** action.

## Deploy free

### GitHub Pages

The deployment workflow is in
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). From a fresh
checkout:

```bash
git init
git add .
git commit -m "Build Starting XI Studio"
git branch -M main
git remote add origin git@github.com:<user>/<repo>.git
git push -u origin main
```

Then in the repository, go to **Settings → Pages** and set **Source** to
**GitHub Actions**. Every push to `main` builds and publishes `dist/`.

`vite.config.ts` uses `base: './'`, so the same build works at a project URL
such as `https://<user>.github.io/<repo>/` or at a custom domain.

### Vercel

1. Import the repository at [vercel.com/new](https://vercel.com/new).
2. Vercel detects Vite. The included `vercel.json` sets the build command and
   output directory if detection is disabled.
3. Deploy. No environment variables are needed.

## Project structure

```
src/
  components/
    ControlPanel.tsx          editor sections and player rows
    PreviewStage.tsx          scaled preview, export controls
    MatchdayGraphic.tsx       1080 × 1350 composition
    SearchablePlayerSelect.tsx
    AddPlayerDialog.tsx       quick-add sheet with flag search
    ErrorBoundary.tsx         crash screen with a reset action
    PlayerOverrides.tsx
    graphic/                  pitch player, bench player, manager, name pill
    ui/Icons.tsx
  config/                     canvas geometry and branding constants
  data/                       roster, formations, backgrounds, countries
  hooks/useElementSize.ts
  state/lineup.ts             reducer, validation, localStorage
  state/players.tsx           roster + custom player lookup context
  styles/                     graphic.css (canvas), app.css (studio)
  utils/                      assets, badge, duplicates, export, JSON files
public/assets/                backgrounds, branding, kits, flags, people
assets/                       original supplied template and source artwork
docs/preview.jpg              README preview
```

## Notes

- `assets/` is the original supplied material (including the Keynote template)
  and is not used at runtime. It is kept local and gitignored; the app reads
  only from `public/assets/`.
- Sponsor marks, crest and kit artwork belong to Legal Head FC.
- Flag SVGs are MIT-licensed from `flag-icons`; its license is in
  `public/assets/flags/LICENSE`.
- Fonts: Anton, Barlow Condensed and Inter via Fontsource.
