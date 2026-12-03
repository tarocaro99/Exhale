// LiveClock — the Settings "Daily trigger time" clock icon (42×42), redrawn as vector from the
// supplied export and driven by the device's real time: hour, minute and a sweeping coral second hand.
// Dial geometry measured from the export: ring r≈20.5, 12 hour ticks (cardinals longer), hour hand
// 10.5 long, minute hand 14.5 long, second hand ~15 long in --coral at low opacity.
import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

const C = 21; // centre of the 42×42 box

function angles(d: Date) {
  const ms = d.getMilliseconds();
  const s = d.getSeconds() + ms / 1000;
  const m = d.getMinutes() + s / 60;
  const h = (d.getHours() % 12) + m / 60;
  return { h: h * 30, m: m * 6, s: s * 6 };
}

export function LiveClock({ size = 42 }: { size?: number }) {
  const reduce = useReducedMotion();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let raf = 0;
    let timer = 0;
    if (reduce) {
      // Discrete once-a-second tick, aligned to the wall clock.
      const tick = () => {
        setNow(new Date());
        timer = window.setTimeout(tick, 1000 - (Date.now() % 1000));
      };
      tick();
      return () => window.clearTimeout(timer);
    }
    const loop = () => {
      setNow(new Date());
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    // Resync after the tab/app returns from background.
    const onVis = () => document.visibilityState === 'visible' && setNow(new Date());
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [reduce]);

  const a = angles(now);
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const cardinal = i % 3 === 0;
    return (
      <line
        key={i}
        x1={C}
        y1={C - 20.4}
        x2={C}
        y2={C - (cardinal ? 16.6 : 17.8)}
        strokeWidth={2}
        transform={`rotate(${i * 30} ${C} ${C})`}
      />
    );
  });

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 42 42"
      role="img"
      aria-label={`Clock, ${now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`}
      style={{ display: 'block', overflow: 'visible' }}
    >
      <g stroke="#FFFFFF" fill="none" strokeLinecap="butt">
        <circle cx={C} cy={C} r={20.4} strokeWidth={1.1} />
        {ticks}
        <line x1={C} y1={C} x2={C} y2={C - 10.5} strokeWidth={1.6} transform={`rotate(${a.h} ${C} ${C})`} />
        <line x1={C} y1={C} x2={C} y2={C - 14.5} strokeWidth={1.4} transform={`rotate(${a.m} ${C} ${C})`} />
      </g>
      <line
        x1={C}
        y1={C + 2.5}
        x2={C}
        y2={C - 15}
        stroke="var(--coral)"
        strokeOpacity={0.55}
        strokeWidth={0.8}
        strokeLinecap="round"
        transform={`rotate(${a.s} ${C} ${C})`}
      />
    </svg>
  );
}
