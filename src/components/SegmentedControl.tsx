// SegmentedControl ("RangeControl", 360×50) — pill, 1px white stroke, filled animated thumb. §5.5
// Also used for the LOG IN | SIGN UP auth pill (variant "auth").
import { motion } from 'framer-motion';
import { Pressable, Text, View } from './primitives';
import { spring } from '../theme/tokens';

export interface SegmentedControlProps<T extends string> {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  /** "range" = stats DAY/WEEK/MONTH; "auth" = light-filled LOG IN / SIGN UP pill. */
  variant?: 'range' | 'auth';
  width?: number;
  height?: number;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  variant = 'range',
  width = 360,
  height = 50,
}: SegmentedControlProps<T>) {
  const idx = Math.max(0, options.findIndex((o) => o.value === value));
  const segW = (width - 8) / options.length;
  const thumbBg = variant === 'auth' ? 'var(--sage)' : 'var(--bg-overlay)'; // range thumb: dark translucent (measured)
  const activeColor = variant === 'auth' ? 'var(--surface-3)' : 'var(--sage)';

  return (
    <View
      row
      role="tablist"
      style={{
        position: 'relative',
        width,
        height,
        borderRadius: 'var(--r-70)',
        border: variant === 'auth' ? '1px solid var(--text)' : '1px solid var(--cream)',
        padding: 3,
        alignItems: 'stretch',
      }}
    >
      <motion.div
        aria-hidden
        initial={false}
        animate={{ x: idx * segW }}
        transition={spring}
        style={{ position: 'absolute', top: 3, left: 3, bottom: 3, width: segW, borderRadius: 'var(--r-70)', background: thumbBg }}
      />
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            role="tab"
            aria-selected={active}
            feedback="none"
            onPress={() => !active && onChange(o.value)}
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center', position: 'relative', zIndex: 1 }}
          >
            <Text variant={active ? 'segment-active' : 'segment'} color={active ? activeColor : variant === 'auth' ? 'var(--text)' : 'var(--sage-70)'}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
