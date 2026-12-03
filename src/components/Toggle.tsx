// Toggle — iOS UISwitch behaviour; ON fill = --grad-toggle-on. §5.8
// Geometry measured from 231:4943: track 52×30 (x323–374, y99–128), knob 26 inset 2.
// The frame shows the gradient running blue (left) → green (right), the reverse of the token's
// stop order, so the gradient layer is mirrored with scaleX(-1) rather than redefining colours.
import { motion, useReducedMotion } from 'framer-motion';
import { haptic } from '../store/app';

export interface ToggleProps {
  value: boolean;
  onChange: (v: boolean) => void;
  'aria-label': string;
}

const W = 52;
const H = 30;
const K = 26;
const PAD = 2;

export function Toggle({ value, onChange, ...rest }: ToggleProps) {
  const reduce = useReducedMotion();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={value}
      aria-label={rest['aria-label']}
      className="hit44"
      onClick={() => {
        haptic();
        onChange(!value);
      }}
      style={{ position: 'relative', width: W, height: H, borderRadius: H / 2, padding: 0, flex: 'none', overflow: 'hidden' }}
    >
      <span style={{ position: 'absolute', inset: 0, background: 'rgb(120 120 128 / 0.32)' }} />
      <motion.span
        initial={false}
        animate={{ opacity: value ? 1 : 0 }}
        transition={{ duration: reduce ? 0 : 0.25 }}
        style={{ position: 'absolute', inset: 0, background: 'var(--grad-toggle-on)', transform: 'scaleX(-1)' }}
      />
      <motion.span
        initial={false}
        animate={{ x: value ? W - K - PAD : PAD }}
        transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 500, damping: 35 }}
        style={{
          position: 'absolute',
          top: PAD,
          left: 0,
          width: K,
          height: K,
          borderRadius: '50%',
          background: '#fff',
          boxShadow: '0 3px 8px rgb(0 0 0 / 0.15), 0 3px 1px rgb(0 0 0 / 0.06)',
        }}
      />
    </button>
  );
}
