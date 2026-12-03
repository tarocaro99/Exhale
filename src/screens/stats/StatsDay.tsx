// Stats — Day range (Figma 231:3018). Positions measured from exhale-assets/frames/231-3018_stats-day.png.
// Content origin = frame y 153 (Header 52 + 2-line subtitle from y=58); all `top` values below are frame y − 153.
import { motion, useReducedMotion } from 'framer-motion';
import type { CSSProperties } from 'react';
import type { RangePageProps } from '../Stats';
import { Header } from '../../components/Header';
import { SegmentedControl } from '../../components/SegmentedControl';
import { StatTile } from '../../components/StatTile';
import { Text, View } from '../../components/primitives';
import { statsDay } from '../../data/mock';

const ORIGIN_Y = 153;
const abs = (left: number, frameY: number, extra?: CSSProperties): CSSProperties => ({
  position: 'absolute',
  left,
  top: frameY - ORIGIN_Y,
  ...extra,
});

// ---- Heatmap (measured): 4 rows × 6 cols, dot centres x = 92.5 + 52c, y = 713.5 + 68r (frame coords) ----
type Heat = 'grey' | 'peach' | 'amber' | 'orange' | 'red';
const HEAT_STYLE: Record<Heat, { size: number; color: string; glow: string | null }> = {
  // #4A505E = first stop of --grad-heat-legend (no standalone token)
  grey: { size: 8, color: '#4a505e', glow: null },
  peach: { size: 14, color: 'var(--peach)', glow: '0 0 5px 0 color-mix(in srgb, var(--peach) 30%, transparent)' },
  amber: { size: 20, color: 'var(--amber)', glow: '0 0 8px 1px color-mix(in srgb, var(--amber) 30%, transparent)' },
  orange: { size: 26, color: 'var(--orange)', glow: '0 0 10px 1px color-mix(in srgb, var(--orange) 32%, transparent)' },
  red: { size: 32, color: 'var(--red)', glow: '0 0 14px 2px color-mix(in srgb, var(--red) 35%, transparent)' },
};
const HEAT: Heat[][] = [
  ['grey', 'grey', 'grey', 'grey', 'peach', 'peach'],
  ['amber', 'orange', 'red', 'orange', 'amber', 'amber'],
  ['amber', 'amber', 'peach', 'peach', 'amber', 'orange'],
  ['red', 'red', 'orange', 'amber', 'peach', 'grey'],
];

// ---- Activity histogram (measured): 15 columns, 8px dots, 12px row step, 22px column step ----
const ACTIVITY_COUNTS = [6, 15, 14, 10, 10, 6, 3, 3, 15, 14, 10, 1, 1, 1, 3];
const ACTIVITY_DIM = new Set([11, 12, 13]); // overnight dots at 60% sage

const LIGHT: CSSProperties = { fontWeight: 300, color: 'var(--sage-70)', letterSpacing: '-0.01em' };
const DOT: CSSProperties = { display: 'inline-block', margin: '0 9px' };

const CARD: CSSProperties = {
  position: 'absolute',
  left: 21,
  width: 360,
  borderRadius: 'var(--r-20)',
  background: 'var(--bg-overlay)',
};

// ---- Daily Calm ring (measured): centre (197,359), arc centre-line r 94.5, 22 thick, dashed cream circles r 105.5 / 83.5 ----
const RING_C = 115;
const RING_R = 94.5;
const CAP_DEG = (11 / RING_R) * (180 / Math.PI);

function DailyCalmRing({ pct, active }: { pct: number; active: boolean }) {
  const reduce = useReducedMotion();
  const sweep = (pct * 3.6 - 2 * CAP_DEG) / 360; // visual extent includes both round caps
  return (
    <View style={{ ...abs(82, 244), width: 230, height: 230 }}>
      <svg width={230} height={230} viewBox="0 0 230 230" style={{ overflow: 'visible' }}>
        <g style={{ filter: 'drop-shadow(0 0 10px color-mix(in srgb, var(--green) 55%, transparent))' }}>
          <motion.circle
            cx={RING_C}
            cy={RING_C}
            r={RING_R}
            fill="none"
            stroke="var(--green-deep)"
            strokeWidth={22}
            strokeLinecap="round"
            transform={`rotate(${-90 + CAP_DEG} ${RING_C} ${RING_C})`}
            initial={{ pathLength: reduce ? sweep : 0, opacity: reduce ? 1 : 0 }}
            animate={active ? { pathLength: sweep, opacity: 1 } : { pathLength: reduce ? sweep : 0, opacity: reduce ? 1 : 0 }}
            transition={reduce ? { duration: 0 } : { duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          />
        </g>
        <circle cx={RING_C} cy={RING_C} r={105.5} fill="none" stroke="var(--cream)" strokeWidth={1} strokeDasharray="3 3" />
        <circle cx={RING_C} cy={RING_C} r={83.5} fill="none" stroke="var(--cream)" strokeWidth={1} strokeDasharray="3 3" />
      </svg>
      <Text variant="display-xl" color="var(--sage)" style={{ position: 'absolute', left: 0, right: 0, top: 323 - 244 - 0.3, textAlign: 'center' }}>
        {statsDay.dailyCalm}%
      </Text>
      <Text variant="label" color="var(--sage)" style={{ position: 'absolute', left: 0, right: 0, top: 381.5 - 244, textAlign: 'center', letterSpacing: '0.28em', paddingLeft: '0.28em' }}>
        DAILY CALM
      </Text>
    </View>
  );
}

export default function StatsDay({ onRangeChange, active }: RangePageProps) {
  return (
    <>
      <Header title={statsDay.title} subtitle={statsDay.subtitle} action="menu" />
      <div style={{ position: 'relative', height: 1529 - ORIGIN_Y }}>
        <DailyCalmRing pct={statsDay.dailyCalm} active={active} />

        <div style={abs(21, 535)}>
          <SegmentedControl
            options={[
              { value: 'day', label: 'DAY' },
              { value: 'week', label: 'WEEK' },
              { value: 'month', label: 'MONTH' },
            ]}
            value="day"
            onChange={onRangeChange}
          />
        </div>

        {/* Card: TODAY · by the hour (21,610 360×380) */}
        <div style={{ ...CARD, top: 610 - ORIGIN_Y, height: 380 }}>
          <Text variant="section" color="var(--sage)" style={{ position: 'absolute', left: 23, top: 26, whiteSpace: 'nowrap' }}>
            <span style={{ letterSpacing: '0.08em' }}>TODAY</span>
            <span style={LIGHT}>
              <span style={DOT}>·</span>by the hour
            </span>
          </Text>
          {statsDay.heatmapRows.map((label, r) => (
            <Text
              key={label}
              variant="mono-axis"
              color="var(--sage-70)"
              style={{ position: 'absolute', left: 0, width: 43, textAlign: 'right', top: 103.5 + 68 * r - 8 }}
            >
              {label}
            </Text>
          ))}
          {HEAT.map((row, r) =>
            row.map((h, c) => {
              const s = HEAT_STYLE[h];
              return (
                <div
                  key={`${r}-${c}`}
                  aria-hidden
                  style={{
                    position: 'absolute',
                    left: 71.5 + 52 * c - s.size / 2,
                    top: 103.5 + 68 * r - s.size / 2,
                    width: s.size,
                    height: s.size,
                    borderRadius: '50%',
                    background: s.color,
                    boxShadow: s.glow ?? undefined,
                  }}
                />
              );
            }),
          )}
          <Text variant="mono-axis" color="var(--sage-70)" style={{ position: 'absolute', left: 111, top: 345 }}>
            less
          </Text>
          <div style={{ position: 'absolute', left: 147, top: 350, width: 90, height: 7, borderRadius: 4, background: 'var(--grad-heat-legend)' }} />
          <Text variant="mono-axis" color="var(--sage-70)" style={{ position: 'absolute', left: 247, top: 345 }}>
            more
          </Text>
        </div>

        {/* Card: ACTIVITY · time of day (21,1017 360×296) */}
        <div style={{ ...CARD, top: 1017 - ORIGIN_Y, height: 296 }}>
          <Text variant="section" color="var(--sage)" style={{ position: 'absolute', left: 19, top: 26, whiteSpace: 'nowrap' }}>
            <span style={{ letterSpacing: '0.08em' }}>ACTIVITY</span>
            <span style={LIGHT}>
              <span style={DOT}>·</span>time of day
            </span>
          </Text>
          {ACTIVITY_COUNTS.map((n, c) =>
            Array.from({ length: n }, (_, i) => (
              <div
                key={`${c}-${i}`}
                aria-hidden
                style={{
                  position: 'absolute',
                  left: 21.5 + 22 * c,
                  top: 242.5 - 12 * i,
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: ACTIVITY_DIM.has(c) ? 'var(--sage-60)' : 'var(--sage-80)',
                }}
              />
            )),
          )}
          <View row style={{ position: 'absolute', left: 19, right: 19, top: 260, justifyContent: 'space-between' }}>
            {statsDay.activityLabels.map((l) => (
              <Text key={l} variant="body" color="var(--sage-60)">
                {l}
              </Text>
            ))}
          </View>
        </div>

        {/* StatGrid 2×2 (tiles 176×77, gap 8) */}
        {statsDay.tiles.map((t, i) => (
          <div key={t.label} style={abs(21 + (i % 2) * 184, 1337 + Math.floor(i / 2) * 85)}>
            <StatTile {...t} width={176} height={77} />
          </div>
        ))}
      </div>
    </>
  );
}
