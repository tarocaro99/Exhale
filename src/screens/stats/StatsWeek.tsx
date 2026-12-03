// Stats — Week range (Figma 231:3387). Header + range control + by-day dot chart card + 2×2 stat grid.
// Coordinates: wrapper starts at frame y=58, so frame y − 58 for absolute children.
import { useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import type { RangePageProps } from '../Stats';
import { Header } from '../../components/Header';
import { SegmentedControl } from '../../components/SegmentedControl';
import { StatTile } from '../../components/StatTile';
import { Pressable, Text, View } from '../../components/primitives';
import { statsWeek } from '../../data/mock';

// Dots per weekday column (M T W T F S S), measured from the frame.
const COUNTS = [7, 9, 11, 9, 7, 4, 2];
const DOT = 8;
const PITCH = 12;
const COL_PITCH = 48;
// Intensity by row from the bottom: gold → amber → orange → red.
const rowColor = (i: number) =>
  i < 3 ? 'var(--gold)' : i < 6 ? 'var(--amber)' : i < 9 ? 'var(--orange)' : 'var(--red-2)';

const ZOOM_MIN = 0.8;
const ZOOM_MAX = 1.4;
const ZOOM_STEP = 0.2;

const TILE_POS: [number, number][] = [
  [21, 600],
  [205, 600],
  [21, 685],
  [205, 685],
];

// Side scale legend dots (frame x=362 centre, 9px, 19 pitch). Last is a muted slate with no token.
const LEGEND = ['var(--red-2)', 'var(--orange)', 'var(--amber)', 'var(--gold)', 'rgb(74 80 94)'];

function ZoomButton({ kind, onPress, disabled }: { kind: 'plus' | 'minus'; onPress: () => void; disabled: boolean }) {
  const plus = kind === 'plus';
  const stroke = 'var(--sage-36)';
  return (
    <Pressable
      hitSlop44
      feedback="opacity"
      disabled={disabled}
      aria-label={plus ? 'Zoom in' : 'Zoom out'}
      onPress={onPress}
      style={{ position: 'absolute', left: 329, top: plus ? 43 : 179, width: 26, height: plus ? 24 : 20, opacity: disabled ? 0.5 : undefined }}
    >
      <svg width="26" height={plus ? 24 : 20} viewBox={plus ? '0 0 26 24' : '0 0 26 20'} fill="none" stroke={stroke} strokeWidth="1.2">
        {plus ? (
          <>
            <path d="M0.6 13 A12.4 12.4 0 0 1 25.4 13" />
            <path d="M10.5 14.5h5v-3.5h-1.5v-3.5h-2v3.5h-1.5z" />
          </>
        ) : (
          <>
            <rect x="8" y="0.6" width="10" height="3" />
            <path d="M0.6 7 A12.4 12.4 0 0 0 25.4 7" />
          </>
        )}
      </svg>
    </Pressable>
  );
}

export default function StatsWeek({ onRangeChange }: RangePageProps) {
  const reduce = useReducedMotion();
  const [zoom, setZoom] = useState(1);
  const step = (d: number) => setZoom((z) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round((z + d) * 100) / 100)));

  return (
    <View style={{ position: 'relative', height: 871 }}>
      <Header title={statsWeek.title} subtitle={statsWeek.subtitle} action="menu" />

      <View style={{ position: 'absolute', left: 21, top: 147 }}>
        <SegmentedControl
          options={[{ value: 'day', label: 'DAY' }, { value: 'week', label: 'WEEK' }, { value: 'month', label: 'MONTH' }]}
          value="week"
          onChange={onRangeChange}
        />
      </View>

      {/* Chart card 21,315 → 360×307. Fill is a translucent dark glass over the backdrop (no token). */}
      <View
        style={{
          position: 'absolute',
          left: 21,
          top: 257,
          width: 360,
          height: 307,
          borderRadius: 'var(--r-30)',
          background: 'rgb(0 0 0 / 0.62)',
          overflow: 'hidden',
        }}
      >
        <View row style={{ position: 'absolute', left: 18, top: 31, alignItems: 'baseline' }}>
          <Text variant="section" color="var(--sage)" style={{ fontSize: 14, letterSpacing: '0.14em' }}>
            THIS WEEK
          </Text>
          <Text variant="section" color="var(--sage)" style={{ fontSize: 14, margin: '0 6px' }}>
            ·
          </Text>
          <Text variant="body" color="var(--sage-80)" style={{ fontSize: 14 }}>
            by day
          </Text>
        </View>

        {statsWeek.days.map((_, c) => (
          <View key={c} style={{ position: 'absolute', left: 19 + COL_PITCH * c, top: 0, width: DOT, height: 245 }}>
            {Array.from({ length: COUNTS[c] }, (_, i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: 0,
                  bottom: 0,
                  width: DOT,
                  height: DOT,
                  borderRadius: '50%',
                  background: rowColor(i),
                  transform: `translateY(${-i * PITCH * zoom}px)`,
                  transition: reduce ? 'none' : 'transform 220ms ease',
                }}
              />
            ))}
          </View>
        ))}

        {statsWeek.days.map((d, c) => (
          <Text
            key={c}
            variant="mono-axis"
            color="var(--sage-70)"
            style={{ position: 'absolute', left: 23 + COL_PITCH * c - 12, top: 260, width: 24, textAlign: 'center' }}
          >
            {d}
          </Text>
        ))}

        {/* Side scale */}
        {LEGEND.map((c, i) => (
          <div key={i} style={{ position: 'absolute', left: 336, top: 78 + 19 * i + 0.5, width: 9, height: 9, borderRadius: '50%', background: c }} />
        ))}
        <ZoomButton kind="plus" onPress={() => step(ZOOM_STEP)} disabled={zoom >= ZOOM_MAX} />
        <ZoomButton kind="minus" onPress={() => step(-ZOOM_STEP)} disabled={zoom <= ZOOM_MIN} />
      </View>

      {statsWeek.tiles.map((t, i) => (
        <View key={t.label} style={{ position: 'absolute', left: TILE_POS[i][0], top: TILE_POS[i][1] }}>
          <StatTile {...t} width={176} height={77} radius="var(--r-20)" />
        </View>
      ))}
    </View>
  );
}
