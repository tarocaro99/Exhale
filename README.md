# Exhale

Clickable web-app prototype of the Exhale design (Vite + React 18 + TypeScript).

## Run it

Requires Node.js and npm.

```sh
npm install
npm run dev      # dev server, exposed on the local network (--host)
npm run build    # type-check (tsc -b) and production build to dist/
npm run preview  # serve the production build (--host)
```

## Open on iPhone

1. Connect the iPhone and the Mac to the same Wi-Fi network.
2. Run `npm run dev`. The terminal prints a `Network:` URL (for example `http://192.168.x.x:5173`).
3. On the iPhone, open that URL in Safari.
4. Tap Share, then Add to Home Screen. The app opens standalone from the home screen.

## Fonts

Commercial fonts are not in the repo. Place these files in `public/fonts/` before running:

- `SpaceGrotesk-Light.otf`, `SpaceGrotesk-Regular.otf`, `SpaceGrotesk-Medium.otf`, `SpaceGrotesk-SemiBold.otf`, `SpaceGrotesk-Bold.otf`
- `NK57Monospace-Regular.otf`, `NK57Monospace-SemiBold.otf`, `NK57Monospace-Bold.otf`
- `UniversLTStd-Light.otf`

NK57 Monospace and Univers LT Std are commercial. They are gitignored (`public/fonts/NK57*`, `public/fonts/Univers*`) and must not be committed to the public repo. `@font-face` rules live in `src/theme/fonts.css`.

## Docs

- `CLAUDE.md`: build spec (source of truth)
- `OPEN_QUESTIONS.md`: open design questions and their defaults
- `FIGMA_EXPORTS_NEEDED.md`: pending Figma exports
