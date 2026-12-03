// TabBar — Figma 231:2968 (402×84, bottom-pinned, thin top divider). §5.3, §7.1
// Height = 49 + bottom inset (= 84 on Face ID devices and in the desktop frame).
import { Icon } from './Icon';
import { Pressable, View } from './primitives';
import { useNav } from '../navigation/useNav';

export type TabKey = 'home' | 'pods' | 'profile';

const tabs: { key: TabKey; path: string; label: string; icon: 'tab-home' | 'tab-pods' | 'tab-profile'; w: number; h: number; cx: number; cy: number }[] = [
  // Icon boxes from the supplied tab-bar export (402×82, divider at y=0): centre x/y relative to the divider.
  { key: 'home', path: '/home', label: 'Home', icon: 'tab-home', w: 32, h: 32, cx: 90, cy: 26 },
  { key: 'pods', path: '/pods', label: 'Pods', icon: 'tab-pods', w: 42, h: 30, cx: 201, cy: 25 },
  { key: 'profile', path: '/profile', label: 'Profile', icon: 'tab-profile', w: 24, h: 30, cx: 312, cy: 25 },
];

export function TabBar({ active }: { active: TabKey }) {
  const nav = useNav();
  return (
    <View
      row
      role="tablist"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: 'calc(var(--tabbar-content-h) + var(--bottom-inset))',
        paddingBottom: 'var(--bottom-inset)',
        borderTop: '1px solid var(--text)', // 1px white divider at y=790 (frame renders)
        background: 'transparent', // backgrounds show through in every frame

        zIndex: 10,
      }}
    >
      {tabs.map((t) => (
        <Pressable
          key={t.key}
          role="tab"
          aria-selected={active === t.key}
          aria-label={t.label}
          hitSlop44
          onPress={() => active !== t.key && nav.tab(t.path)}
          style={{ position: 'absolute', left: t.cx - 22, top: t.cy - 23, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
        >
          {/* Frame renders show no distinct active styling (OPEN_QUESTIONS #6). */}
          <Icon name={t.icon} width={t.w} height={t.h} />
        </Pressable>
      ))}
    </View>
  );
}
