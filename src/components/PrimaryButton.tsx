// PrimaryButton / GlassButton — pill buttons with white stroke + glow. §5.6
//   variant "light"   → light sage fill, #2E2E2E text (LOG IN)
//   variant "glow"    → transparent, white stroke + white glow, text colour configurable
//                        (CREATE ACCOUNT #EAFFD0, PAIR NEW DEVICE, Done, Change Password)
//   variant "blue"    → blue fill (Share today's progress)
import type { ReactNode } from 'react';
import { Pressable, Text } from './primitives';

export interface PrimaryButtonProps {
  label: ReactNode;
  onPress?: () => void;
  variant?: 'light' | 'glow' | 'blue';
  width?: number | string;
  height?: number;
  /** Text colour override (default per variant). */
  color?: string;
  /** Font override: 'btn' (SemiBold 15) or 'btn-bold' (Bold 15). */
  weight?: 'semibold' | 'bold';
  radius?: number | string;
  disabled?: boolean;
  type?: 'button' | 'submit';
  /** Letter-spacing override for tracked labels (CREATE ACCOUNT, PAIR NEW DEVICE). Default: accent glow buttons are tracked. */
  tracking?: string;
  /** Glow variant only: sage stroke + soft sage glow (PAIR NEW DEVICE / CREATE ACCOUNT). Default: on when `color` is passed. */
  accent?: boolean;
  /** Glow variant only: inner 1px dashed outline inset 3pt (CREATE ACCOUNT). */
  dashed?: boolean;
}

export function PrimaryButton({
  label,
  onPress,
  variant = 'glow',
  width = 360,
  height = 50,
  color,
  weight = 'semibold',
  radius = 'var(--r-20)',
  disabled,
  type,
  tracking,
  accent,
  dashed,
}: PrimaryButtonProps) {
  // Measured: light = sage 80% fill with a 1px green ring inset 3pt (LOG IN); glow = dark glass fill.
  // Plain glow (Change Password / Done): 50% white stroke, no glow. Accent glow (PAIR NEW DEVICE, CREATE ACCOUNT): sage stroke + soft glow.
  const isAccent = variant === 'glow' && (accent ?? color !== undefined);
  const base =
    variant === 'light'
      ? { background: 'var(--sage-80)', border: 'none', boxShadow: 'none' }
      : variant === 'blue'
        ? { background: 'var(--blue)', border: 'none', boxShadow: 'none' }
        : isAccent
          ? { background: 'rgb(0 0 0 / 0.35)', border: '1px solid var(--sage-80)', boxShadow: '0 0 8px 1px var(--sage-36)' }
          : { background: 'rgb(0 0 0 / 0.35)', border: '1px solid var(--text-50)', boxShadow: 'none' };
  const textColor = color ?? (variant === 'light' ? 'var(--surface-3)' : 'var(--text)');
  const letterSpacing = tracking ?? (isAccent ? '0.08em' : undefined);
  const ring = (inset: number, radiusPx: string, border: string) => (
    <span
      aria-hidden
      style={{ position: 'absolute', inset, borderRadius: radiusPx, border, pointerEvents: 'none' }}
    />
  );
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      type={type}
      feedback="scale"
      style={{
        width,
        height,
        borderRadius: radius,
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
        ...base,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      {variant === 'light' && ring(3, 'calc(var(--r-20) - 3px)', '1px solid rgb(130 176 73)' /* no token: green ring over sage */)}
      {variant === 'glow' && dashed && ring(3, 'calc(var(--r-20) - 4px)', '1px dashed var(--sage-80)')}
      <Text variant="btn" color={textColor} style={{ ...(weight === 'bold' ? { fontWeight: 700 } : null), letterSpacing }}>
        {label}
      </Text>
    </Pressable>
  );
}
