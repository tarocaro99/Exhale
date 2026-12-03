// iOS-style wheel time picker in a bottom sheet (hour / minute / AM-PM, scroll-snap columns).
import { useEffect, useRef, useState } from 'react';
import { Sheet } from '../../components/Sheet';
import { PrimaryButton } from '../../components/PrimaryButton';
import { Text, View } from '../../components/primitives';

const ITEM = 40;
const VISIBLE = 5;

const HOURS = Array.from({ length: 12 }, (_, i) => String(i + 1));
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));
const MERIDIEM = ['AM', 'PM'];

function Wheel({ items, index, onIndex, label, width }: { items: string[]; index: number; onIndex: (i: number) => void; label: string; width: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = index * ITEM;
    return () => window.clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div
      ref={ref}
      role="listbox"
      aria-label={label}
      onScroll={(e) => {
        const top = e.currentTarget.scrollTop;
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => onIndex(Math.max(0, Math.min(items.length - 1, Math.round(top / ITEM)))), 80);
      }}
      style={{ width, height: ITEM * VISIBLE, overflowY: 'auto', scrollSnapType: 'y mandatory', scrollbarWidth: 'none', overscrollBehavior: 'contain', padding: `${ITEM * 2}px 0` }}
    >
      {items.map((it, i) => (
        <div
          key={it}
          role="option"
          aria-selected={i === index}
          onClick={() => ref.current?.scrollTo({ top: i * ITEM, behavior: 'smooth' })}
          style={{ height: ITEM, scrollSnapAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: i === index ? 1 : 0.5 }}
        >
          <Text variant="mono-big" color="var(--text)">
            {it}
          </Text>
        </div>
      ))}
    </div>
  );
}

/** value is "HH:mm" (24h); onDone returns the same format. */
export function TimePicker({ open, value, onClose, onDone }: { open: boolean; value: string; onClose: () => void; onDone: (v: string) => void }) {
  const [h24, m] = value.split(':').map(Number);
  const [hour, setHour] = useState(h24 % 12 === 0 ? 11 : (h24 % 12) - 1);
  const [minute, setMinute] = useState(m);
  const [mer, setMer] = useState(h24 >= 12 ? 1 : 0);

  // Re-sync when reopened.
  useEffect(() => {
    if (open) {
      setHour(h24 % 12 === 0 ? 11 : (h24 % 12) - 1);
      setMinute(m);
      setMer(h24 >= 12 ? 1 : 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const done = () => {
    const h = ((hour + 1) % 12) + (mer ? 12 : 0);
    onDone(`${String(h).padStart(2, '0')}:${String(minute).padStart(2, '0')}`);
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} height={380} aria-label="Daily trigger time">
      <View style={{ alignItems: 'center', gap: 16 }}>
        <Text variant="section" color="var(--text)">
          Daily trigger time
        </Text>
        <div style={{ position: 'relative', display: 'flex', gap: 8 }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: ITEM * 2, height: ITEM, borderRadius: 'var(--r-10)', background: 'rgb(255 255 255 / 0.12)', pointerEvents: 'none' }} />
          <Wheel items={HOURS} index={hour} onIndex={setHour} label="Hour" width={80} />
          <Wheel items={MINUTES} index={minute} onIndex={setMinute} label="Minute" width={80} />
          <Wheel items={MERIDIEM} index={mer} onIndex={setMer} label="AM or PM" width={80} />
        </div>
        <PrimaryButton label="Done" onPress={done} width={300} />
      </View>
    </Sheet>
  );
}
