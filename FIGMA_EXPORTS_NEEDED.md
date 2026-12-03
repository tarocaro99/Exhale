# Figma exports needed (Figma MCP limit reached)

The Figma MCP Starter-plan tool-call limit was hit on the first call, so nothing has been pulled from Figma yet.
Export the items below from the **`final prototype`** page into `exhale-assets/` (create it next to this file).

## A. Every screen frame as SVG (gives exact positions, colors, text, strokes)

Select all of these frames → Export panel → **SVG**, with **"Outline text" OFF** and **"Include 'id' attribute" ON**.
You can select them all at once and export in one go.

| Frame name | Node |
|---|---|
| iPhone 17 - 35 (login) | 231:4626 |
| iPhone 17 - 37 (signup) | 231:4705 |
| HOME (dark mode) | 231:2920 |
| STATS - day (dm) | 231:3018 |
| STATS - week (dm) | 231:3387 |
| STATS - month (dm) | 231:3660 |
| PODS#1 / PODS#2 / PODS#3 / PODS#4 | 231:3916 / 231:3986 / 231:4056 / 231:4131 |
| PS#1, PS#1 OFF | 231:4963, 231:4793 |
| PS#2, PS#2 OFF | 231:5808, 231:5102 |
| PS#3, PS#3 OFF | 231:5947, 231:5252 |
| PS#4, PS#4: extend, PS#4 OFF, PS#4 OFF: extend | 231:6102, 231:6266, 231:5635, 231:5418 |
| sharing pods (sheet) | 231:4943 |
| PROFILE | 231:4226 |
| PROFILE - change user/display name | 231:4440 |
| PROFILE – SETTINGS 2.0 | 231:6472 |
| PROFILE - change password | 231:6682 |
| PodAvatar | 231:3981 |

## B. Raster backgrounds — PNG @3x

Hide text/UI layers above them first if they're inside the same group.

| File name to use | Layer(s) |
|---|---|
| `bg-auth.png` | `Frame 1` + `iPhone 17 - 17` in login (231:4626) |
| `bg-home-blobs.png` | `Frame 1` (231:2921) incl. `231:2958` — **with the ring orb 231:2992 hidden** |
| `bg-texture.png` | `iPhone 17 - 17` + `Frame 1`/`Frame 2` under "dark overlay" (any Stats frame) |
| `bg-pods-halftone.png` | `Group 27 > Frame 4 / Frame 5` (PODS#1) |
| `planet-pod1.png` … `planet-pod4.png` | `Group 26` in PODS#1–#4 |
| `ellipse-ps1.png` … `ellipse-ps4.png` | `status eciipse` in PS#1–#4 |
| `icon-menu.png` | `231:3015` (image fill) |

## C. Icons — SVG

| File name | Layer |
|---|---|
| `logo-mark.svg` | 231:3008 |
| `icon-tab-home.svg`, `icon-tab-pods.svg`, `icon-tab-profile.svg` | 231:2970, 231:2972, 231:2985 |
| `icon-gear.svg` | gear in Profile header |
| `icon-lock.svg` | lock in PS#1 OFF banner |
| `icon-clock.svg`, `icon-pods-row.svg` | Settings rows |
| `icon-chevrons.svg` | 231:6217 |
| `orb-rings.svg` | 231:2992 (Home ring orb — kept live for animation) |
