// StatTile — rounded card, 1px --sage stroke, big number + small label. §5.9
// Used in the Stats 2×2 grid and the Month 3-up row.
import { Text, View } from './primitives';
import type { StatTileData } from '../data/types';

export interface StatTileProps extends StatTileData {
  width: number;
  height: number;
  /** Number colour (default --sage). Month SKIPPED / AVG CALM use --green-deep. */
  valueColor?: string;
  radius?: number | string;
}

export function StatTile({ value, unit, label, width, height, valueColor = 'var(--sage)', radius = 'var(--r-20)' }: StatTileProps) {
  return (
    <View
      style={{
        width,
        height,
        borderRadius: radius,
        border: '1px solid var(--cream)', // measured: 254,255,204
        padding: '12px 13px 14px',
        justifyContent: 'space-between',
      }}
    >
      <Text variant="stat" color={valueColor}>
        {value}
        {unit && (
          <Text variant="caption" color={valueColor} style={{ position: 'relative', top: 4, marginLeft: 1 }}>
            {unit}
          </Text>
        )}
      </Text>
      <Text variant="label" color="var(--sage-70)" style={{ letterSpacing: '0.28em' }}>
        {label}
      </Text>
    </View>
  );
}
