// Desktop: centres the app in a 402×874 frame (radius 55) on #000 and draws the StatusBar.
// Phone: fills the screen; iOS draws the real status bar (black-translucent). §2, §5.1, §7.1–2.
//
// Proportions on every iPhone: the design canvas is 402pt wide (iPhone 17). On a phone we lay the app
// out at exactly 402 CSS px and zoom it to the screen width, so every asset, icon and card keeps its
// designed proportion (iPhone 17 = zoom 1, i.e. pixel-exact; 375-wide phones ≈ 0.93; 440-wide ≈ 1.09).
// Height fills the screen (content scrolls; the tab bar stays pinned). Gestures are corrected for the
// zoom via MotionConfig.transformPagePoint and appZoom().
import { useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';
import { StatusBar } from './StatusBar';
import styles from './DeviceFrame.module.css';

const DESIGN_W = 402;
const DESKTOP_MQ = '(min-width: 600px) and (min-height: 700px) and (hover: hover)';

let currentZoom = 1;
/** Current app zoom (CSS px of the 402 canvas per viewport px). Divide pointer deltas by this. */
export const appZoom = () => currentZoom;

export function DeviceFrame({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = window.matchMedia(DESKTOP_MQ);
    const update = () => {
      const z = mq.matches ? 1 : window.innerWidth / DESIGN_W;
      currentZoom = z;
      setZoom(z);
      if (mq.matches) {
        el.style.removeProperty('zoom');
        el.style.removeProperty('height');
      } else {
        el.style.setProperty('zoom', String(z));
        el.style.height = `${window.innerHeight / z}px`;
      }
      el.style.setProperty('--z', String(z));
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    mq.addEventListener('change', update);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
      mq.removeEventListener('change', update);
    };
  }, []);

  return (
    <MotionConfig transformPagePoint={zoom === 1 ? undefined : (p) => ({ x: p.x / zoom, y: p.y / zoom })}>
      <div className={styles.page}>
        <div ref={ref} className={styles.frame}>
          {children}
          {/* Portal target for menus that must sit above the tab bar and every screen layer. */}
          <div id="app-overlay" style={{ position: 'absolute', inset: 0, zIndex: 90, pointerEvents: 'none' }} />
          <div className={styles.statusBar}>
            <StatusBar />
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
