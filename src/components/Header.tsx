// Header — Figma 231:3007 (402×52 at y=58) + subtitle at y=110, x=43, max-width 288. §5.2
// Positioned in normal flow directly under the top inset, so y values line up with Figma.
import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { HeaderMenu, scrolledAbove } from './HeaderMenu';
import { Icon } from './Icon';
import { Pressable, Text, View } from './primitives';
import { useApp } from '../store/app';
import { useNav } from '../navigation/useNav';

export interface HeaderProps {
  title: string;
  subtitle?: ReactNode;
  /** Subtitle style override — Pod Status uses Light 14 @ 70%. */
  subtitleStyle?: 'default' | 'pod-status';
  /** Title x position. Default 43; Pod Status uses 54. */
  titleX?: number;
  /** Right button icon. */
  action: 'menu' | 'gear' | 'gear-pod';
  /** Right button handler. Default: menu → pull-down menu (Home · Pods · Profile · Settings · Log out), gear → /settings. */
  onAction?: () => void;
}

export function Header({ title, subtitle, subtitleStyle = 'default', titleX = 43, action, onAction }: HeaderProps) {
  const nav = useNav();
  const resetDemo = useApp((s) => s.resetDemo);
  const rowRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuTop, setMenuTop] = useState('0px');
  const handleAction =
    onAction ??
    (action === 'menu'
      ? () => {
          // Under the 40pt button (top 5) with an 8pt gap, minus however far the page has scrolled.
          setMenuTop(`calc(var(--top-inset) + 53px - ${scrolledAbove(rowRef.current)}px)`);
          setMenuOpen(true);
        }
      : () => nav.push('/settings'));

  return (
    <View style={{ position: 'relative' }}>
      <View ref={rowRef} row style={{ height: 52, alignItems: 'center', position: 'relative' }}>
        {/* Logo mark — long-press resets demo state (§10). TODO(design): exact x/y of 231:3008. */}
        <Pressable
          feedback="none"
          aria-label="Exhale"
          onLongPress={() => {
            resetDemo();
            nav.reset('/login');
          }}
          style={{ position: 'absolute', left: 16, top: 6 }} /* logo 16,64 → 14×40 */
        >
          <Icon name="logo-mark" width={14} height={40} />
        </Pressable>
        <Text variant="title" color="var(--text)" as="h1" style={{ position: 'absolute', left: titleX }}>
          {title}
        </Text>
        <Pressable
          hitSlop44
          aria-label={action === 'menu' ? 'Menu' : 'Settings'}
          aria-haspopup={action === 'menu' && !onAction ? 'menu' : undefined}
          aria-expanded={action === 'menu' && !onAction ? menuOpen : undefined}
          onPress={handleAction}
          style={{
            position: 'absolute',
            right: 16,
            top: 5, // menu circle 346–386 × 63–103
            width: 40,
            height: 40,
            borderRadius: 'var(--r-circle)',
            background: 'var(--glass)',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name={action} width={40} height={40} />
        </Pressable>
      </View>
      {action === 'menu' && !onAction && <HeaderMenu open={menuOpen} top={menuTop} onClose={() => setMenuOpen(false)} />}
      {subtitle && (
        <Text
          variant={subtitleStyle === 'default' ? 'subtitle' : undefined}
          color={subtitleStyle === 'default' ? 'var(--text)' : 'var(--text-70)'}
          style={{
            marginLeft: titleX === 43 ? 43 : titleX,
            maxWidth: 288,
            ...(subtitleStyle === 'pod-status' ? { font: '300 14px/1.35 var(--font-grotesk)', marginTop: -12 } : {}), // PS frames: subtitle tucked under title
          }}
          as="p"
        >
          {subtitle}
        </Text>
      )}
    </View>
  );
}
