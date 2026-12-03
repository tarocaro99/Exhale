// Swipe/scroll past the end of a screen to move on — "scroll up" from the Pods planet into its
// Pod Status, and pull down at the top of Pod Status to drop back to the planet.
// Only fires when the gesture STARTS with the page already at that edge, so ordinary scrolling
// that happens to reach the end never navigates. Works for touch, mouse drag and wheel/trackpad.
import { useRef } from 'react';
import type React from 'react';
import { appZoom } from '../components/DeviceFrame';

const SWIPE = 70; // pt of vertical travel
const WHEEL = 140; // accumulated wheel delta
const IDLE = 350; // ms of wheel silence that starts a new wheel gesture

function scroller(t: EventTarget | null): HTMLElement | null {
  return t instanceof Element ? (t.closest('[data-scroll]') as HTMLElement | null) : null;
}
const atBottom = (s: HTMLElement | null) => !s || s.scrollTop + s.clientHeight >= s.scrollHeight - 2;
const atTop = (s: HTMLElement | null) => !s || s.scrollTop <= 0;

export function useOverscrollSwipe({ onUp, onDown }: { onUp?: () => void; onDown?: () => void }) {
  const g = useRef<{ x: number; y: number; bottom: boolean; top: boolean } | null>(null);
  const wheel = useRef({ sum: 0, last: 0, bottom: false, top: false, done: false });

  const start = (x: number, y: number, t: EventTarget | null) => {
    // Sheets, dialogs and the header menu (portalled, but React events still bubble here) own their gestures.
    if (t instanceof Element && t.closest('[role="dialog"], #app-overlay, [data-no-overscroll]')) return;
    const s = scroller(t);
    g.current = { x, y, bottom: atBottom(s), top: atTop(s) };
  };
  const end = (x: number, y: number) => {
    const s0 = g.current;
    g.current = null;
    if (!s0) return;
    const dx = (x - s0.x) / appZoom();
    const dy = (y - s0.y) / appZoom();
    if (Math.abs(dy) < Math.abs(dx) * 1.5) return; // horizontal: the pager's
    if (onUp && s0.bottom && dy < -SWIPE) onUp();
    else if (onDown && s0.top && dy > SWIPE * 1.3) onDown();
  };

  return {
    onTouchStart: (e: React.TouchEvent) => e.touches.length === 1 && start(e.touches[0].clientX, e.touches[0].clientY, e.target),
    onTouchEnd: (e: React.TouchEvent) => e.changedTouches[0] && end(e.changedTouches[0].clientX, e.changedTouches[0].clientY),
    onPointerDown: (e: React.PointerEvent) => e.pointerType === 'mouse' && start(e.clientX, e.clientY, e.target),
    onPointerUp: (e: React.PointerEvent) => e.pointerType === 'mouse' && end(e.clientX, e.clientY),
    onWheel: (e: React.WheelEvent) => {
      const w = wheel.current;
      const now = performance.now();
      if (now - w.last > IDLE) {
        if (e.target instanceof Element && e.target.closest('[role="dialog"], #app-overlay, [data-no-overscroll]')) return;
        const s = scroller(e.target);
        Object.assign(w, { sum: 0, bottom: atBottom(s), top: atTop(s), done: false });
      }
      w.last = now;
      if (w.done) return;
      w.sum += e.deltaY;
      if (onUp && w.bottom && w.sum > WHEEL) {
        w.done = true;
        onUp();
      } else if (onDown && w.top && w.sum < -WHEEL * 1.3) {
        w.done = true;
        onDown();
      }
    },
  };
}
