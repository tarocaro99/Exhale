// Native-style stack over react-router: push/pop slides, tab crossfades,
// and iOS swipe-from-left-edge to go back (§2, §7.4). Architect-owned.
import { stackInfo } from './stackInfo';
import { appZoom } from '../components/DeviceFrame';
import { useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import type { Location } from 'react-router-dom';
import type { NavState } from './useNav';
import { spring } from '../theme/tokens';

/** Paths that share one mounted screen (internal swipes) map to the same key. */
export function screenKey(pathname: string): string {
  if (pathname.startsWith('/stats')) return 'stats';
  if (pathname === '/login' || pathname === '/signup') return 'auth';
  if (/^\/pods\/\d/.test(pathname)) return 'pod-status';
  return pathname;
}

// rise/sink: vertical push/pop between the Pods planet and its Pod Status (the PS frames continue the planet).
type Dir = 'push' | 'pop' | 'fade' | 'none' | 'rise' | 'sink';

const EDGE = 24; // px from left edge that starts a back swipe
const PARALLAX = 0.3; // underlying screen offset, like UINavigationController

const variants = {
  initial: (d: Dir) =>
    d === 'push'
      ? { x: '100%', y: 0, opacity: 1 }
      : d === 'pop'
        ? { x: `-${PARALLAX * 100}%`, y: 0, opacity: 1 }
        : d === 'rise'
          ? { y: '100%', x: 0, opacity: 1 }
          : d === 'sink'
            ? { y: `-${PARALLAX * 100}%`, x: 0, opacity: 1 }
            : d === 'fade'
              ? { opacity: 0, x: 0, y: 0 }
              : { x: 0, y: 0, opacity: 1 },
  animate: { x: 0, y: 0, opacity: 1 },
  exit: (d: Dir) =>
    d === 'push'
      ? { x: `-${PARALLAX * 100}%`, opacity: 1 }
      : d === 'pop'
        ? { x: '100%', opacity: 1 }
        : d === 'rise'
          ? { y: `-${PARALLAX * 100}%`, opacity: 1 }
          : d === 'sink'
            ? { y: '100%', opacity: 1 }
            : d === 'fade'
              ? { opacity: 0 }
              : { opacity: 1, transition: { duration: 0 } },
};

interface Props {
  render: (location: Location) => ReactNode;
}

export function StackNavigator({ render }: Props) {
  const location = useLocation();
  const navType = useNavigationType();
  const navigate = useNavigate();

  // History stack of locations, so a back swipe can show the previous screen underneath.
  const stack = useRef<Location[]>([location]);
  const lastKey = useRef(location.key);
  const skipNextAnim = useRef(false);
  const [dir, setDir] = useState<Dir>('none');

  useLayoutEffect(() => {
    if (location.key === lastKey.current) return;
    lastKey.current = location.key;
    const s = stack.current;
    const state = (location.state ?? {}) as NavState;
    let d: Dir;
    if (navType === 'PUSH') {
      s.push(location);
      d = state.rise ? 'rise' : 'push';
    } else if (navType === 'REPLACE') {
      s[s.length - 1] = location;
      d = state.silent ? 'none' : state.sink ? 'sink' : 'fade';
    } else {
      const i = s.findIndex((l) => l.key === location.key);
      if (i >= 0) {
        // Popping a screen that rose in sinks it back down.
        const top = s[s.length - 1];
        d = ((top?.state ?? {}) as NavState).rise ? 'sink' : 'pop';
        s.length = i + 1;
      } else {
        s.push(location);
        d = 'push';
      }
    }
    if (skipNextAnim.current) {
      skipNextAnim.current = false;
      d = 'none';
    }
    setDir(d);
  }, [location, navType]);

  // ---- Edge swipe back ----
  const containerRef = useRef<HTMLDivElement>(null);
  const dragX = useMotionValue(0);
  const [dragging, setDragging] = useState(false);
  const underX = useTransform(dragX, (x) => {
    const w = containerRef.current?.clientWidth ?? 402;
    return -PARALLAX * w + (x / w) * PARALLAX * w;
  });
  const shade = useTransform(dragX, (x) => 0.25 * (1 - x / (containerRef.current?.clientWidth ?? 402)));
  const gesture = useRef<{ id: number; x0: number; y0: number; t0: number; engaged: boolean } | null>(null);

  const canGoBack = stack.current.length > 1;
  const prevLocation = canGoBack ? stack.current[stack.current.length - 2] : null;
  stackInfo.prevPath = prevLocation?.pathname ?? null;

  const onPointerDownCapture = (e: React.PointerEvent) => {
    if (!canGoBack || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (e.clientX - rect.left > EDGE) return;
    gesture.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: performance.now(), engaged: false };
    e.stopPropagation(); // edge wins over inner carousels
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = (e.clientX - g.x0) / appZoom();
    const dy = (e.clientY - g.y0) / appZoom();
    if (!g.engaged) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
        gesture.current = null;
        return;
      }
      if (dx > 8) {
        g.engaged = true;
        setDragging(true);
        (e.target as Element).setPointerCapture?.(e.pointerId);
      }
      return;
    }
    dragX.set(Math.max(0, dx));
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const g = gesture.current;
    gesture.current = null;
    if (!g || !g.engaged) return;
    const w = containerRef.current?.clientWidth ?? 402;
    const dx = (e.clientX - g.x0) / appZoom();
    const v = dx / Math.max(1, performance.now() - g.t0); // px/ms
    if (dx > w * 0.35 || v > 0.5) {
      animate(dragX, w, { ...spring, velocity: v * 1000 }).then(() => {
        skipNextAnim.current = true;
        navigate(-1);
        requestAnimationFrame(() => {
          dragX.set(0);
          setDragging(false);
        });
      });
    } else {
      animate(dragX, 0, spring).then(() => setDragging(false));
    }
  };

  const key = screenKey(location.pathname);

  return (
    <div
      ref={containerRef}
      style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: 'var(--bg)' }}
      onPointerDownCapture={onPointerDownCapture}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {dragging && prevLocation && (
        <motion.div style={{ position: 'absolute', inset: 0, x: underX }} aria-hidden>
          {render(prevLocation)}
          <motion.div style={{ position: 'absolute', inset: 0, background: '#000', opacity: shade, pointerEvents: 'none' }} />
        </motion.div>
      )}
      <AnimatePresence initial={false} custom={dir}>
        <motion.div
          key={key}
          custom={dir}
          variants={variants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={dir === 'fade' ? { duration: 0.2 } : dir === 'none' ? { duration: 0 } : spring}
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: dir === 'pop' || dir === 'sink' ? 0 : 1,
            boxShadow: dragging ? '-8px 0 24px rgba(0,0,0,0.5)' : undefined,
            ...(dragging ? { x: dragX } : {}),
          }}
        >
          {render(location)}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
