// TextField — radius 20, 1px light stroke, transparent; placeholder Space Grotesk Regular 11 sage @60%. §5.7
// §7.6: the real <input> computes to 16px (no iOS focus zoom) and is visually scaled to 11px.
import { useId } from 'react';
import type { InputHTMLAttributes } from 'react';

const SCALE = 11 / 16; // 0.6875

export interface TextFieldProps {
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  type?: 'text' | 'password' | 'email';
  autoComplete?: InputHTMLAttributes<HTMLInputElement>['autoComplete'];
  enterKeyHint?: InputHTMLAttributes<HTMLInputElement>['enterKeyHint'];
  autoCapitalize?: 'none' | 'sentences' | 'words';
  width?: number | string;
  height?: number;
  /** Error state: stroke turns coral. */
  invalid?: boolean;
  onSubmit?: () => void;
}

export function TextField({
  placeholder,
  value,
  onChange,
  type = 'text',
  autoComplete,
  enterKeyHint = 'next',
  autoCapitalize = 'none',
  width = 361,
  height = 56,
  invalid,
  onSubmit,
}: TextFieldProps) {
  const id = useId();
  // Measured from login / signup / change-password / edit-name frames: 361×56, 1px sage stroke, dark glass fill,
  // placeholder starts 15pt in and sits 11pt below the vertical centre.
  return (
    <label
      htmlFor={id}
      style={{
        display: 'block',
        position: 'relative',
        width,
        height,
        borderRadius: 'var(--r-20)',
        border: `1px solid ${invalid ? 'var(--coral)' : 'var(--sage-80)'}`,
        background: 'rgb(0 0 0 / 0.35)', // dark glass (no token): matches fill over the textured backdrops
        overflow: 'hidden',
      }}
    >
      <input
        id={id}
        className="exhale-input"
        type={type}
        value={value}
        placeholder={placeholder}
        aria-label={placeholder.trim()}
        aria-invalid={invalid || undefined}
        autoComplete={autoComplete}
        autoCapitalize={autoCapitalize}
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint={enterKeyHint}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && onSubmit?.()}
        onFocus={(e) => setTimeout(() => e.target.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300)}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: `${100 / SCALE}%`,
          height: `${100 / SCALE}%`,
          transform: `scale(${SCALE})`,
          transformOrigin: '0 0',
          boxSizing: 'border-box',
          // 32px top padding shifts the text 16px (≈11pt visual) below centre, as in the frames.
          padding: `${32}px ${15 / SCALE}px 0`,
          border: 'none',
          outline: 'none',
          background: 'transparent',
          color: 'var(--text)',
          font: '400 16px/1.35 var(--font-grotesk)',
          letterSpacing: 0,
        }}
      />
      <style>{`.exhale-input::placeholder{color:var(--sage-60);opacity:1}`}</style>
    </label>
  );
}
