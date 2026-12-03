// React Native–style primitives (§2) so screens port cleanly to RN/Expo later.
// View ≈ <View>, Text ≈ <Text>, Pressable ≈ <Pressable>. Flexbox column by default, like RN.
import { forwardRef, useCallback, useRef, useState } from 'react';
import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { haptic } from '../store/app';

export type Style = CSSProperties;

/** RN-like StyleSheet.create: identity, typed. */
export const StyleSheet = {
  create<T extends Record<string, Style>>(styles: T): T {
    return styles;
  },
};

type ViewProps = HTMLAttributes<HTMLDivElement> & { style?: Style; row?: boolean };

export const View = forwardRef<HTMLDivElement, ViewProps>(function View({ style, row, ...rest }, ref) {
  return <div ref={ref} style={{ display: 'flex', flexDirection: row ? 'row' : 'column', ...style }} {...rest} />;
});

export type TextVariant =
  | 'display-xl'
  | 'display-l'
  | 'logo'
  | 'title-xl'
  | 'stat'
  | 'title'
  | 'subtitle'
  | 'section'
  | 'row-title'
  | 'name'
  | 'btn'
  | 'segment'
  | 'segment-active'
  | 'label'
  | 'body'
  | 'caption'
  | 'micro'
  | 'mono-time'
  | 'mono-axis'
  | 'mono-big';

interface TextProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: TextVariant;
  /** CSS colour or token, e.g. 'var(--sage)'. */
  color?: string;
  style?: Style;
  as?: 'span' | 'p' | 'h1' | 'h2' | 'h3' | 'label' | 'div';
  children?: ReactNode;
}

export function Text({ variant, color, style, as: Tag = 'span', className, ...rest }: TextProps) {
  const cls = [variant ? `t-${variant}` : '', className].filter(Boolean).join(' ');
  return <Tag className={cls || undefined} style={{ color, whiteSpace: 'pre-wrap', ...style }} {...rest} />;
}

interface PressableProps extends Omit<HTMLAttributes<HTMLButtonElement>, 'onClick'> {
  onPress?: () => void;
  onLongPress?: () => void;
  /** Visual feedback: 'opacity' (0.6) or 'scale' (0.97). §7.8 */
  feedback?: 'opacity' | 'scale' | 'none';
  /** Expand hit area to ≥44pt without changing visual size. §7.3 */
  hitSlop44?: boolean;
  disabled?: boolean;
  style?: Style;
  type?: 'button' | 'submit';
  'aria-label'?: string;
  children?: ReactNode;
}

export function Pressable({
  onPress,
  onLongPress,
  feedback = 'opacity',
  hitSlop44,
  disabled,
  style,
  className,
  type = 'button',
  children,
  ...rest
}: PressableProps) {
  const [pressed, setPressed] = useState(false);
  const timer = useRef<number | null>(null);
  const longFired = useRef(false);

  const clear = useCallback(() => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
  }, []);

  const pressedStyle: Style =
    pressed && feedback === 'opacity'
      ? { opacity: 0.6 }
      : pressed && feedback === 'scale'
        ? { transform: 'scale(0.97)' }
        : {};

  return (
    <button
      type={type}
      disabled={disabled}
      className={['pressable-base', hitSlop44 ? 'hit44' : '', className].filter(Boolean).join(' ')}
      style={{
        display: 'flex',
        padding: 0,
        transition: 'opacity 120ms ease, transform 120ms ease',
        ...style,
        ...pressedStyle,
      }}
      onPointerDown={() => {
        setPressed(true);
        longFired.current = false;
        if (onLongPress)
          timer.current = window.setTimeout(() => {
            longFired.current = true;
            haptic(20);
            onLongPress();
          }, 700);
      }}
      onPointerUp={() => {
        setPressed(false);
        clear();
      }}
      onPointerLeave={() => {
        setPressed(false);
        clear();
      }}
      onPointerCancel={() => {
        setPressed(false);
        clear();
      }}
      onClick={() => {
        if (longFired.current) return;
        haptic();
        onPress?.();
      }}
      {...rest}
    >
      {children}
    </button>
  );
}
