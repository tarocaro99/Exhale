# Screen-builder guide (read fully before editing)

Project root: `/Users/Caroline/Downloads/exhale-build-spec` — Vite + React 18 + TS. Run `npx tsc --noEmit -p .` before reporting.

## Design source (Figma MCP is unavailable)
- `exhale-assets/frames/<node>_<name>.png` — **1× flattened renders of each Figma frame. 1 px = 1 pt.** This is the visual target and the source for every measurement.
- Measure, don't eyeball: use Python + PIL (`python3`, PIL is installed) to find bounding boxes of text/shapes, sample colours (`im.getpixel`), and crop+upscale regions (`resize(..., Image.NEAREST)`) so you can Read them as images. Positions must land within ±2 pt.
- Copy text comes from `src/data/mock.ts` (verbatim spec copy). If a string you need isn't there, add it to the *bottom* of mock.ts in a new `export const <screen>Extra = {...}` block, typed exactly as in the frame — don't edit existing entries.
- Map sampled colours to the nearest token in `src/theme/tokens.css` (they're from Figma). Only hardcode if no token is within a few RGB steps, and comment it.
- Fonts: Space Grotesk (UI), NK57 Monospace (numbers/axes/time), Univers LT Std 45 Light (body/captions). Use `<Text variant>` classes from `src/theme/typography.css`; inline `font:` only when the frame needs a size/weight the scale lacks.
- **NEVER** use a frame PNG (or a crop of one) as an image in the app.

## Assets that are NOT available yet
Icons and raster backgrounds haven't been exported. Use the registries — don't draw substitutes:
- `<Icon name=... width height />` from `src/components/Icon.tsx` (renders a dashed placeholder box at the given size). Measure the icon's box from the frame.
- `<Backdrop name=... />` from `src/components/Backdrop.tsx` for texture / blobs / planet / ellipse layers.
Simple *geometric* UI drawn in the design as plain shapes (rings, dots, bars, progress arcs, chart dots, chips, pills, the toggle) IS built in CSS/SVG — that's UI, not an exported asset.

## Shell & coordinates
- `<Screen>` (`src/components/Screen.tsx`) gives background layer, vertical scroll, fixed PageDots + TabBar. Its scroll content starts at frame y=58 (below status bar). So an element at frame y=Y sits at Y−58 inside Screen children.
- `<Header>` occupies frame y=58–110 (52 tall) and the subtitle starts at y=110. Already measured — don't change it.
- TabBar (y=790–874) and PageDots (y≈769–777) are fixed overlays — don't render them in content.
- Tall frames (e.g. 1645) are the full scroll length. The last content block should sit so that, scrolled to the end, it lands where the frame shows it relative to the PageDots.
- Prefer flex layout with measured margins/gaps; absolute positioning is fine inside a card/visual where the design is free-form.

## Shared components (APIs are fixed — never change props/exports)
`primitives.tsx` (View/Text/Pressable/StyleSheet), `Header`, `Screen`, `TabBar`, `PageDots`, `SegmentedControl`, `PrimaryButton`, `TextField`, `Toggle`, `StatTile`, `PodAvatar`, `MemberRow`, `Sheet`, `Pager` (+`PageScroll`), `Backdrop`, `Icon`, `common.tsx` (SectionLabel, BackLink, Card, ToastHost, IOSDialog).
Your brief says which component *internals* you own. You may change their visuals (keep props/exports identical). Never edit a component you don't own — if it can't express the design, say so in your report.
State: `useApp` from `src/store/app.ts`. Navigation: `useNav()` from `src/navigation/useNav.ts` (`push`, `back`, `tab`, `silent`, `reset`).

## iOS rules (only allowed deviations, CLAUDE.md §7)
44 pt hit areas without changing visual size (`hitSlop44` / `.hit44`), pressed states (Pressable does it), inputs via TextField (no-zoom trick), animate only transform/opacity, respect `useReducedMotion()`.

## Report
Files changed · anything you couldn't match (with measured vs built values) · missing assets (icon/backdrop names + their measured boxes) · open questions. Short.
