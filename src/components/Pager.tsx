// Pager — horizontal swipe between pages (Stats ranges, Pods planets, Pod Status pods). Architect-owned.
// Each page fills the pager; pages own their vertical scroll. Neighbouring pages render for the swipe.
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { animate, motion, useMotionValue } from 'framer-motion';
import { spring } from '../theme/tokens';

export interface PagerProps {
  count: number;
  index: number;
  onIndexChange: (i: number) => void;
  renderPage: (i: number, active: boolean) => ReactNode;
}

export function Pager({ count, index, onIndexChange, renderPage }: PagerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(402);
  const x = useMotionValue(-index * 402);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth || 402));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Follow external index changes (segmented control, dots) and width changes.
  useEffect(() => {
    const controls = animate(x, -index * w, spring);
    return () => controls.stop();
  }, [index, w, x]);

  return (
    <div ref={ref} style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <motion.div
        drag="x"
        dragDirectionLock
        dragConstraints={{ left: -(count - 1) * w, right: 0 }}
        dragElastic={0.15}
        dragMomentum={false}
        onDragEnd={(_, info) => {
          let next = index;
          if (info.offset.x < -w * 0.25 || info.velocity.x < -400) next = Math.min(count - 1, index + 1);
          else if (info.offset.x > w * 0.25 || info.velocity.x > 400) next = Math.max(0, index - 1);
          if (next !== index) onIndexChange(next);
          else animate(x, -index * w, spring);
        }}
        style={{ x, position: 'absolute', top: 0, bottom: 0, left: 0, width: w * count, display: 'flex', touchAction: 'pan-y' }}
      >
        {Array.from({ length: count }, (_, i) => (
          <div key={i} style={{ position: 'relative', width: w, height: '100%', flex: 'none' }} aria-hidden={i !== index}>
            {Math.abs(i - index) <= 1 ? renderPage(i, i === index) : null}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

/** Vertical scroll container for one page, with the same insets as <Screen>. */
export function PageScroll({ children, hasDots = true, background }: { children: ReactNode; hasDots?: boolean; background?: ReactNode }) {
  const bottomPad = 'calc(var(--tabbar-content-h) + var(--bottom-inset))';
  return (
    <div
      data-scroll
      style={{
        position: 'absolute',
        inset: 0,
        overflowX: 'hidden',
        overflowY: 'auto',
        overscrollBehavior: 'contain',
        WebkitOverflowScrolling: 'touch',
        paddingTop: 'var(--top-inset)',
        paddingBottom: hasDots ? `calc(${bottomPad} + 34px)` : bottomPad,
        zIndex: 0,
      }}
    >
      {background && (
        <div aria-hidden style={{ position: 'absolute', left: 0, right: 0, top: 0, minHeight: '100%', zIndex: -1, pointerEvents: 'none' }}>
          {background}
        </div>
      )}
      {children}
    </div>
  );
}
