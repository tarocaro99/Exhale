// PageDots — filled = active, outline = inactive. §5.4
// Measured from frame renders: 8pt dots, 11pt gap, 1px white stroke.
import { Pressable, View } from './primitives';

export interface PageDotsProps {
  count: number;
  active: number;
  /** When omitted the dots are non-interactive (OPEN_QUESTIONS #2). */
  onSelect?: (i: number) => void;
}

export function PageDots({ count, active, onSelect }: PageDotsProps) {
  return (
    <View row style={{ gap: onSelect ? 0 : 11 }} role="tablist" aria-label="Page">
      {Array.from({ length: count }, (_, i) => {
        const dot = (
          <span
            style={{
              display: 'block',
              width: 8,
              height: 8,
              borderRadius: '50%',
              border: '1px solid var(--text)',
              background: i === active ? 'var(--text)' : 'transparent',
              transition: 'background-color 200ms ease',
            }}
          />
        );
        return onSelect ? (
          <Pressable key={i} style={{ width: 19, height: 44, alignItems: 'center', justifyContent: 'center', margin: '-18px 0' }} aria-label={`Page ${i + 1}`} aria-selected={i === active} onPress={() => onSelect(i)}>
            {dot}
          </Pressable>
        ) : (
          <span key={i} aria-hidden>
            {dot}
          </span>
        );
      })}
    </View>
  );
}
