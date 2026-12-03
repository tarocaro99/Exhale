// Icon registry. Real SVG/PNG exports from Figma go in src/assets/ and get wired here.
// Until an asset exists, <Icon> renders a clearly-marked dashed placeholder at the design size
// (never a redrawn substitute) so missing assets are visible in QA.
import type { CSSProperties } from 'react';
import logoMark from '../assets/logo-mark.svg';
import iconMenu from '../assets/icon-menu.svg';
import iconGearProfile from '../assets/icon-gear-profile.svg';
import iconGearPod from '../assets/icon-gear-pod.svg';
import iconTabHome from '../assets/icon-tab-home.svg';
import iconTabPods from '../assets/icon-tab-pods.svg';
import iconTabProfile from '../assets/icon-tab-profile.svg';
import iconPodsRow from '../assets/icon-pods-row.svg';
import iconLock from '../assets/icon-lock.svg';
import iconChevron from '../assets/icon-chevron.svg';

export type IconName =
  | 'logo-mark' // 231:3008, 14×40
  | 'menu' // 231:3015 (PNG image fill)
  | 'gear' // Profile / Edit name / Change password header (sphere gear), 40×40 incl. glyph only
  | 'gear-pod' // Pod Status header (round gear + 1px ring), 40×40
  | 'tab-home' // 231:2970
  | 'tab-pods' // 231:2972
  | 'tab-profile' // 231:2985
  | 'lock'
  | 'clock'
  | 'pods-row'
  | 'chevrons'; // 231:6217

// Icons were supplied as low-res PNGs and redrawn/traced as vectors (crisp at any scale).
// Lock and chevron weren't supplied; drawn as vectors to the PS frame renders.
const registry: Record<IconName, string | null> = {
  'logo-mark': logoMark, // vector redraw of the 14×40 export (crisp at any scale)
  menu: iconMenu, // 40×40 button box, glyph only (glass circle is CSS)
  gear: iconGearProfile,
  'gear-pod': iconGearPod,
  'tab-home': iconTabHome, // 32×32 box at tab-bar (74,10)
  'tab-pods': iconTabPods, // 42×30 box at (180,10)
  'tab-profile': iconTabProfile, // 24×30 box at (300,10)
  lock: iconLock, // 12×16, OFF banner
  clock: null, // rendered live by <LiveClock>, not a static asset
  'pods-row': iconPodsRow, // 40×26, Settings › Friends & pods (same glyph as the Pods tab)
  chevrons: iconChevron, // 8×5, Tap to show more / Hide
};

interface IconProps {
  name: IconName;
  width: number;
  height: number;
  style?: CSSProperties;
  alt?: string;
}

export function Icon({ name, width, height, style, alt = '' }: IconProps) {
  const src = registry[name];
  if (src) return <img src={src} width={width} height={height} alt={alt} style={style} draggable={false} />;
  return (
    <span
      data-missing-asset={name}
      title={`missing asset: ${name}`}
      style={{
        display: 'block',
        width,
        height,
        border: '1px dashed rgb(255 255 255 / 0.5)',
        borderRadius: 3,
        ...style,
      }}
    />
  );
}
