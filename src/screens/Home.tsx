// Home — Figma 231:2920 (402×874). Architect-built (orb + motion).
// Positions measured from exhale-assets/frames/231-2920_home.png:
//   orb centre (200, 429) · "VIEW USAGE" caps 148–253 × 554–564 · lines at 581 / 597.
import { motion, useReducedMotion } from 'framer-motion';
import { Screen } from '../components/Screen';
import { Header } from '../components/Header';
import { Backdrop } from '../components/Backdrop';
import { Pressable, Text, View } from '../components/primitives';
import { useNav } from '../navigation/useNav';
import { homeCopy } from '../data/mock';
import { Orb } from './home/Orb';

const STATUS_H = 58; // content inside <Screen> starts at frame y=58

export default function Home() {
  const nav = useNav();
  const reduce = useReducedMotion();
  const openStats = () => nav.push('/stats/day');

  return (
    <Screen
      tab="home"
      frameHeight={874}
      background={
        // Blob composition drifts slightly (§6.3). Scaled 3% so the drift never shows an edge.
        // Clipped to the 874pt frame so the drift/scale never adds extra scroll length.
        <div style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: 874, overflow: 'hidden' }}>
        <motion.div
          style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: 874, scale: reduce ? 1 : 1.03 }}
          animate={reduce ? undefined : { x: [0, 5, -4, 0], y: [0, -4, 3, 0], scale: [1.03, 1.045, 1.03] }}
          transition={reduce ? undefined : { duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Backdrop name="home-blobs" />
        </motion.div>
        </div>
      }
    >
      <Header title={homeCopy.greeting} subtitle={homeCopy.subtitle} action="menu" />

      {/* Orb: 200×200 box centred on (200, 429). */}
      <Pressable
        feedback="scale"
        aria-label="View usage"
        onPress={openStats}
        style={{ position: 'absolute', left: 100, top: `calc(var(--top-inset) + ${429 - 100 - STATUS_H}px)`, width: 200, height: 200 }}
      >
        <Orb />
      </Pressable>

      {/* VIEW USAGE + caption, text block top at frame y≈548. */}
      <Pressable
        onPress={openStats}
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: `calc(var(--top-inset) + ${548 - STATUS_H}px)`,
          margin: '0 auto',
          width: 160,
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Text variant="section" color="var(--text)" style={{ letterSpacing: '0.06em' }}>
          {homeCopy.viewUsage}
        </Text>
        <View style={{ marginTop: 4 }}>
          <Text
            color="var(--text-80)"
            style={{ font: '300 13px/16px var(--font-grotesk)', textAlign: 'center' }}
          >
            {homeCopy.caption}
          </Text>
        </View>
      </Pressable>
    </Screen>
  );
}
