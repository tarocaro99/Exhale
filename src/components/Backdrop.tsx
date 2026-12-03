// Backdrop registry — full-frame background renders exported from Figma (§8, §9).
// Each image is the frame's background exactly as designed (texture + dark overlay already baked in),
// anchored at frame y=0 and 402pt wide. Screens render them inside the scroll content so they scroll
// with the page, like the tall Figma frames.
// Missing exports render nothing (flat --bg) and are flagged with data-missing-asset.
import type { CSSProperties } from 'react';
import bgAuth from '../assets/bg-auth.webp';
import bgHome from '../assets/bg-home.webp';
import bgTexture964 from '../assets/bg-texture-964.webp';
import bgTexture1204 from '../assets/bg-texture-1204.webp';
import bgPods1 from '../assets/bg-pods-1.webp';
import bgPods2 from '../assets/bg-pods-2.webp';
import bgPods3 from '../assets/bg-pods-3.webp';
import bgPods4 from '../assets/bg-pods-4.webp';
import bgStatsDay from '../assets/bg-texture-stats-day.webp';
import bgStatsWeek from '../assets/bg-texture-stats-week.webp';
import bgStatsMonth from '../assets/bg-texture-stats-month.webp';
import bgPs1 from '../assets/bg-ps-1.webp';
import bgPs2 from '../assets/bg-ps-2.webp';
import bgPs3 from '../assets/bg-ps-3.webp';
import bgPs4 from '../assets/bg-ps-4.webp';

export type BackdropName =
  | 'auth' // login 231:4626 / signup 231:4705 (931 tall, login uses the top 874)
  | 'home-blobs' // 231:2920, ring orb excluded (it's live)
  | 'texture-964' // Profile, Edit name, Change password
  | 'texture-1204' // Settings
  | 'texture-stats-day' // 1645
  | 'texture-stats-week' // 964
  | 'texture-stats-month' // 1265
  | 'pods-1'
  | 'pods-2'
  | 'pods-3'
  | 'pods-4' // halftone + planet, baked avatars removed (avatars are live)
  | 'ps-1'
  | 'ps-2'
  | 'ps-3'
  | 'ps-4'; // Pod Status "status eciipse" glow, 402×1100, anchored to the frame's bottom edge

// TODO(design): swap the rebuilt Stats + Pod Status backgrounds for real Figma exports if supplied.
// Stats textures were recovered from the frame renders: the app was rendered over black and over white to
// get each pixel's overlay coverage, that overlay was removed from the Figma render, and text/dots were inpainted.
// Pod Status glows were rebuilt from the PS frame renders (the glow is concentric rings, so its radial
// colour profile was sampled from the pixels around the cards) — swap for the real exports if supplied.
const registry: Record<BackdropName, string | null> = {
  auth: bgAuth,
  'home-blobs': bgHome,
  'texture-964': bgTexture964,
  'texture-1204': bgTexture1204,
  'texture-stats-day': bgStatsDay,
  'texture-stats-week': bgStatsWeek,
  'texture-stats-month': bgStatsMonth,
  'pods-1': bgPods1,
  'pods-2': bgPods2,
  'pods-3': bgPods3,
  'pods-4': bgPods4,
  'ps-1': bgPs1,
  'ps-2': bgPs2,
  'ps-3': bgPs3,
  'ps-4': bgPs4,
};

export interface BackdropProps {
  name: BackdropName;
  /** Placement override. Default: full width from frame y=0, natural height. */
  style?: CSSProperties;
}

export function Backdrop({ name, style }: BackdropProps) {
  const src = registry[name];
  if (!src) return <div data-missing-asset={`backdrop:${name}`} style={{ position: 'absolute', inset: 0, ...style }} />;
  return (
    <img
      src={src}
      alt=""
      aria-hidden
      draggable={false}
      decoding="async"
      style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: 'auto', pointerEvents: 'none', ...style }}
    />
  );
}
