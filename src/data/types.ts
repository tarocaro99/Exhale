// Shared data shapes for mock data. Architect-owned: subagents must not change these.

/** Member / accent colour keys. Each maps to a CSS token `--<key>` in tokens.css. */
export type Accent = 'coral' | 'green' | 'pink' | 'blue' | 'yellow';

export type StatusChip = 'on track' | 'calm' | 'quiet today' | 'not shared yet' | 'resetting';

export interface PodMember {
  rank: number;
  initials: string;
  name: string;
  accent: Accent;
  /** Chips in display order, e.g. ['on track', 'calm']. */
  chips: StatusChip[];
  streak: number;
  /** true for the current user ("You"). */
  isYou?: boolean;
  /** true → only visible when the pod is expanded (pod 4 rows 6–9). */
  expandedOnly?: boolean;
}

export type PodTheme = 'blue' | 'green' | 'orange' | 'pink';

export interface Pod {
  id: 1 | 2 | 3 | 4;
  theme: PodTheme;
  /** Members already sorted by streak (rank order as designed). */
  members: PodMember[];
  /** Number shown as "N in pod". */
  size: number;
  /** Pod 4 only: collapses to 5 rows by default. */
  collapsible?: boolean;
}

export interface StatTileData {
  value: string;
  /** Small unit suffix rendered after the value, e.g. "m" or "h". */
  unit?: string;
  label: string;
}

export interface StatsDay {
  title: string;
  subtitle: string;
  dailyCalm: number; // 0–100
  /** heatmap[row][col], rows = 12a, 6a, 12p, 6p; values 0–1 intensity. TODO(design): exact per-dot values from Figma. */
  heatmapRows: string[];
  activityLabels: string[];
  tiles: StatTileData[];
}

export interface StatsWeek {
  title: string;
  subtitle: string;
  days: string[];
  tiles: StatTileData[];
}

export interface StatsMonth {
  title: string;
  subtitle: string;
  puffs: string;
  puffsLabel: string;
  delta: string;
  goalPercent: string;
  goalLabel: string;
  goals: { label: string; value: string; current: number; total: number }[];
  weeks: string[];
  timeOfDayLegend: string[];
  bestStreak: string;
  bestStreakLabel: string;
  tiles: StatTileData[];
}

export interface Device {
  id: string;
  name: string;
  simulated?: boolean;
}
