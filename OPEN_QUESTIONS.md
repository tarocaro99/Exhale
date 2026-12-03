# Open questions

Logged per CLAUDE.md Sections 0 and 10. Defaults are what the build uses until someone decides otherwise.

## Known open questions (CLAUDE.md Section 10)

1. **Menu (≡) button** on Home, Stats, Pods, and Settings has no destination in the design.
   **Resolved (client):** opens a pull-down menu (Home · Pods · Profile · Settings · Log out), styled with
   the design's glass/white-stroke look since Figma has no frame for it. The current section is marked with a
   green dot. Log out asks for confirmation with the same iOS action sheet as Settings.
2. **Profile, Edit name, Settings, and Change password show PageDots** (3, last active). Their meaning isn't defined.
   Default: render them as designed, non-interactive.
3. **"Share today's progress"** result state isn't designed.
   Default: described in CLAUDE.md 6.8 (the "You" row stops showing "not shared yet" and shows chips, a toast/haptic confirms, and the banner stays while auto-share is off).
4. **Pod 3 theme color** wasn't visually confirmed while writing the spec.
   Default: `orange`. Verify against `231:4056` / `231:5947`.
5. **Commercial fonts** (NK57 Monospace, Univers LT Std 45 Light) must be supplied by the client.
   Default: fonts are placed in `public/fonts/` locally and gitignored (see item 9).
6. **Which tab is active** on Stats and Pod Status: check the TabBar styling in each frame.
   Default: none decided. Check the TabBar styling in each frame.

## Additional open items

7. **Figma MCP limit hit.** All measurements are pending manual exports listed in `FIGMA_EXPORTS_NEEDED.md`. Until those exports arrive, values in `src/theme` and component specs are not verified against Figma.
8. **PWA icons are placeholders.** `public/icons/icon-192.png`, `icon-512.png`, and `apple-touch-icon.png` are plain `#121212` squares. Replace with the real app icon.
9. **Commercial fonts.** NK57 Monospace and Univers LT Std are installed locally, copied into `public/fonts/` as `NK57Monospace-*.otf` and `UniversLTStd-Light.otf`, and gitignored (`public/fonts/NK57*`, `public/fonts/Univers*`). The repo is public, so a license confirmation is needed before any of these files are committed.

## Decisions made while building from frame renders

10. **Figma MCP replaced by 1× frame renders.** All positions/colours were measured from `exhale-assets/frames/*.png` (flattened renders). Background layers (auth, home blobs, stats/profile texture, pods halftone, planets, status ellipses) and icons (logo, menu, gear, tabs, lock, clock, pods-row, chevrons) can't be separated from flattened renders, so they render as placeholders until exported (see FIGMA_EXPORTS_NEEDED.md §B–C). Home ring orb is live SVG measured from the frame.
11. **Rissa (pod 4, row 9)** is yellow in the Figma frames; the spec text said blue. Frame wins.
12. **Daily Calm ring** is solid `--green-deep` in the frame (no gradient visible); built solid.
13. **Toggle ON gradient** runs blue (left) → green (right) in the frame, the reverse of the spec's stop order; layer mirrored.
14. **Sharing sheet title** measures pure white in the frame (spec said `#EEF2F8`).
15. **Copy not in the design** (written by us, please confirm): toasts ("Saved", share-today / password-updated confirmations), Change Password errors ("Please fill in both fields." / "Passwords don’t match."), Bluetooth-unavailable alert, Log out action sheet labels.
16. **Collapsed Pod 4** shows no footer in the frames, only "Tap to show more"; matched.
17. **Settings device list**: when a (simulated) device is paired, its name replaces "no devices paired yet" on the same line.
18. **Stats arc animation** uses SVG stroke dash (pathLength) — there's no transform-only way to reveal an arc.

19. **Header and tab icons were supplied as low-res PNGs** (menu, both gears, Home/Pods/Profile tabs). They were rebuilt as vectors: menu, round gear and Home were redrawn by hand, while the sphere gear, high-five and head were traced from the PNGs. They're crisp at any scale but are reconstructions, not Figma SVG exports. Swap them for real SVG exports if available.
20. **Pod avatar glow** is white (per the supplied avatar export), not the accent colour. Ring colours per pod are taken from each PODS frame.
21. **Rebuilt, not exported (Figma MCP was rate-limited and the files weren't supplied):**
    - Lock (OFF banner) and "Tap to show more / Hide" chevron: drawn as vectors to the PS frame renders.
    - Pod Status glows (`bg-ps-1..4`): the glow is concentric rings, so its colour profile was sampled from the
      pixels around the cards in each PS frame and re-rendered at 2×, anchored to the frame's bottom edge.
    - Stats textures (`bg-texture-stats-day|week|month`): recovered from the frame renders by removing the app's
      own translucent cards (rendered over black and white to measure their coverage) and inpainting text/dots.
    Swap any of these for real Figma exports if they become available.
22. **Live clock (client request):** the Settings › Daily trigger time clock is drawn as a live vector. Its hour, minute and coral second hands follow the device time; the Figma frame shows a static 3:00. Under reduced motion it ticks once a second instead of sweeping.
23. **Other iPhone sizes:** the app lays out on the 402pt iPhone 17 canvas and is zoomed to the screen width. That's 1:1 on iPhone 17, ≈0.93 on 375-wide phones and ≈1.09 on Pro Max, so proportions match the design on every iPhone. Height fills the screen and content scrolls. Check with `node scripts/devices.mjs`.
24. **Home and Pods scroll** when the screen is shorter than the 874pt frame (Safari with its toolbars, smaller
    iPhones), so the whole design can be reached. They fit exactly in the desktop frame, so nothing scrolls there.
25. **Pods ⇄ Pod Status as one vertical space:** the PS frames continue the Pods planet, so Pod Status rises from
    below. That happens when you tap the planet or an avatar, or swipe/scroll up past the bottom of Pods. Pulling
    down at the top of Pod Status drops back to that pod's planet. Neither gesture is prototyped in Figma; the tap
    is from §6.7.
