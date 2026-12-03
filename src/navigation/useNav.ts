import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { stackInfo } from './stackInfo';

export interface NavState {
  /** Tab switch: no push/pop slide, crossfade instead. */
  tab?: boolean;
  /** In-screen state change (e.g. stats range): no transition at all. */
  silent?: boolean;
  /** Vertical push: the new screen rises from below (Pods planet → Pod Status). */
  rise?: boolean;
  /** Vertical replace/pop: the screen sinks back down (Pod Status → Pods). */
  sink?: boolean;
}

/** Native-style navigation helpers. Screens use these instead of raw navigate(). */
export function useNav() {
  const navigate = useNavigate();
  return {
    /** Push a screen (slides in from the right). */
    push: useCallback((to: string) => navigate(to), [navigate]),
    /** Rise: push from below (Pods planet → Pod Status). */
    rise: useCallback((to: string) => navigate(to, { state: { rise: true } satisfies NavState }), [navigate]),
    /** Sink back to `to`: pops if it is the previous screen, otherwise replaces with a downward transition. */
    sink: useCallback(
      (to: string) => {
        if (stackInfo.prevPath === to) navigate(-1);
        else navigate(to, { replace: true, state: { sink: true } satisfies NavState });
      },
      [navigate],
    ),
    /** Pop (slides out to the right). */
    back: useCallback(() => navigate(-1), [navigate]),
    /** Switch tab root (crossfade, replaces history so back doesn't hop tabs). */
    tab: useCallback((to: string) => navigate(to, { replace: true, state: { tab: true } satisfies NavState }), [navigate]),
    /** Replace the URL without a screen transition (stats range, pod page). */
    silent: useCallback(
      (to: string) => navigate(to, { replace: true, state: { silent: true } satisfies NavState }),
      [navigate],
    ),
    /** Reset to a root, e.g. log out → /login. */
    reset: useCallback((to: string) => navigate(to, { replace: true, state: { tab: true } satisfies NavState }), [navigate]),
  };
}
