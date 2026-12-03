// Home ring orb — Figma group 231:2992 (191×191 core, faint outer ring to r≈95), kept live so it can breathe.
// Ring radii/strokes measured from exhale-assets/frames/231-2920_home.png (centre x=200, y=429).
// TODO(design): replace the measured ring list with exact values once orb-rings.svg (231:2992) is exported.
import { motion, useReducedMotion } from 'framer-motion';

interface Ring {
  r: number;
  width: number;
  dash?: [number, number];
  opacity: number;
  glow: number; // drop-shadow blur px
}

const RINGS: Ring[] = [
  { r: 95, width: 1, dash: [5, 5], opacity: 0.55, glow: 0 },
  { r: 86, width: 3, dash: [10, 8], opacity: 1, glow: 6 },
  { r: 80, width: 1, opacity: 0.5, glow: 0 },
  { r: 68, width: 2, opacity: 1, glow: 7 },
  { r: 55, width: 3, dash: [9, 7], opacity: 1, glow: 5 },
  { r: 47, width: 1.5, opacity: 0.9, glow: 4 },
  { r: 30, width: 2, dash: [7, 6], opacity: 0.95, glow: 4 },
];

const SIZE = 200; // viewBox covering r=95 + stroke/glow headroom
const C = SIZE / 2;
const BREATH = 4; // s inhale, 4 s exhale (§6.3)

export function Orb() {
  const reduce = useReducedMotion();
  return (
    <motion.svg
      width={SIZE}
      height={SIZE}
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      aria-hidden
      style={{ overflow: 'visible' }}
      animate={reduce ? undefined : { scale: [1, 1.05, 1] }}
      transition={reduce ? undefined : { duration: BREATH * 2, repeat: Infinity, ease: 'easeInOut' }}
    >
      <defs>
        <radialGradient id="orb-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.3" />
          <stop offset="70%" stopColor="#FFFFFF" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={C} cy={C} r={90} fill="url(#orb-core)" />
      {RINGS.map((ring, i) => (
        <motion.circle
          key={ring.r}
          cx={C}
          cy={C}
          r={ring.r}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={ring.width}
          strokeDasharray={ring.dash?.join(' ')}
          strokeLinecap="round"
          style={{
            filter: ring.glow ? `drop-shadow(0 0 ${ring.glow}px #FFFFFF)` : undefined,
            transformOrigin: `${C}px ${C}px`,
          }}
          initial={{ opacity: ring.opacity }}
          // Staggered opacity breathing gives the organic ripple; transform stays on the svg.
          animate={reduce ? undefined : { opacity: [ring.opacity * 0.7, ring.opacity, ring.opacity * 0.7] }}
          transition={reduce ? undefined : { duration: BREATH * 2, repeat: Infinity, ease: 'easeInOut', delay: i * 0.18 }}
        />
      ))}
    </motion.svg>
  );
}
