// Small shared pieces used across many screens.
import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Pressable, Text, View } from './primitives';
import type { Style } from './primitives';
import { useApp } from '../store/app';
import { useNav } from '../navigation/useNav';

/** "● SECTION" label (Space Grotesk Medium 16, 2%). TODO(design): dot size/colour per screen. */
export function SectionLabel({ children, color = 'var(--text)', dotColor = 'var(--green)', style }: { children: ReactNode; color?: string; dotColor?: string; style?: Style }) {
  return (
    <View row style={{ alignItems: 'center', gap: 8, ...style }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: dotColor, boxShadow: `0 0 4px ${dotColor}` }} />
      <Text variant="section" color={color}>
        {children}
      </Text>
    </View>
  );
}

/** "‹ Back" link — iOS back chevron (§6.11, §7.3–4). */
export function BackLink({ style }: { style?: Style }) {
  const nav = useNav();
  return (
    <Pressable hitSlop44 onPress={nav.back} aria-label="Back" style={{ alignItems: 'center', gap: 4, ...style }}>
      <svg width="5" height="9" viewBox="0 0 5 9" aria-hidden>
        <path d="M4.5 0.5 L0.8 4.5 L4.5 8.5" fill="none" stroke="currentColor" strokeWidth="1" />
      </svg>
      <Text variant="caption" color="var(--text-80)">
        Back
      </Text>
    </Pressable>
  );
}

/** Rounded card with outline (stats cards, settings rows). TODO(design): fill/stroke per usage. */
export function Card({ children, style }: { children: ReactNode; style?: Style }) {
  return (
    <View style={{ borderRadius: 'var(--r-20)', border: '1px solid rgb(255 255 255 / 0.5)', background: 'var(--surface-1)', ...style }}>
      {children}
    </View>
  );
}

/** Global toast host; rendered once inside the device frame. */
export function ToastHost() {
  const toasts = useApp((s) => s.toasts);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 'calc(var(--top-inset) + 8px)', zIndex: 90, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, pointerEvents: 'none' }}>
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            style={{ padding: '10px 16px', borderRadius: 'var(--r-20)', background: 'rgb(40 40 40 / 0.92)', border: '0.5px solid rgb(255 255 255 / 0.3)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }}
          >
            <Text style={{ font: '500 14px/1.35 var(--font-grotesk)' }} color="var(--text)">
              {t.message}
            </Text>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/** iOS-style alert / action sheet, used for Log out confirm and Bluetooth unsupported. */
export interface DialogAction {
  label: string;
  onPress: () => void;
  style?: 'default' | 'cancel' | 'destructive';
}

export function IOSDialog({ open, title, message, actions, kind = 'alert' }: { open: boolean; title?: string; message?: string; actions: DialogAction[]; kind?: 'alert' | 'action-sheet' }) {
  const color = (a: DialogAction) => (a.style === 'destructive' ? '#FF453A' : '#0A84FF');
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{ position: 'absolute', inset: 0, zIndex: 80, background: 'rgb(0 0 0 / 0.4)', display: 'flex', alignItems: kind === 'alert' ? 'center' : 'flex-end', justifyContent: 'center', padding: kind === 'alert' ? 0 : '0 8px calc(var(--bottom-inset) + 8px)' }}
        >
          <motion.div
            initial={kind === 'alert' ? { scale: 1.1, opacity: 0 } : { y: 300 }}
            animate={kind === 'alert' ? { scale: 1, opacity: 1 } : { y: 0 }}
            exit={kind === 'alert' ? { opacity: 0 } : { y: 300 }}
            transition={{ type: 'spring', stiffness: 400, damping: 35 }}
            style={{ width: kind === 'alert' ? 270 : '100%', display: 'flex', flexDirection: 'column', gap: 8, fontFamily: '-apple-system, system-ui, sans-serif' }}
          >
            <div style={{ borderRadius: 14, overflow: 'hidden', background: 'rgb(30 30 30 / 0.92)', backdropFilter: 'blur(30px)', WebkitBackdropFilter: 'blur(30px)' }}>
              {(title || message) && (
                <div style={{ padding: '16px 16px 14px', textAlign: 'center', borderBottom: '0.5px solid rgb(84 84 88 / 0.65)' }}>
                  {title && <div style={{ fontSize: kind === 'alert' ? 17 : 13, fontWeight: 600, color: kind === 'alert' ? '#fff' : '#8E8E93' }}>{title}</div>}
                  {message && <div style={{ fontSize: 13, marginTop: 4, color: kind === 'alert' ? '#fff' : '#8E8E93' }}>{message}</div>}
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: kind === 'alert' && actions.length === 2 ? 'row' : 'column' }}>
                {actions
                  .filter((a) => kind === 'alert' || a.style !== 'cancel')
                  .map((a, i) => (
                    <button key={a.label} onClick={a.onPress} style={{ flex: 1, height: kind === 'alert' ? 44 : 57, fontSize: kind === 'alert' ? 17 : 20, color: color(a), fontWeight: a.style === 'cancel' ? 600 : 400, borderTop: i && !(kind === 'alert' && actions.length === 2) ? '0.5px solid rgb(84 84 88 / 0.65)' : undefined, borderLeft: i && kind === 'alert' && actions.length === 2 ? '0.5px solid rgb(84 84 88 / 0.65)' : undefined }}>
                      {a.label}
                    </button>
                  ))}
              </div>
            </div>
            {kind === 'action-sheet' &&
              actions
                .filter((a) => a.style === 'cancel')
                .map((a) => (
                  <button key={a.label} onClick={a.onPress} style={{ height: 57, borderRadius: 14, background: 'rgb(44 44 46)', color: '#0A84FF', fontSize: 20, fontWeight: 600 }}>
                    {a.label}
                  </button>
                ))}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
