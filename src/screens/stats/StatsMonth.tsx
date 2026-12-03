// Stats — Month range (Figma 231:3660). Absolute layout inside a container whose top = frame y 58.
import { motion, useReducedMotion } from 'framer-motion';
import type { CSSProperties, ReactNode } from 'react';
import type { RangePageProps } from '../Stats';
import { Header } from '../../components/Header';
import { SegmentedControl } from '../../components/SegmentedControl';
import { StatTile } from '../../components/StatTile';
import { Text, View } from '../../components/primitives';
import { statsMonth as d } from '../../data/mock';

const Y0 = 58; // frame y of container top
const CARD_BG = 'rgb(26 26 26 / 0.7)'; // --surface-1 @70% over texture (sampled ≈ frame)
const TRACK = 'var(--surface-2)';

function Card({ top, height, left = 21, width = 359, children }: { top: number; height: number; left?: number; width?: number; children: ReactNode }) {
  return (
    <div style={{ position: 'absolute', left, top: top - Y0, width, height, borderRadius: 'var(--r-20)', background: CARD_BG }}>{children}</div>
  );
}

const abs = (left: number, top: number, extra?: CSSProperties): CSSProperties => ({ position: 'absolute', left, top, ...extra });

/** Horizontal bar that scales in from the left (transform only). */
function Bar({ x, y, w, h, frac, color, active, delay = 0 }: { x: number; y: number; w: number; h: number; frac: number; color: string; active: boolean; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: h, background: TRACK, overflow: 'hidden' }}>
      <motion.div
        initial={false}
        animate={{ scaleX: active || reduce ? 1 : 0 }}
        transition={reduce ? { duration: 0 } : { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
        style={{ width: w * frac, height: h, borderRadius: h, background: color, transformOrigin: 'left center' }}
      />
    </div>
  );
}

const RING_DOTS = 38; // measured: 9.5° pitch, dots Ø6.4 nearly touching, ring r 41.5, centre (96,494) (frame 231:3660)
const RING_R = 41.5;
function Ring({ pct, active }: { pct: number; active: boolean }) {
  const reduce = useReducedMotion();
  const lit = Math.round((pct / 100) * RING_DOTS);
  return (
    <svg width={96} height={96} viewBox="-48 -48 96 96" style={abs(0, 0)} aria-hidden>
      {Array.from({ length: RING_DOTS }, (_, i) => {
        const a = (i / RING_DOTS) * Math.PI * 2 - Math.PI / 2;
        const on = i < lit;
        return (
          <g key={i}>
            <circle cx={RING_R * Math.cos(a)} cy={RING_R * Math.sin(a)} r={3.2} fill="var(--surface-2)" />
            {on && (
              <motion.circle
                cx={RING_R * Math.cos(a)}
                cy={RING_R * Math.sin(a)}
                r={3.2}
                fill="var(--green-deep)"
                initial={false}
                animate={{ opacity: active || reduce ? 1 : 0 }}
                transition={reduce ? { duration: 0 } : { duration: 0.2, delay: i * 0.018 }}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

const weekFracs = [0.9, 0.77, 0.563, 0.443, 0.322];
const weekColors = ['var(--red-2)', 'var(--orange)', 'var(--amber)', 'var(--amber)', 'var(--gold)'];

// Line chart: x 69–325, y offsets relative to the card top (743).
const lines = [
  { color: 'var(--sage-60)', w: 1.5, d: 'M69 48 L200 55 L270 57 L325 60' }, // morning
  { color: 'var(--green-deep)', w: 2, d: 'M69 78 L325 55' }, // afternoon
  { color: 'var(--orange)', w: 3, d: 'M69 88 Q200 72 325 54' }, // overnight
  { color: 'var(--sage-36)', w: 1.5, d: 'M69 94 L130 92 L260 98 L325 96' }, // evening
];
const legend: { color: string; x: number; textColor?: string }[] = [
  { color: 'var(--sage-80)', x: 38 },
  { color: 'var(--green-deep)', x: 114 },
  { color: 'var(--sage-60)', x: 197 },
  { color: 'var(--orange)', x: 265, textColor: 'var(--orange)' },
];

const T = (y: number) => y - Y0;
const tileW = 112;
const tileH = 84;

export default function StatsMonth({ onRangeChange, active }: RangePageProps) {
  const reduce = useReducedMotion();
  const body = { color: 'var(--lilac-text)' };
  const sec = { color: 'var(--sage-80)' };
  const chartTop = 743;
  return (
    <View style={{ position: 'relative', height: 1265 - Y0 }}>
      <Header title={d.title} subtitle={d.subtitle} action="menu" />

      <div style={abs(21, T(205))}>
        <SegmentedControl
          options={[{ value: 'day', label: 'DAY' }, { value: 'week', label: 'WEEK' }, { value: 'month', label: 'MONTH' }]}
          value="month"
          onChange={onRangeChange}
        />
      </div>

      {/* Summary */}
      <Card top={316} height={70}>
        <Text variant="display-xl" color="var(--sage)" style={abs(29, 0, { lineHeight: '70px' })}>{d.puffs}</Text>
        <Text variant="body" color="var(--sage-70)" style={abs(118, 17)}>{d.puffsLabel}</Text>
        <Text variant="body" color="var(--lime)" style={abs(118, 38)}>{d.delta}</Text>
      </Card>

      {/* Monthly goals */}
      <Card top={410} height={147}>
        <Text variant="section" style={abs(21, 15, sec)}>MONTHLY GOALS</Text>
        <div style={abs(27, 36)}>
          <Ring pct={Number(d.goalPercent)} active={active} />
        </div>
        <div style={abs(27, 67, { width: 96, textAlign: 'center' })}>
          <Text variant="mono-big" color="var(--text)" style={{ display: 'block', lineHeight: '30px' }}>{d.goalPercent}%</Text>
          <Text variant="caption" color="var(--text-80)" style={{ display: 'block', marginTop: 0 }}>{d.goalLabel}</Text>
        </div>
        {d.goals.map((g, i) => {
          // Bars centred at frame y 490 / 528 (card top 410); labels/values centred ~16pt above each bar.
          const y = 60 + i * 38;
          return (
            <div key={g.label}>
              <Text variant="body" style={abs(145, y - 3, body)}>{g.label}</Text>
              <Text variant="mono-time" style={abs(145, y - 2.5, { ...body, width: 164, textAlign: 'right', fontWeight: 400, fontSize: 12 })}>{g.value}</Text>
              <Bar x={145} y={y + 17} w={164} h={6} frac={g.current / g.total} color="var(--green-deep)" active={active} delay={0.1 + i * 0.1} />
            </div>
          );
        })}
      </Card>

      {/* By week */}
      <Card top={581} height={139}>
        <Text variant="section" style={abs(20, 15, sec)}>BY WEEK</Text>
        {d.weeks.map((w, i) => {
          const cy = [631, 646.7, 663, 678.7, 695][i] - 581;
          return (
            <div key={w}>
              <Text variant="body" color="var(--sage-70)" style={abs(13, cy - 9, { lineHeight: '18px', fontSize: 12 })}>{w}</Text>
              <Bar x={42} y={cy - 4} w={266} h={8} frac={weekFracs[i]} color={weekColors[i]} active={active} delay={0.05 * i} />
            </div>
          );
        })}
      </Card>

      {/* By time of day */}
      <Card top={chartTop} height={139}>
        <Text variant="section" style={abs(20, 15, sec)}>BY TIME OF DAY</Text>
        <svg width={359} height={139} style={abs(0, 0)} aria-hidden>
          <g transform="translate(-21 0)">
          {lines.map((l, i) => (
            <motion.path
              key={i}
              d={l.d}
              fill="none"
              stroke={l.color}
              strokeWidth={l.w}
              strokeLinecap="round"
              initial={false}
              animate={{ opacity: active || reduce ? 1 : 0 }}
              transition={reduce ? { duration: 0 } : { duration: 0.6, delay: 0.1 * i }}
            />
          ))}
          </g>
        </svg>
        {d.timeOfDayLegend.map((t, i) => (
          <div key={t}>
            <span style={abs(legend[i].x - 21 + 3, 116, { width: 6, height: 6, borderRadius: '50%', background: legend[i].color })} />
            <Text variant="body" style={abs(legend[i].x - 21 + 12, 110, { color: legend[i].textColor ?? 'var(--sage-80)', lineHeight: '18px', whiteSpace: 'nowrap' })}>{t}</Text>
          </div>
        ))}
      </Card>

      {/* Best streak */}
      <Card top={906} height={103}>
        <Text variant="section" style={abs(20, 15, sec)}>BEST STREAK</Text>
        <Text variant="stat" color="var(--green-deep)" style={abs(33, 33)}>{d.bestStreak}</Text>
        <Text variant="body" color="var(--sage-70)" style={abs(64, 45)}>{d.bestStreakLabel}</Text>
        {Array.from({ length: 13 }, (_, i) => (
          <motion.span
            key={i}
            initial={false}
            animate={{ opacity: active || reduce ? 1 : 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.25, delay: 0.3 + i * 0.03 }}
            style={abs(65 + i * 15, 76, {
              width: 10,
              height: 10,
              boxSizing: 'border-box',
              borderRadius: '50%',
              background: i < 2 ? 'var(--orange)' : 'transparent',
              border: i < 2 ? 'none' : '1px solid var(--green-deep)',
            })}
          />
        ))}
      </Card>

      {/* Tiles */}
      {d.tiles.map((t, i) => (
        <div key={t.label} style={abs(21 + i * 123, T(1039))}>
          <StatTile {...t} width={tileW} height={tileH} valueColor={i === 0 ? undefined : 'var(--green-deep)'} />
        </div>
      ))}
    </View>
  );
}
