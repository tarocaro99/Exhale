// Pods — one screen, 4 swipeable planet pages (Figma 231:3916 / 3986 / 4056 / 4131). §6.7
// Header stays fixed above the Pager; halftone + planet + avatars move with each page.
import { Screen } from '../components/Screen';
import { Header } from '../components/Header';
import { Pager } from '../components/Pager';
import { Backdrop } from '../components/Backdrop';
import type { BackdropName } from '../components/Backdrop';
import { PodAvatar } from '../components/PodAvatar';
import { useApp } from '../store/app';
import type { PodId } from '../store/app';
import { useNav } from '../navigation/useNav';
import { useOverscrollSwipe } from '../navigation/useOverscrollSwipe';
import { podStatusCopy } from '../data/mock';

interface Av {
  x: number; // centre, frame pt
  y: number;
  color: string;
  dim?: boolean;
}

// Centres/colours measured from the frame renders (ring centre, ±1pt). Dim = ~60% opacity rings.
const C = {
  coral: 'var(--coral)',
  yellow: 'var(--yellow)',
  green: 'var(--green)',
  blue: 'var(--blue)',
  pink: 'var(--pink)',
};
const AVATARS: Record<PodId, Av[]> = {
  1: [
    { x: 57.5, y: 481.5, color: C.coral },
    { x: 251, y: 416.5, color: C.blue, dim: true },
    { x: 337.5, y: 491.5, color: C.green },
  ],
  2: [
    { x: 122.5, y: 479.5, color: C.blue },
    { x: 240.5, y: 416.5, color: C.yellow, dim: true },
    { x: 353, y: 431.5, color: C.green, dim: true },
    { x: 280.5, y: 479.5, color: C.pink },
  ],
  3: [
    { x: 39.5, y: 483, color: C.pink },
    { x: 116.5, y: 436.5, color: C.yellow },
    { x: 201, y: 423, color: C.green },
    { x: 286.5, y: 436.5, color: C.coral },
    { x: 362, y: 483, color: C.blue },
  ],
  4: [
    { x: 148.5, y: 354.5, color: C.coral },
    { x: 252.5, y: 354.5, color: C.yellow, dim: true },
    { x: 56.5, y: 400.5, color: C.blue, dim: true },
    { x: 349.5, y: 401, color: C.green, dim: true },
    { x: 118.5, y: 444, color: C.yellow },
    { x: 203, y: 430.5, color: C.green },
    { x: 288.5, y: 444.5, color: C.coral },
    { x: 41, y: 491, color: C.pink },
    { x: 364, y: 491, color: C.blue },
  ],
};

const planets: BackdropName[] = ['pods-1', 'pods-2', 'pods-3', 'pods-4']; // full-frame halftone + planet

const hdrCss = `.pods-hdr{pointer-events:none}.pods-hdr button{pointer-events:auto}`;

export default function Pods() {
  const nav = useNav();
  const selected = useApp((s) => s.selectedPod);
  const setSelected = useApp((s) => s.setSelectedPod);
  const index = selected - 1;
  const go = (i: number) => setSelected((i + 1) as PodId);
  // Pod Status continues the planet (PS frames), so it rises from below: tap, or swipe/scroll up past the bottom.
  const open = (id: number) => nav.rise(`/pods/${id}`);
  const swipe = useOverscrollSwipe({ onUp: () => open(selected) });

  return (
    <Screen tab="pods" frameHeight={874} rootProps={swipe} dots={{ count: 4, active: index, onSelect: go }}>
      {/* Pager spans the full 874pt frame inside the vertical scroll (pages pan horizontally, the screen vertically). */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 'max(100%, calc(var(--top-inset) - 58px + 874px))' }}>
      <Pager
        count={4}
        index={index}
        onIndexChange={go}
        renderPage={(i) => {
          const id = (i + 1) as PodId;
          return (
            <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
              <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
                <Backdrop name={planets[i]} />
              </div>
              <button
                type="button"
                aria-label={`Open pod ${id}`}
                onClick={() => open(id)}
                style={{ position: 'absolute', left: 0, right: 0, top: 540, bottom: 0, background: 'transparent', border: 0, padding: 0, cursor: 'pointer' }}
              />
              {AVATARS[id].map((a, n) => (
                <div
                  key={n}
                  style={{ position: 'absolute', left: a.x - 20, top: a.y - 20, width: 40, height: 40, opacity: a.dim ? 0.6 : 1 }}
                >
                  <PodAvatar color={a.color} bobDelay={(n * 0.55) % 3.2} onPress={() => open(id)} aria-label={`Open pod ${id}`} />
                </div>
              ))}
            </div>
          );
        }}
      />
      </div>
      <style>{hdrCss}</style>
      <div className="pods-hdr" style={{ position: 'relative', zIndex: 2 }}>
        <Header title={podStatusCopy.podsTitle} subtitle={podStatusCopy.podsSubtitle} action="menu" />
      </div>
    </Screen>
  );
}
