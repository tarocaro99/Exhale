// PodAvatar — Figma 231:3981 (40×40): two concentric accent rings + small face, glowing. §5.10
// Optional idle "bob" for the Pods planet page (§6.7).
import type { CSSProperties } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Pressable } from './primitives';

export interface PodAvatarProps {
  /** Ring colour (CSS colour / token). */
  color: string;
  size?: number;
  /** Seconds of stagger for the idle float; omit to disable bobbing. */
  bobDelay?: number;
  onPress?: () => void;
  'aria-label'?: string;
}

export function PodAvatar({ color, size = 40, bobDelay, onPress, ...rest }: PodAvatarProps) {
  const reduce = useReducedMotion();
  const bob = bobDelay !== undefined && !reduce;
  // Measured from 231:3981 (54×54): outer ring Ø40, inner ring Ø30, eyes 2×2 at ±4.5 / y-3.5 from centre,
  // mouth 12×2 at y+4. All strokes 1px, glow ~7px. Dimensions scale with `size` (design = 40).
  const k = size / 40;
  const ring = (d: number, glow: string) => (
    <span
      style={{
        position: 'absolute',
        left: (size - d * k) / 2,
        top: (size - d * k) / 2,
        width: d * k,
        height: d * k,
        boxSizing: 'border-box',
        borderRadius: '50%',
        border: `1px solid ${color}`,
        boxShadow: glow, // white outer glow on each ring (supplied avatar export); inside stays clear
      }}
    />
  );
  const dot = (dx: number): CSSProperties => ({
    position: 'absolute',
    left: size / 2 + (dx - 1) * k,
    top: size / 2 - 4.5 * k,
    width: 2 * k,
    height: 2 * k,
    borderRadius: '50%',
    background: color,
  });
  const face = (
    <motion.div
      animate={bob ? { y: [0, -4, 0] } : undefined}
      transition={bob ? { duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: bobDelay } : undefined}
      style={{ position: 'relative', width: size, height: size }}
    >
      {ring(40, `0 0 ${7 * k}px rgb(255 255 255 / 0.3)`)}
      {ring(30, `0 0 ${6 * k}px rgb(255 255 255 / 0.3)`)}
      <span style={dot(-4.5)} />
      <span style={dot(4.5)} />
      <span style={{ position: 'absolute', left: size / 2 - 6 * k, top: size / 2 + 3.5 * k, width: 12 * k, height: 2 * k, borderRadius: k, background: color }} />
    </motion.div>
  );
  if (!onPress) return face;
  return (
    <Pressable hitSlop44 onPress={onPress} aria-label={rest['aria-label'] ?? 'Open pod'}>
      {face}
    </Pressable>
  );
}
