// HeaderMenu — the hamburger (≡) pull-down: Home · Pods · Profile · Settings · Log out.
// Client request (OPEN_QUESTIONS #1 resolved): the menu button opens an iOS-style pull-down menu
// anchored under the button, rendered into the frame's #app-overlay so it sits above the tab bar.
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Icon } from './Icon';
import type { IconName } from './Icon';
import { IOSDialog } from './common';
import { useApp } from '../store/app';
import { useNav } from '../navigation/useNav';

type Item = { key: string; label: string; icon?: IconName; w?: number; h?: number; path?: string; tab?: boolean; destructive?: boolean };

const ITEMS: Item[] = [
  { key: 'home', label: 'Home', icon: 'tab-home', w: 22, h: 22, path: '/home', tab: true },
  { key: 'pods', label: 'Pods', icon: 'tab-pods', w: 28, h: 20, path: '/pods', tab: true },
  { key: 'profile', label: 'Profile', icon: 'tab-profile', w: 16, h: 20, path: '/profile', tab: true },
  { key: 'settings', label: 'Settings', icon: 'gear', w: 26, h: 26, path: '/settings' },
  { key: 'logout', label: 'Log out', destructive: true },
];

const W = 230;
const ROW = 48;

/** Which menu item the current route belongs to (shown with a dot). */
function sectionOf(path: string) {
  if (path.startsWith('/home') || path.startsWith('/stats')) return 'home';
  if (path.startsWith('/pods')) return 'pods';
  if (path.startsWith('/settings')) return 'settings';
  if (path.startsWith('/profile')) return 'profile';
  return '';
}

export function HeaderMenu({ open, top, onClose }: { open: boolean; top: string; onClose: () => void }) {
  const nav = useNav();
  const { pathname } = useLocation();
  const logOut = useApp((s) => s.logOut);
  const reduce = useReducedMotion();
  const [confirm, setConfirm] = useState(false);
  const host = typeof document !== 'undefined' ? document.getElementById('app-overlay') : null;
  const current = sectionOf(pathname);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!host) return null;

  const choose = (it: Item) => {
    onClose();
    if (it.destructive) {
      setConfirm(true);
      return;
    }
    if (!it.path || it.key === current && pathname === it.path) return;
    if (it.tab) nav.tab(it.path);
    else nav.push(it.path);
  };

  return createPortal(
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            key="scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            style={{ position: 'absolute', inset: 0, pointerEvents: 'auto', background: 'rgb(0 0 0 / 0.25)' }}
          />
        )}
        {open && (
          <motion.div
            key="menu"
            role="menu"
            aria-label="Menu"
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            style={{
              position: 'absolute',
              right: 16,
              top,
              width: W,
              transformOrigin: `${W - 20}px -8px`, // grows out of the ≡ button
              pointerEvents: 'auto',
              borderRadius: 'var(--r-20)',
              overflow: 'hidden',
              background: 'rgb(40 40 40 / 0.72)',
              backdropFilter: 'blur(30px) saturate(160%)',
              WebkitBackdropFilter: 'blur(30px) saturate(160%)',
              border: '1px solid rgb(255 255 255 / 0.4)',
              boxShadow: '0 0 7px rgb(255 255 255 / 0.25), 0 12px 40px rgb(0 0 0 / 0.5)',
            }}
          >
            {ITEMS.map((it, i) => (
              <button
                key={it.key}
                role="menuitem"
                type="button"
                className="pressable-base hm-row"
                onClick={() => choose(it)}
                aria-current={it.key === current ? 'page' : undefined}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  width: '100%',
                  height: ROW,
                  padding: '0 16px',
                  gap: 10,
                  // Thicker iOS-style group separator before the destructive action.
                  borderTop: i === 0 ? 'none' : it.destructive ? '6px solid rgb(0 0 0 / 0.25)' : '0.5px solid rgb(255 255 255 / 0.14)',
                  font: `${it.key === current ? 600 : 400} 16px/1.35 var(--font-grotesk)`,
                  letterSpacing: '0.01em',
                  color: it.destructive ? 'var(--coral)' : 'var(--text)',
                  textAlign: 'left',
                }}
              >
                <span style={{ width: 8, height: 8, borderRadius: 4, flex: 'none', background: it.key === current ? 'var(--green)' : 'transparent', boxShadow: it.key === current ? '0 0 6px var(--green)' : undefined }} />
                <span style={{ flex: 1 }}>{it.label}</span>
                {it.icon && (
                  <span style={{ width: 28, display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 'none' }}>
                    <Icon name={it.icon} width={it.w!} height={it.h!} />
                  </span>
                )}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      <style>{`.hm-row:active{background:rgb(255 255 255 / 0.12)}`}</style>
      <div style={{ pointerEvents: confirm ? 'auto' : 'none', position: 'absolute', inset: 0 }}>
        <IOSDialog
          open={confirm}
          kind="action-sheet"
          actions={[
            {
              label: 'Log Out',
              style: 'destructive',
              onPress: () => {
                setConfirm(false);
                logOut();
                nav.reset('/login');
              },
            },
            { label: 'Cancel', style: 'cancel', onPress: () => setConfirm(false) },
          ]}
        />
      </div>
    </>,
    host,
  );
}

/** How far the header's scroll containers have scrolled (the menu stays anchored under the button). */
export function scrolledAbove(el: HTMLElement | null) {
  let scrolled = 0;
  for (let p = el?.parentElement; p; p = p.parentElement) scrolled += p.scrollTop;
  return scrolled;
}
