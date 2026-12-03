// Mock app state (§11). Persisted to localStorage so a refresh keeps the demo state.
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Device } from '../data/types';

export type PodId = 1 | 2 | 3 | 4;

export interface Toast {
  id: number;
  message: string;
}

interface AppState {
  // auth
  loggedIn: boolean;
  logIn: () => void;
  logOut: () => void;

  // profile
  username: string; // without "@"
  displayName: string;
  setNames: (username: string, displayName: string) => void;
  /** Tone dial 0 (EDGE / gentle) → 1 (NUDGE / firm). TODO(design): default knob position from Figma. */
  toneDial: number;
  setToneDial: (v: number) => void;
  password: string;
  setPassword: (p: string) => void;

  // sharing (sheet 231:4943)
  autoShare: boolean;
  showRealName: boolean;
  showRawNumbers: boolean;
  setAutoShare: (v: boolean) => void;
  setShowRealName: (v: boolean) => void;
  setShowRawNumbers: (v: boolean) => void;
  /** Pods where "Share today's progress" was tapped while auto-share is off. */
  sharedTodayPods: PodId[];
  shareTodayOnce: (pod: PodId) => void;

  // pods
  selectedPod: PodId;
  setSelectedPod: (p: PodId) => void;
  expandedPod4: boolean;
  setExpandedPod4: (v: boolean) => void;

  // settings
  notifications: boolean;
  setNotifications: (v: boolean) => void;
  /** 24h "HH:MM". Displayed as "8:00 PM". */
  triggerTime: string;
  setTriggerTime: (t: string) => void;
  devices: Device[];
  addDevice: (d: Device) => void;
  puffEvents: number;
  addPuff: () => void;

  // transient UI (not persisted)
  sharingSheetOpen: boolean;
  setSharingSheetOpen: (v: boolean) => void;
  toasts: Toast[];
  showToast: (message: string) => void;
  dismissToast: (id: number) => void;

  resetDemo: () => void;
}

const defaults = {
  loggedIn: false,
  username: 'sorensick20',
  displayName: 'Your Name',
  toneDial: 0.5,
  password: '',
  autoShare: true,
  showRealName: true,
  showRawNumbers: true,
  sharedTodayPods: [] as PodId[],
  selectedPod: 1 as PodId,
  expandedPod4: false,
  notifications: true,
  triggerTime: '20:00',
  devices: [] as Device[],
  puffEvents: 0,
};

let toastSeq = 0;

export const useApp = create<AppState>()(
  persist(
    (set) => ({
      ...defaults,
      logIn: () => set({ loggedIn: true }),
      logOut: () => set({ loggedIn: false }),
      setNames: (username, displayName) => set({ username, displayName }),
      setToneDial: (toneDial) => set({ toneDial: Math.min(1, Math.max(0, toneDial)) }),
      setPassword: (password) => set({ password }),
      setAutoShare: (autoShare) => set({ autoShare }),
      setShowRealName: (showRealName) => set({ showRealName }),
      setShowRawNumbers: (showRawNumbers) => set({ showRawNumbers }),
      shareTodayOnce: (pod) =>
        set((s) => ({
          sharedTodayPods: s.sharedTodayPods.includes(pod) ? s.sharedTodayPods : [...s.sharedTodayPods, pod],
        })),
      setSelectedPod: (selectedPod) => set({ selectedPod }),
      setExpandedPod4: (expandedPod4) => set({ expandedPod4 }),
      setNotifications: (notifications) => set({ notifications }),
      setTriggerTime: (triggerTime) => set({ triggerTime }),
      addDevice: (d) => set((s) => ({ devices: s.devices.some((x) => x.id === d.id) ? s.devices : [...s.devices, d] })),
      addPuff: () => set((s) => ({ puffEvents: s.puffEvents + 1 })),

      sharingSheetOpen: false,
      setSharingSheetOpen: (sharingSheetOpen) => set({ sharingSheetOpen }),
      toasts: [],
      showToast: (message) => {
        const id = ++toastSeq;
        set((s) => ({ toasts: [...s.toasts, { id, message }] }));
        setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 2400);
      },
      dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      resetDemo: () => set({ ...defaults }),
    }),
    {
      name: 'exhale-demo',
      partialize: (s) => {
        const { sharingSheetOpen: _a, toasts: _b, ...rest } = s;
        void _a;
        void _b;
        return rest;
      },
    },
  ),
);

/** "20:00" → "8:00 PM" */
export function formatTriggerTime(t: string): string {
  const [h, m] = t.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

/** Light haptic (§7.8) — no-op on iOS Safari. */
export function haptic(ms = 10) {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate?.(ms);
}
