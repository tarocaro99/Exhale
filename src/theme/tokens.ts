// Mirror of tokens.css for JS use (SVG fills, framer-motion, canvas). Architect-owned.
import type { Accent, PodTheme } from '../data/types';

export const colors = {
  bg: '#121212',
  surface1: '#1A1A1A',
  surface2: '#23262E',
  surface3: '#2E2E2E',
  text: '#FFFFFF',
  sage: '#D6EABD',
  mint: '#EAFFD0',
  muted: '#9A9A9A',
  muted2: '#8A8A8A',
  sheetTitle: '#EEF2F8',
  sheetDesc: '#8A93A6',
  lilacText: '#ECE8F8',
  lime: '#ABEE00',
  green: '#7AD406',
  greenDeep: '#49B90C',
  greenDark: '#3F7D2E',
  greenPale: '#DDFFD4',
  coral: '#FF5F41',
  orange: '#E9702F',
  amber: '#F0A03E',
  gold: '#F4C96B',
  yellow: '#FFDD1A',
  cream: '#FEFFCC',
  peach: '#FFE2A1',
  red: '#FF3C3C',
  red2: '#E23B36',
  pink: '#FF74BE',
  blue: '#6694FF',
  sky: '#66C2FF',
  cyan: '#66D6FF',
  teal: '#09836B',
  purple: '#5F3091',
  offWhite: '#EFEFEF',
} as const;

/** Member accent → colour. */
export const accentColor: Record<Accent, string> = {
  coral: colors.coral,
  green: colors.green,
  pink: colors.pink,
  blue: colors.blue,
  yellow: colors.yellow,
};

/** Pod theme radial stops, centre → edge (§4.1, orientation only — refine from Figma exports). */
export const podThemeStops: Record<PodTheme, string[]> = {
  blue: ['#66C2FF', '#345EC0', '#002179', '#337CBC', '#66D6FF', '#33729A', '#173C63', '#000F36'],
  green: ['#EAFFD0', '#49B90C', '#295D0D', '#7AD406', '#EAFFD0', '#49B90C', '#294A18', '#153006'],
  orange: ['#FFE2A1', '#E23B36', '#E9702F', '#F0A03E', '#FFE1A1', '#F0A03E', '#E9702F', '#E23B36', '#821703'],
  pink: ['#EFEFEF', '#D62480', '#FF74BE', '#FF9FD2', '#EFEFEF', '#FF9FD2', '#D62480', '#BE0065', '#690639'],
};

export const layout = {
  frameW: 402,
  frameH: 874,
  statusH: 58,
  headerH: 52,
  tabBarH: 84,
  frameRadius: 55,
} as const;

/** iOS-like spring (§2). */
export const spring = { type: 'spring', stiffness: 300, damping: 30 } as const;
export const sheetSpring = { type: 'spring', stiffness: 400, damping: 40 } as const;
