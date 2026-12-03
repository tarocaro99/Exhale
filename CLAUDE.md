# Exhale — Build Spec for Claude Code

> Read all of this before you write any code. This is the single source of truth for turning the approved Exhale Figma design into a working, clickable web-app prototype.

---

## 0. Ground rules

1. **The design is approved and locked.** Build it exactly as designed: graphics, fonts, colors, copy, spacing, layering, glow and blur effects. Do **not** redesign, restyle, simplify, "modernize", or rewrite copy.
2. **There is one exception: iOS standards.** You may change only what is needed to behave like a proper iOS app (safe areas, hit targets, native gestures, sheets, keyboard handling, status bar). Section 7 lists every permitted change. Anything that isn't listed there doesn't change.
3. **Source scope: only the `final prototype` page** of the Figma file. Ignore the `Wireframes — v1` page completely. It is outdated.
   - File: `https://www.figma.com/design/gtSghzMQQu7aQfgXJdyzJL/` (fileKey `gtSghzMQQu7aQfgXJdyzJL`)
   - Page: `final prototype` (node `231:17`)
4. **When something is ambiguous, don't invent it.** Pick the most literal reading of the design, leave a `// TODO(design):` comment, and add it to `OPEN_QUESTIONS.md` at the repo root. Section 10 already lists the known open questions.
5. The `reference/` folder next to this file holds low-res screenshots of the Figma frames. Use them as a **layout sanity check only**. Never ship them as assets. Measurements, colors, and assets come from Figma (Section 9).

---

## 0.5 How the work is split across models (mandatory)

The main session runs **Opus**, and **Opus is the architect**. It plans, makes decisions, writes the shared foundations, and reviews. It does **not** grind through repetitive implementation itself. Hand execution to smaller models through the subagents in `.claude/agents/` to save tokens, without lowering the quality bar.

| Role | Model | Owns |
|---|---|---|
| **Architect** (main session) | Opus | Reading this spec; breaking work into tasks; app architecture, routing, store, and motion system; `tokens.css` / `tokens.ts`; shared component **APIs**; the Home orb and other hard visual/animation pieces; resolving ambiguities; final review and sign-off |
| **`screen-builder`** | Sonnet | Building individual screens and shared component internals from a written brief plus Figma node IDs. One screen or component per task. |
| **`qa-verifier`** | Sonnet | Comparing a finished screen against Figma and the `reference/` image; reporting mismatches as a short list, without fixing them |
| **`asset-wrangler`** | Haiku | Mechanical work: downloading and renaming exported assets, converting to WebP, writing `@font-face`, typing mock data from Section 6 into `data/mock.ts`, PWA manifest and icons, `README`, `OPEN_QUESTIONS.md` upkeep |

**Rules for the architect:**

1. **Foundations first, done by you:** tokens, typography, shared component interfaces (props and types), router, store, and `DeviceFrame`. Subagents build on top of these and must not redefine them.
2. **Delegate with tight briefs.** Each brief includes:
   - the exact files to create or edit
   - the Figma node ID(s) and the relevant Section 6 excerpt, pasted in so the subagent doesn't have to re-read the whole spec
   - which tokens and components to use
   - the acceptance criteria
   Subagents start cold, so give them only what they need.
3. **Run independent tasks in parallel.** For example, the Stats, Profile, and Settings screens can be built at the same time once the foundations exist.
4. **Spend Opus tokens only on judgment:** architecture, tricky visuals and motion, cross-screen consistency, and fixing what `qa-verifier` flags if a `screen-builder` retry fails. Don't re-read files a subagent just wrote unless QA flags them.
5. **Escalate rather than compromise.** If a subagent's output doesn't match Figma after one retry, the architect fixes it directly. "Cheaper" never means "close enough." The Definition of Done (Section 12) applies to every file, whoever wrote it.
6. **Figma MCP calls are scarce** (see Section 9). Only the architect calls Figma, once per unique screen, and saves each result to `docs/figma/<node-id>.md` (code + values + asset list). Subagents read those saved files instead of calling Figma themselves.

---

## 1. What we're building

**Exhale** (also called DVS / Dead Vape Society) is a dark-mode iOS companion app for people tracking and cutting down their vaping. A hardware module (the "DVS module") logs puffs, and the app shows calm and usage stats, a streak-based social "pods" feature where friends see each other's progress, and a profile with a "tone dial" for how the app talks to you on hard days.

**Deliverable:** a runnable web app that people can open on an iPhone, ideally added to the Home Screen, and click through end to end. It should feel like a native iOS app. All data is mocked: no backend, no real auth, no real Bluetooth. Every screen in the `final prototype` page must be reachable, and every visible control must do something sensible, even if that's only a state change.

---

## 2. Tech stack

The client asked for "React Native guidelines" because it's an Apple web app. Read that as: **iOS-native behavior and conventions, delivered as a web app.**

- **Vite + React 18 + TypeScript** (matches the existing DVS Prototyping project setup)
- **PWA / Apple web app:** `manifest.webmanifest`, `apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style=black-translucent`, apple-touch-icon, `viewport-fit=cover`
- **Routing:** `react-router-dom` with a native-style stack: push and pop transitions, iOS swipe-from-left-edge to go back
- **Gestures and motion:** `framer-motion` for page swipes, sheets, and springs. Use iOS-like springs (stiffness ~300, damping ~30) unless Figma says otherwise.
- **Styling:** CSS Modules or vanilla-extract, with design tokens as CSS custom properties (Section 4). No Tailwind defaults that override token values.
- **State:** Zustand (or React context) for mock app state such as sharing toggles, tone dial, selected pod, and auth.
- Write components in a **React Native–style** way (`View`/`Text`-like primitives, Flexbox layout, StyleSheet-like objects). That way the code ports cleanly to React Native / Expo later. React Native Web is **not** required.

### Viewport and device frame

- The design canvas is **iPhone 17: 402 × 874 pt**. Build at 1 CSS px = 1 pt.
- **On a phone:** fill the screen and respect `env(safe-area-inset-*)`.
- **On desktop:** center the app in a 402 × 874 device frame with rounded corners (~55px radius) on a `#000` page background, so it can be demoed in a browser.

---

## 3. Screen inventory (final prototype page only)

| # | Route | Figma frame name | Node ID | Size (W×H) | Ref image |
|---|---|---|---|---|---|
| 1 | `/login` | iPhone 17 - 35 | `231:4626` | 402×874 | 01-login |
| 2 | `/signup` | iPhone 17 - 37 | `231:4705` | 402×931 | 02-signup |
| 3 | `/home` | HOME (dark mode) | `231:2920` | 402×874 | 03-home |
| 4 | `/stats/day` | STATS - day (dm) | `231:3018` | 402×1645 (scrolls) | 04-stats-day |
| 5 | `/stats/week` | STATS - week (dm) | `231:3387` | 402×964 | 05-stats-week |
| 6 | `/stats/month` | STATS - month (dm) | `231:3660` | 402×1265 (scrolls) | 06-stats-month |
| 7 | `/pods` (pod 1) | PODS#1 | `231:3916` | 402×874 | 07-pods-1-blue |
| 8 | `/pods` (pod 2) | PODS#2 | `231:3986` | 402×874 | 08-pods-2-green |
| 9 | `/pods` (pod 3) | PODS#3 | `231:4056` | 402×874 | — |
| 10 | `/pods` (pod 4) | PODS#4 | `231:4131` | 402×874 | — |
| 11 | `/pods/1` sharing ON | PS#1 | `231:4963` | 402×954 | — |
| 12 | `/pods/1` sharing OFF | PS#1 OFF | `231:4793` | 402×954 | 09-pod-status-1-sharing-off |
| 13 | `/pods/2` ON | PS#2 | `231:5808` | 402×954 | 10-pod-status-2 |
| 14 | `/pods/2` OFF | PS#2 OFF | `231:5102` | 402×954 | — |
| 15 | `/pods/3` ON | PS#3 | `231:5947` | 402×1036 | — |
| 16 | `/pods/3` OFF | PS#3 OFF | `231:5252` | 402×1036 | — |
| 17 | `/pods/4` ON, collapsed | PS#4 | `231:6102` | 402×1036 | 11-pod-status-4-collapsed |
| 18 | `/pods/4` ON, expanded | PS#4: extend | `231:6266` | 402×1248 | — |
| 19 | `/pods/4` OFF, collapsed | PS#4 OFF | `231:5635` | 402×1036 | — |
| 20 | `/pods/4` OFF, expanded | PS#4 OFF: extend | `231:5418` | 402×1382 | — |
| 21 | sheet over Pod Status | sharing pods | `231:4943` | 402×496 | 12-sharing-settings-sheet |
| 22 | `/profile` | PROFILE | `231:4226` | 402×964 | 13-profile |
| 23 | `/profile/edit-name` | PROFILE - change user/display name | `231:4440` | 402×964 | 14-edit-name |
| 24 | `/settings` | PROFILE – SETTINGS 2.0 | `231:6472` | 402×1204 | 15-settings |
| 25 | `/settings/password` | PROFILE - change password | `231:6682` | 402×964 | — |
| — | component | PodAvatar | `231:3981` | 40×40 | — |

**Important:** the ON/OFF and collapsed/expanded frames are **states of one screen**, not separate screens. Build one `PodStatusScreen` component driven by `{ podId, autoShare, expanded }`. Build one `PodsScreen` with 4 swipeable pages. Build one `StatsScreen` with 3 swipeable ranges.

---

## 4. Design tokens

All values below were pulled from the Figma file. Put them in `src/theme/tokens.css` (CSS variables) and mirror them in `src/theme/tokens.ts`.

### 4.1 Colors

**Base surfaces**

| Token | Value | Use |
|---|---|---|
| `--bg` | `#121212` | Every screen background |
| `--bg-overlay` | `#121212` @ 80% | "dark overlay" layer over the texture background on stats and profile screens |
| `--surface-1` | `#1A1A1A` | Card fills, dark streak numbers |
| `--surface-2` | `#23262E` | Pills, "not shared yet" chip |
| `--surface-3` | `#2E2E2E` | Selected segment text, light buttons |
| `--glass` | `#AEAEAE` @ 21% | Frosted chips and buttons |
| `--scrim` | `#000000` @ 40% | Sheet scrim |

**Text**

| Token | Value |
|---|---|
| `--text` | `#FFFFFF` |
| `--text-80` / `--text-75` / `--text-70` / `--text-50` | `#FFFFFF` at 80 / 75 / 70 / 50% |
| `--sage` | `#D6EABD` — primary text on stats and profile (also used at 80 / 70 / 60 / 36%) |
| `--mint` | `#EAFFD0` — input placeholders (@ 80%) |
| `--muted` | `#9A9A9A` — rank numbers, "day streak" |
| `--muted-2` | `#8A8A8A` — tiny stat labels |
| `--sheet-text` | `#EEF2F8` (titles), `#8A93A6` (descriptions) — sharing sheet |
| `--lilac-text` | `#ECE8F8` — monthly goal numbers |

**Brand and accents**

| Token | Value | Notes |
|---|---|---|
| `--lime` | `#ABEE00` | Positive deltas ("↓ 18% vs last month"), glows |
| `--green` | `#7AD406` | "You" accent, EDGE, Daily Calm ring |
| `--green-deep` | `#49B90C` | Streak and skipped numbers, progress |
| `--green-dark` | `#3F7D2E` | "on track" chip text |
| `--green-pale` | `#DDFFD4` | |
| `--coral` | `#FF5F41` | NUDGE, member accent |
| `--orange` | `#E9702F` | "calm" chip, Overnight, heat |
| `--amber` | `#F0A03E` | Heatmap dots |
| `--gold` | `#F4C96B` | Sessions number |
| `--yellow` | `#FFDD1A` | Member accent |
| `--cream` | `#FEFFCC` | |
| `--peach` | `#FFE2A1` | |
| `--red` | `#FF3C3C` / `#E23B36` | Heatmap max |
| `--pink` | `#FF74BE` | Profile avatar initials, @handle, member accent |
| `--blue` | `#6694FF` | "quiet today", member accent |
| `--sky` | `#66C2FF` | Exhaled / streak stat (pod 1) |
| `--cyan` | `#66D6FF` | |
| `--teal` | `#09836B` | |
| `--purple` | `#5F3091` | |
| `--off-white` | `#EFEFEF` | |

**Pod themes.** Each pod page has its own planet glow and accent:

| Pod | Theme | Key gradient stops (radial, center → edge) |
|---|---|---|
| 1 | Blue | `#66C2FF → #345EC0 → #002179 → #337CBC → #66D6FF → #33729A → #173C63 → #000F36` |
| 2 | Green | `#EAFFD0 → #49B90C → #295D0D → #7AD406 → #EAFFD0 → #49B90C → #294A18 → #153006` |
| 3 | Orange / ember | `#FFE2A1 → #E23B36 → #E9702F → #F0A03E → #FFE1A1 → #F0A03E → #E9702F → #E23B36 → #821703` (verify against `231:4056`) |
| 4 | Pink | `#EFEFEF → #D62480 → #FF74BE → #FF9FD2 → #EFEFEF → #FF9FD2 → #D62480 → #BE0065 → #690639` |

Copy the exact gradient stops, positions, and opacities for every layer from Figma with `get_design_context`. The list above is for orientation.

**Other gradients in the design:**

- **Tone dial track:** linear `#7AD406 → #FFDD1A → #FF5F41`
- **Heatmap legend ("less → more"):** linear `#121212 → #4A505E → #978E7B → #FFE2A1 → #F8C474 → #F0A03E → #EC8736 → #E9702F → #E65832 → #E23B36 → #D61E19`
- **Daily Calm ring:** radial `#FFFFFF 0% → #7AD406 70% → #49B90C 100%`
- **Login and signup backdrop:** multi-color iridescent radial blobs (green, red, yellow, blue) with large layer blurs

### 4.2 Typography

Three families. **Font files are required.** Put them in `public/fonts/` and load them with `@font-face`.

| Family | Weights used | Role | License / source |
|---|---|---|---|
| **Space Grotesk** | Light 300, Regular 400, Medium 500, SemiBold 600, Bold 700 | Primary UI: titles, labels, numbers | Free (Google Fonts). Self-host it. |
| **NK57 Monospace** | Regular, SemiBold, Bold | Status-bar time, chart axes, goal numbers | Commercial (Typodermic). **The client must supply the font files.** |
| **Univers LT Std** | 45 Light | Body copy, helper text, list metadata | Commercial (Linotype). **The client must supply the font files.** |

If NK57 or Univers files are missing at build time, use fallbacks **only temporarily**: NK57 → `"JetBrains Mono", ui-monospace`; Univers 45 Light → `"Helvetica Neue" 300, system-ui`. Note this in `OPEN_QUESTIONS.md`. Don't silently ship fallbacks.

Default line-height is **135%** where Figma sets it; otherwise `normal`. Letter-spacing is in % of font size (`ls 2%` → `letter-spacing: 0.02em`).

**Type scale (token → spec):**

| Token | Family / weight | Size | Line height | Tracking | Example |
|---|---|---|---|---|---|
| `display-xl` | Space Grotesk Bold | 46 | 135% | 0 | "78%", "380" |
| `display-l` | Space Grotesk SemiBold | 38 | 135% | 0 | "YO" avatar |
| `logo` | Space Grotesk SemiBold | 34 | 135% | 1% | "exhale" |
| `title-xl` | Space Grotesk Bold | 24 | 135% | 0 | "Your Name" |
| `stat` | Space Grotesk SemiBold | 24 | 135% / auto | 0 | Stat numbers, streak counts |
| `title` | Space Grotesk SemiBold | 20 | 135% | 0 | Screen titles ("Pods", "Settings") |
| `subtitle` | Space Grotesk Regular | 16 | 135% | 1% | Header subline |
| `section` | Space Grotesk Medium | 16 | 135% | 2% | "TONE DIAL", "ACCOUNT", "DEVICES", "VIEW USAGE" |
| `row-title` | Space Grotesk SemiBold | 16 | 135% | 0–2% | Settings rows |
| `name` | Space Grotesk Bold | 16 | auto | 0 | Pod member names |
| `btn` | Space Grotesk SemiBold/Bold | 15 | 135% | 1–3% | Primary buttons |
| `segment` | Space Grotesk SemiBold (active) / Regular (inactive) | 13 | 135% | 2% | DAY / WEEK / MONTH |
| `label` | Space Grotesk Regular | 11 | 135% | 3% | "CALM SCORE", "SESSIONS" |
| `body` | Univers 45 Light | 13 | auto / 135% | 0 | Descriptions |
| `caption` | Univers 45 Light | 11 | auto | 0 | Helper text, chips |
| `micro` | Univers 45 Light / Space Grotesk Regular | 8 | 135% | 0–1% | "sessions", "TODAY" under stat tiles |
| `mono-time` | NK57 SemiBold | 14 | 135% | 0 | Status bar "11:11" |
| `mono-axis` | NK57 Regular | 11–12 | auto | 0 | "12a", "M T W", "380/460" |
| `mono-big` | NK57 Bold | 24 | auto | 0 | "68%" goal ring |

### 4.3 Radii, strokes, effects

- **Radii in use:** 3, 4, 10, 12, 14, 16, 20 (cards and inputs), 30, 50, 70 (pill segmented controls and big buttons), 320 (circles)
- **Strokes:** mostly `#FFFFFF` at 0.4 / 0.5 / 1 / 1.5 / 2 / 3 / 4px. Card outlines use the member's accent color at 1–2px. Inputs use 1px `#FFFFFF` @ 90% or `#E6E6E6`.
- **Glow (signature look):** `DROP_SHADOW` with white `#FFFFFF`, 0 offset, blur 4–10, spread 0.5–1. Implement as `box-shadow: 0 0 7px #fff` or `filter: drop-shadow(...)`. Pod cards glow in their accent color.
- **Layer blurs:** 4, 6, 8, 10, 20, 30, 50, 60, 100, 150, 200 → `filter: blur(Npx)` on the blob layers. Large blurs are expensive on iOS Safari. See Section 8.
- **Shader / grain textures:** the background frames use Figma **SHADER** effects, which CSS cannot reproduce. **Export these backgrounds as raster images** (Section 9) instead of trying to recreate them.

---

## 5. Shared components

Build these once and reuse them everywhere.

1. **`StatusBar`** (`231:3001`, 402×58). Shows time "11:11" in NK57 SemiBold 14, plus signal, wifi, and battery glyphs. **Render it only in the desktop device frame.** On a real iPhone, hide it and let iOS draw the real status bar (`black-translucent`).
2. **`Header`** (`231:3007`, 402×52, y=58):
   - Left: the Exhale logo mark (4 stacked rounded rects, 14×40, group `231:3008`). Export it as SVG.
   - Title: Space Grotesk SemiBold 20 white, at x=43.
   - Right: a 40×40 circular glass button containing either the **menu (≡)** icon (Home, Stats, Pods, Settings) or the **gear** icon (Profile, Edit name, Change password, Pod Status). The menu icon is an image fill on `231:3015`; export it.
   - Below the header: the subtitle "Tagline" at y=110, x=43, Space Grotesk Regular 16 white, max width 288.
3. **`TabBar`** (`231:2968`, 402×84, bottom-pinned). Three tabs: **Home** (house outline), **Pods** (two-figures icon, group `231:2972`), **Profile** (head silhouette). There's a thin top divider line. The active tab is marked in Figma via the `Tab/HOME-active` frame; check the active styling per screen in Figma. Export all three icons as SVG.
4. **`PageDots`**: the carousel indicator above the tab bar (filled = active, outline = inactive). 3 dots on Stats, 4 on Pods / Pod Status.
5. **`SegmentedControl`** (`RangeControl`, 360×50): a pill with a 1px white stroke and a filled selected segment. Options are DAY / WEEK / MONTH. Animate the selection thumb.
6. **`GlassButton` / `PrimaryButton`**: pill buttons with a white stroke and glow (e.g., "LOG IN", "CREATE ACCOUNT", "PAIR NEW DEVICE", "Done", "Change Password").
7. **`TextField`**: rounded 20 radius, 1px light stroke, transparent fill, placeholder in Space Grotesk Regular 11 `#EAFFD0` @ 80%.
8. **`Toggle`**: an iOS-style switch. Figma component `Toggle` with states `On` / `Off`, green-to-cyan gradient `#49B90C → #5ACA9C → #66D6FF → #6694FF` when on. It must animate like `UISwitch`.
9. **`StatTile`**: a rounded card (radius ~14–20) with a 1px `--sage` stroke, a big number, and a small label. Used in StatGrid 2×2 and in the month 3-up row.
10. **`PodAvatar`** (`231:3981`, 40×40): a circular ring in the member's accent color with a small face (two 3px dots and a 12px line), glowing.
11. **`MemberRow`** (Pod Status leaderboard): rank number, initials avatar (circle, Space Grotesk Bold 12), name in accent color, status chips ("on track" / "calm" / "quiet today" / "not shared yet" / "resetting"), and a streak number plus "day streak" on the right. The card stroke and glow use the member's accent.
12. **`Sheet`**: an iOS bottom sheet with a grabber, used for Sharing settings.

---

## 6. Screen-by-screen spec

Use the exact copy below, including curly quotes, em dashes, and the "·" separators. Coordinates are in pt relative to the screen frame (y, x).

### 6.1 Log in — `231:4626`

- Iridescent blurred backdrop (export as image) over `#121212`
- "exhale" + logo mark, centered at y≈159 (Space Grotesk SemiBold 34)
- "BREATHE TOGETHER" (Space Grotesk Regular 11, tracked), centered at y≈222
- Segmented pill at y≈280: **LOG IN** (selected, light fill, text `#2E2E2E`) | **SIGN UP**. Tapping SIGN UP → `/signup`.
- "● WELCOME BACK" section label (Space Grotesk Medium 16)
- Fields: `username or email ` and `password` (secure entry)
- Primary button **LOG IN** (light fill `#D6EABD`-ish, text `#2E2E2E`, Space Grotesk SemiBold 15) → `/home`
- Footer text: `don't have an account?  sign up`. The "sign up" part → `/signup`.

### 6.2 Sign up — `231:4705`

- Same top section, with the **SIGN UP** segment selected
- "● Create Account"; fields `username or email `, `password`, `confirm password*`
- "● Your Username"; caption `AUTO-GENERATED · CHANGE ANYTIME IN PROFILE` (`#EAFFD0`)
- A read-only light pill showing `@sorensick20` (Space Grotesk SemiBold 14, `#2E2E2E`) with a dot on the right
- Outlined glow button **CREATE ACCOUNT** (text `#EAFFD0`) → `/home`
- Frame is 931 tall, so it scrolls on smaller phones

### 6.3 Home — `231:2920`

- Header title: `Good evening, Soren`. Subtitle: `Take a deep breath—you got this!`
- **Centerpiece:** a glowing blurred "DVS device" silhouette (a tall rounded capsule built from blurred colored rects in red, orange, green, and yellow) with a **concentric-ring orb** in the center (group `231:2992`, 191×191: multiple white stroked ellipses, some dashed, with glow). The surrounding blurred blobs are groups 5–8 inside `Frame 1` (`231:2921`).
  - **Motion:** the design calls for an animated, "breathing" organic feel. Animate the orb rings with a slow scale/opacity pulse (inhale 4s / exhale 4s) and let the blobs drift slightly. Respect `prefers-reduced-motion`.
- Below the orb: **VIEW USAGE** (Space Grotesk Medium 16, y=548) and `one step closer⏎to your goal` (Space Grotesk Light 13). Tapping the orb or VIEW USAGE → `/stats/day`.
- TabBar with Home active

### 6.4 Stats — Day — `231:3018` (scrolls)

- Texture background with dark overlay
- Header: `What your stats say today`. Subtitle: `Looks like you’ve taken 5% fewer puffs compared to last week!`
- **Daily Calm ring** (~210pt): a thick green progress arc (`--green`) with a white dashed inner circle. Center shows `78%` (display-xl, `--sage`) and `DAILY CALM` (label, `--sage`). Animate the arc from 0 to 78% on mount.
- SegmentedControl: **DAY** active
- **Card "TODAY · by the hour"** ("TODAY" Medium, "· by the hour" Light): a heatmap of dots, rows `12a`, `6a`, `12p`, `6p` (NK57 12) × 6 columns. Dot size and color scale from tiny gray through amber and orange to big red, per Figma. Legend: `less` [gradient bar] `more`.
- **Card "ACTIVITY · time of day"**: a dot-column histogram (stacked sage dots), x labels `morning`, `afternoon`, `evening`, `overnight`
- **StatGrid 2×2:** `78%` CALM SCORE · `6` SESSIONS · `48`m EXHALED · `12` STREAK
- PageDots (3, first active) + TabBar

### 6.5 Stats — Week — `231:3387`

- Header: `What your stats say this week`. Subtitle: `Lighter than last week, and the weekend barely counted`
- SegmentedControl: **WEEK** active
- **Card "THIS WEEK · by day"**: dot-column bars for M T W T F S S (colored dots, intensity yellow → orange → red toward the top). A vertical side scale on the right with `+` / `-` zoom buttons (NK57 16). `+`/`-` should zoom the chart scale.
- **StatGrid:** `81%` AVG CALM · `31` SESSIONS · `4.6`h EXHALED · `12` STREAK
- PageDots (2nd active)

### 6.6 Stats — Month — `231:3660` (scrolls)

- Header: `Your monthly stats`. Subtitle: `You're down 18% from last month, your calmest stretch yet!`
- SegmentedControl: **MONTH** active
- **Summary card:** `380` (display-xl) + `puffs this month` + `↓ 18% vs last month` (`--lime`)
- **MONTHLY GOALS:** a ring with `68%` (NK57 Bold 24) and `of goal`. Two progress bars: `Puffs` `380/460` and `Clean days` `12/15` (green bars).
- **BY WEEK:** horizontal bars W1–W5 (red → orange → amber → yellow gradient by week, per Figma)
- **BY TIME OF DAY:** line chart with legend `Morning`, `Afternoon`, `Evening`, `Overnight` (Overnight in `--orange`)
- **BEST STREAK:** `28` (`--green-deep`) `days clean` + a row of orange dots
- **3-up tiles:** `128` SESSIONS · `18` SKIPPED (green) · `76%` AVG CALM (green)
- PageDots (3rd active)

**Stats navigation:** horizontal swipe between Day ↔ Week ↔ Month, kept in sync with the segmented control and PageDots. Each range scrolls vertically on its own.

### 6.7 Pods — `231:3916` / `231:3986` / `231:4056` / `231:4131`

- Header: `Pods`. Subtitle: `See what your friends are up to`
- Background: dark halftone dot-grid texture (`Group 27 > Frame 4/5`, has a shader, so export it) fading into a huge glowing **planet arc** at the bottom (`Group 26`: 800×800 + 473×473 ellipses, radial gradient in the pod's theme color, heavy blur)
- **PodAvatars** float above the planet. Their positions differ per pod; copy them exactly from each frame. Each has a gentle idle bob/float (organic "pod bubble" feel), staggered.
- 4 swipeable pages (pod 1 blue, 2 green, 3 orange, 4 pink). PageDots (4) show which one is active.
- Tapping the planet or any avatar → that pod's **Pod Status** (`/pods/:id`)

### 6.8 Pod Status — PS#1–PS#4 (+ OFF / extend states)

**Header:** `Pods Status` (title at x=54). Subtitle: `Your pod’s progress, side by side` (Space Grotesk Light 14, white @ 70%). Gear button → opens the **Sharing settings** sheet. This is the one interaction already prototyped in Figma: slide in from the top, 300ms. On iOS, present it as a bottom sheet (see 7).

**Auto-sharing OFF banner** (only when `autoShare === false`): a blue-bordered glass card with a lock icon and the following content:
- `Auto-sharing is off` (Space Grotesk Bold 14)
- `Your pod sees “quiet today” instead of today’s stats. ` / `Share once to show today only.` (Space Grotesk Regular 12, white @ 80%)
- Blue filled button: `Share today's progress` (Space Grotesk Bold 15). Tapping it shares today once. The "You" row stops showing "not shared yet" and shows chips, and a toast/haptic confirms. The banner stays, since auto-share is still off. Flag this behavior in OPEN_QUESTIONS.

**"YOUR STATS · what your pod can see":** 4 rounded-square tiles in a row. Each pod has its own colors per Figma:
- `TODAY` tile (three-dot icon, green glow)
- `6` sessions
- `48`m exhaled
- `12` streak

**"THIS WEEK · by streak"** + `N in pod` on the right. A leaderboard of MemberRows sorted by streak. Data per pod (rank. initials · name — chips — streak):

- **Pod 1 (4 in pod):** 1. MK Maya (coral) on track·calm 18 · 2. YO You (green) not shared yet 12 · 3. JR Jordan (pink) on track·calm 9 · 4. SP Sam (blue) quiet today 6
- **Pod 2 (4 in pod):** 1. YO You (pink) not shared yet 12 · 2. TV Tara (blue) on track·calm 11 · 3. DM Devon (green) quiet today 5 · 4. LL Liv (yellow) quiet today 3
- **Pod 3 (5 in pod):** 1. RT Ria (green) on track·calm 23 · 2. PP Peter (pink) on track·calm 17 · 3. YO You (yellow) not shared yet 12 · 4. MJ Mary (blue) resetting 3 · 5. CC Cayden (coral) resetting 3
- **Pod 4 (9 in pod):** 1. KZ Kara (blue) 34 · 2. FG Frankie (coral) 25 · 3. KC Kallie (yellow) 18 · 4. YO You (coral) not shared yet 12 · 5. JL Joyce (green) 10 · *(expanded only)* 6. TT Tamara (pink) resetting 2 · 7. LY Lee (blue) quiet today 9 · 8. DM Mina (green) quiet today 5 · 9. RT Rissa (blue) quiet today 5. Rows 1–5 show on track·calm.

Pod 4 is collapsed by default: show 5 rows, then `Tap to show more` (Univers 14, white @ 80%) and swipe-chevron icons. When expanded, show all 9 rows and a `Hide` control at the bottom. Animate the height.

"Quiet today" rows are visually dimmed, as in Figma (lower-opacity card and number).

**Footer:** `Ranked by streak. Can't be climbed just by using more. ⏎Down days show as "quiet today."` (Univers 13, white @ 75–80%)

The background planet glow (`status eciipse`, 850×904) sits behind the list, in the pod's theme color. PageDots (4) + TabBar with Pods active. Swiping horizontally on Pod Status moves to the neighboring pod's status.

### 6.9 Sharing settings sheet — `231:4943`

- Grabber at the top
- Title: `Sharing settings` (Space Grotesk SemiBold 20). Description: `Controls how your row appears to the pod.` (`#8A93A6`)
- Three toggle rows. All default ON in the design; when one changes, the UI updates:
  1. `Auto-share progress` — `Off: your pod sees "paused" until you share.` Bound to `autoShare` (switches PS#n ↔ PS#n OFF).
  2. `Show my real name` — `Off shows initials only. Small pods still guess.`
  3. `Show raw numbers` — `Off shows "on track / calm" instead of %.`
- Outlined button: **Done** → dismisses the sheet
- Swipe down or tap the scrim to dismiss

### 6.10 Profile — `231:4226`

- Header: `Profile`, gear button → `/settings`
- Large rounded-square avatar (pink glowing gradient border) with `YO` (Space Grotesk SemiBold 38, `--pink`)
- `Your Name` (Space Grotesk Bold 24) / `@sorensick20  ·  deep diver` (Univers 13, `--pink`)
- Stat row: `12` STREAK · `1.2k` MINUTES · `3` PODS
- **● TONE DIAL** card: `Choose how you want to be talked to on tough days`. Labels `EDGE` (green, left) and `NUDGE` (coral, right). A gradient track with a draggable gold knob. Under the track: `gentle` (left) and `firm` (right). Must be draggable, snap optional, value persisted in state.
- **● ACCOUNT** card row: `YO` mini avatar + `Soren` + `Your Name  ›` → `/profile/edit-name`
- PageDots + TabBar with Profile active

### 6.11 Edit username / display name — `231:4440`

- Header `Profile` + gear; back link `‹ Back` (in Figma the glyph is `›` rotated; render it as an iOS back chevron)
- **● Edit Username** — `Heads up: your username is part of your account address, so changing it changes your address too`. Field placeholder: `username`.
- **● Display Name** — `The name pod members see by default. Make it anything you want. Switch display or real name in settings.` Field placeholder: `display name`.
- Bottom outlined button **Done** → save to state, pop back

### 6.12 Settings — `231:6472` (scrolls)

- Header: `Settings` (menu icon). `‹ Back`.
- Rows (rounded outlined cards, 1px stroke):
  - [clock icon] `Daily trigger time` — `8:00 PM  ›` → open an iOS-style time picker (wheel) and update the value
  - [pods icon] `Friends & pods` — `4  ›` → `/pods`
  - `Notifications` — Toggle (ON). Prototyped in Figma.
  - `Password` — `********  ›` → `/settings/password`
  - `Log out` — `›` → confirm with an iOS action sheet, then → `/login`
- **● DEVICES**: `PAIR A DVS MODULE TO TRACK PUFFS AUTOMATICALLY  ·  MULTIPLE DEVICES SYNC INTO ONE FEED`, then `no devices paired yet`
- Glow button **PAIR NEW DEVICE**. Try Web Bluetooth (`navigator.bluetooth`). iOS Safari doesn't support it, so on unsupported browsers show a friendly iOS alert pointing to the simulate option.
- `no hardware yet?  simulate a device` → adds a mock device "DVS Module (Simulated)" to the list and starts emitting mock puff events into the store. That's optional and nice-to-have, and it must not change any layout.

### 6.13 Change password — `231:6682`

- Header `Profile` + gear, `‹ Back`
- **● New Password** — `A strong password prevents unauthorized access to your digital accounts, sensitive data, and personal devices.` Field: `new password`.
- **● Confirm Password** — field: `confirm password`
- Button **Change Password** → validate that the two match. Show an inline error if they don't; on success show a toast and pop back.

---

## 7. iOS adaptations (the ONLY permitted deviations)

1. **Safe areas:** pad the top by `env(safe-area-inset-top)` and the TabBar by `env(safe-area-inset-bottom)`. The Figma TabBar is 84pt, which already equals 49pt + 34pt home indicator, so keep 84 total on Face ID devices.
2. **Status bar:** hide the drawn StatusBar on device. Use `black-translucent` so content runs under the real status bar like the design.
3. **Hit targets ≥ 44×44pt:** pad the hit areas of the 40×40 header buttons, the `›` rows, Back links, the tone-dial knob, and the PodAvatars. **Don't change their visual size.**
4. **Back navigation:** add swipe-from-left-edge to pop. Show `‹ Back` as designed.
5. **Sheets:** present the Sharing settings as an iOS bottom sheet (grabber, drag-to-dismiss, scrim). Figma uses "move in from top"; the bottom sheet is the iOS-standard version of the same overlay.
6. **Inputs:** 16px minimum computed font size is required to stop iOS Safari zooming on focus. Use `font-size: 16px; transform: scale(0.6875)` on the input wrapper, or a similar technique, so placeholders still *look* 11pt. Set proper `autocomplete`, `autocapitalize="none"` for usernames, `type="password"`, and `enterkeyhint`. Lift content above the keyboard.
7. **Scrolling:** rubber-band overscroll inside screens (`overscroll-behavior: contain` on the shell); the TabBar stays fixed. No horizontal page scroll leaks.
8. **Feedback:** pressed states (opacity 0.6 or scale 0.97) on all tappables. Light haptic via `navigator.vibrate` where supported. It's a no-op on iOS; that's fine.
9. **Accessibility:** `aria-label`s on icon buttons, honor `prefers-reduced-motion`, Dynamic Type isn't required.
10. **No text selection or callouts** on UI chrome (`-webkit-user-select: none; -webkit-touch-callout: none`). Disable tap highlight.

Anything not on this list stays exactly as designed.

---

## 8. Performance notes (iOS Safari)

- Big `filter: blur(100–200px)` layers are slow. Export blurred blob and planet compositions as **pre-rendered PNG/WebP (@3x)** and animate their transform and opacity only.
- Animate only `transform` and `opacity`. Use `will-change` sparingly.
- Keep the background textures as single images per screen type: auth, home, stats/profile texture, pods halftone + planet per theme, pod-status ellipse per theme.

---

## 9. Getting assets out of Figma

**Heads up:** the Figma MCP Starter plan has a low tool-call limit, and it was hit while writing this spec. Plan your calls:

1. **Batch:** call `get_design_context` once per *unique* screen or component (the ~15 listed below), not per element. Reuse shared components.
2. **If you hit the limit:** stop and ask the user to export manually from Figma. Select the layer → Export → PNG @3x (raster) or SVG (icons) into `exhale-assets/`. Give the user the exact list of layers you still need.
3. The user's Mac also has earlier exports in `~/Downloads/exhale-figma-exports/` (full-screen PNGs named `exh_<nodeid>.png`). Those are **screen renders, not slices**, so use them for visual comparison only.

**Priority calls** (fileKey `gtSghzMQQu7aQfgXJdyzJL`):
`231:2920` home · `231:3018` stats day · `231:3387` week · `231:3660` month · `231:3916` pods#1 · `231:4793` PS#1 OFF · `231:5418` PS#4 OFF extend (covers the most rows) · `231:4943` sharing sheet · `231:4226` profile · `231:4440` edit name · `231:6472` settings · `231:6682` password · `231:4626` login · `231:4705` signup · `231:3981` PodAvatar. Then pull only the theme-specific background layers from the other pod and PS frames.

**Export as raster (@3x WebP/PNG):**

| Background | Source |
|---|---|
| Auth backdrop | `Frame 1` + `iPhone 17 - 17` in `231:4626` / `231:4705` |
| Home blob composition | `231:2921` Frame 1, `231:2958`. Keep the ring orb `231:2992` as live SVG/CSS so it can animate. |
| Stats / Profile / Settings texture | `iPhone 17 - 17` + `Frame 1` / `Frame 2` (shader) under each "dark overlay" |
| Pods halftone | `Group 27 > Frame 4 / Frame 5` |
| Planet glow per pod | `Group 26` in each PODS frame |
| Status ellipse glow per pod | `status eciipse` in PS#1–4 |

**Export as SVG:** logo mark (`231:3008`), tab icons (`231:2970`, `231:2972`, `231:2985`), menu icon (`231:3015`, which is an image fill, so export it as PNG @3x), gear icon (Pod Status / Profile header), lock icon (OFF banner), clock and pods icons (Settings), swipe chevrons (`231:6217`), PodAvatar face.

Put assets in `src/assets/` with descriptive names (`bg-auth.webp`, `planet-pod2-green.webp`, `icon-tab-home.svg`, …). No temporary Figma URLs may remain in the code.

---

## 10. Navigation map

```
/login ⇄ /signup ──(LOG IN / CREATE ACCOUNT)──▶ /home
TabBar (on all main screens): Home → /home · Pods → /pods · Profile → /profile

/home ──(orb / VIEW USAGE)──▶ /stats/day ⇄ /stats/week ⇄ /stats/month   (segment or swipe)
/pods  [pod1 ⇄ pod2 ⇄ pod3 ⇄ pod4 swipe] ──(tap planet/avatar)──▶ /pods/:id
/pods/:id ──(gear)──▶ Sharing settings sheet ──(Done)──▶ back
/pods/:id (pod 4) ──(Tap to show more / Hide)──▶ expand / collapse
/profile ──(gear)──▶ /settings ──(Password ›)──▶ /settings/password
/profile ──(Your Name ›)──▶ /profile/edit-name
/settings ──(Friends & pods ›)──▶ /pods ;  (Log out)──▶ /login
```

On launch, go to `/login`. Remember "logged in" in `localStorage` so a refresh lands on `/home`, and add a hidden reset (long-press the logo) for demos.

### Known open questions (log them in `OPEN_QUESTIONS.md`; don't guess beyond the defaults)

1. **Menu (≡) button** on Home, Stats, Pods, and Settings has no destination in the design. Default: open `/settings`.
2. **Profile, Edit name, Settings, and Change password show PageDots** (3, last active). Their meaning isn't defined. Default: render them as designed, non-interactive.
3. **"Share today's progress"** result state isn't designed. Default: described in 6.8.
4. **Pod 3 theme color** wasn't visually confirmed while writing this spec. Verify against `231:4056` / `231:5947`.
5. **Commercial fonts** (NK57 Monospace, Univers LT Std 45 Light) must be supplied by the client.
6. **Which tab is active** on Stats and Pod Status: check the TabBar styling in each frame.

---

## 11. Project structure

```
exhale/
  index.html               # PWA meta tags, viewport-fit=cover
  public/fonts/  public/icons/  manifest.webmanifest
  src/
    theme/tokens.css  tokens.ts  typography.css
    assets/                # exported from Figma
    components/            # StatusBar, Header, TabBar, PageDots, SegmentedControl,
                           # PrimaryButton, TextField, Toggle, StatTile, PodAvatar,
                           # MemberRow, Sheet, DeviceFrame
    screens/               # Login, Signup, Home, Stats{Day,Week,Month}, Pods,
                           # PodStatus, Profile, EditName, Settings, ChangePassword
    data/mock.ts           # every number and name in Section 6, verbatim
    store/app.ts           # auth, autoShare, showRealName, showRawNumbers,
                           # notifications, toneDial, triggerTime, devices, expandedPod4
    navigation/            # router + stack transitions + edge-swipe back
  OPEN_QUESTIONS.md
  README.md                # how to run, how to add to Home Screen
```

---

## 12. Definition of done

- [ ] `npm install && npm run dev` runs, and `npm run build` produces a static `dist/` deployable to GitHub Pages or Vercel (use relative `base`)
- [ ] Every one of the 25 frames in Section 3 can be reached in the running app (states included)
- [ ] Side-by-side with Figma at 402×874, every screen matches: same copy, colors, fonts, and positions within ±2pt, and all assets present and correctly proportioned
- [ ] Every visible control responds: navigation, toggles, segmented controls, swipes, sheet, slider, expand/collapse, forms
- [ ] On a real iPhone (Safari and Add to Home Screen): no zoom on input focus, safe areas correct, edge-swipe back works, 60fps on swipes
- [ ] Only the deviations in Section 7 differ from Figma
- [ ] `OPEN_QUESTIONS.md` lists every assumption made
- [ ] No Figma temporary URLs, no placeholder lorem, no fallback fonts in production (unless documented)

**Work order:** tokens + fonts → shared components → Home → Stats → Pods + Pod Status + sheet → Profile + Settings + forms → Auth → iOS polish → verify against Figma screen by screen.
