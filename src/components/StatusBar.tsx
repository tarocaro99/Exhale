// StatusBar — Figma 231:3001 (402×58). Desktop frame only.
// TODO(design): glyph geometry is approximated from reference/03-home.png pending the SVG export.
// The time is live (client request): device time in iOS style — 12-hour, no leading zero, no AM/PM.
import { useEffect, useState } from 'react';
import { Text, View } from './primitives';

const fmt = (d: Date) => `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`;

/** Current time, re-rendered exactly on each minute boundary (and on return from background). */
function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let t: number;
    const tick = () => {
      const d = new Date();
      setNow(d);
      t = window.setTimeout(tick, 60_000 - (d.getSeconds() * 1000 + d.getMilliseconds()) + 20);
    };
    tick();
    const onVis = () => {
      if (document.visibilityState === 'visible') {
        window.clearTimeout(t);
        tick();
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);
  return now;
}

export function StatusBar() {
  const now = useClock();
  return (
    <View
      row
      style={{ height: 58, alignItems: 'center', justifyContent: 'space-between', padding: '0 17px 0 17px' }}
      aria-hidden
    >
      <Text variant="mono-time" color="var(--text)">
        {fmt(now)}
      </Text>
      <View row style={{ gap: 5, alignItems: 'center' }}>
        {/* Frame renders: three white bars x=320–385, y=24–34. */}
        <span style={{ width: 18, height: 11, borderRadius: 2, background: 'var(--text)' }} />
        <span style={{ width: 16, height: 11, borderRadius: 2, background: 'var(--text)' }} />
        <span style={{ width: 24, height: 11, borderRadius: 4, background: 'var(--text)' }} />
      </View>
    </View>
  );
}
