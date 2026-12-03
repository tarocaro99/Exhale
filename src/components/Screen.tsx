// Screen shell: background layer, own vertical scroll (rubber-band, §7.7), fixed PageDots + TabBar.
// Content coordinates match Figma: the scroll content starts at y=0 of the frame, with the
// status-bar area (58pt on desktop / safe-area on device) as top padding.
import type { HTMLAttributes, ReactNode } from 'react';
import { PageDots } from './PageDots';
import { TabBar } from './TabBar';
import type { TabKey } from './TabBar';

export interface ScreenProps {
  /** Background layer (usually <Backdrop>). Rendered inside the scroll content at frame y=0 so it scrolls with it. */
  background?: ReactNode;
  /** Background colour under everything. Default var(--bg). */
  backgroundColor?: string;
  /** Active tab; null/undefined hides the TabBar (auth screens). */
  tab?: TabKey | null;
  /** Page dots above the TabBar. */
  dots?: { count: number; active: number; onSelect?: (i: number) => void };
  /** Disable the vertical scroll container. */
  scroll?: boolean;
  /** Figma frame height for screens whose content is absolutely positioned (Home 874, Pods 874).
   *  Guarantees the whole frame can be scrolled into view when the screen is shorter than the design
   *  (Safari with its toolbars, smaller iPhones); on the 874 desktop frame it fits exactly, no scroll. */
  frameHeight?: number;
  /** Extra overlay content rendered above everything (sheets, toasts are global). */
  overlay?: ReactNode;
  children: ReactNode;
  /** Extra handlers on the root (e.g. useOverscrollSwipe). */
  rootProps?: HTMLAttributes<HTMLDivElement>;
}

export function Screen({ background, backgroundColor = 'var(--bg)', tab, dots, scroll = true, frameHeight, overlay, children, rootProps }: ScreenProps) {
  const hasTab = !!tab;
  const bottomPad = hasTab ? 'calc(var(--tabbar-content-h) + var(--bottom-inset))' : 'var(--bottom-inset)';
  return (
    <div {...rootProps} style={{ position: 'absolute', inset: 0, background: backgroundColor, overflow: 'hidden' }}>
      <div
        data-scroll
        style={{
          position: 'absolute',
          inset: 0,
          overflowX: 'hidden',
          overflowY: scroll ? 'auto' : 'hidden',
          overscrollBehavior: 'contain',
          WebkitOverflowScrolling: 'touch',
          paddingTop: 'var(--top-inset)',
          paddingBottom: dots ? `calc(${bottomPad} + 34px)` : bottomPad,
          zIndex: 0, // own stacking context so the background (z -1) sits behind in-flow content
        }}
      >
        {/* Background scrolls with the content, anchored at frame y=0 like the tall Figma frames. */}
        {background && (
          <div aria-hidden style={{ position: 'absolute', left: 0, right: 0, top: 0, minHeight: '100%', zIndex: -1, pointerEvents: 'none' }}>
            {background}
          </div>
        )}
        {children}
        {frameHeight && (
          // 1pt marker at the frame's last row (shifted by any difference from the design insets).
          <div
            aria-hidden
            style={{ position: 'absolute', left: 0, width: 1, height: 1, pointerEvents: 'none', top: `calc(var(--top-inset) - 58px + var(--bottom-inset) - 35px + ${frameHeight - 1}px)` }}
          />
        )}
      </div>
      {dots && (
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: `calc(${bottomPad} + 13px)`, display: 'flex', justifyContent: 'center' }}>
          {/* Frame renders: 8pt dots, 11pt gap, bottom edge 13pt above the divider. */}
          <PageDots {...dots} />
        </div>
      )}
      {hasTab && <TabBar active={tab!} />}
      {overlay}
    </div>
  );
}
