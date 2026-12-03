// StatusBar — Figma 231:3001 (402×58). Desktop frame only.
// TODO(design): glyph geometry is approximated from reference/03-home.png pending the SVG export.
import { Text, View } from './primitives';

export function StatusBar() {
  return (
    <View
      row
      style={{ height: 58, alignItems: 'center', justifyContent: 'space-between', padding: '0 17px 0 17px' }}
      aria-hidden
    >
      <Text variant="mono-time" color="var(--text)">
        11:11
      </Text>
      <View row style={{ gap: 5, alignItems: 'center' }}>
        {/* Frame renders: three white bars x=320–385, y=24–34. */}
        <span style={{ width: 18, height: 11, borderRadius: 2, background: 'var(--text)' }} />
        <span style={{ width: 16, height: 11, borderRadius: 2, background: 'var(--text)' }} />
        <span style={{ width: 24, height: 11, borderRadius: 4, background: 'var(--text)' }} />
      </View>
    </View>
  );
}
