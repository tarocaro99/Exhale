// Pod Status (§6.8) — ONE screen driven by { podId, autoShare, expandedPod4 }.
// All y values in comments are Figma frame coordinates (scroll content starts at y=58).
import type { CSSProperties } from 'react';
import { useParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Screen } from '../components/Screen';
import { Header } from '../components/Header';
import { MemberRow } from '../components/MemberRow';
import { Pager, PageScroll } from '../components/Pager';
import { Backdrop } from '../components/Backdrop';
import type { BackdropName } from '../components/Backdrop';
import { Icon } from '../components/Icon';
import { Pressable, Text, View } from '../components/primitives';
import { haptic, useApp } from '../store/app';
import { useNav } from '../navigation/useNav';
import { useOverscrollSwipe } from '../navigation/useOverscrollSwipe';
import { pods, podStatusCopy as copy, podStatusExtra as extra } from '../data/mock';
import type { Pod } from '../data/types';
import SharingSheet from './SharingSheet';

type PodId = 1 | 2 | 3 | 4;

// Orange used by the SESSIONS / pod-3 tiles (255,144,0 in frames) — no token within a few steps.
const TILE_ORANGE = '#ff9000';

interface TileColors {
  border: string;
  value: string;
  fill?: string;
}
interface PodCfg {
  tileX: [number, number, number, number]; // frame x of each tile's left edge
  t2: TileColors;
  t34: TileColors;
  /** OFF banner colours (border = button fill). Fills sampled from 231:4793/5102/5252/5635 (no tokens). */
  banner: { border: string; fill: string };
}
const cfg: Record<PodId, PodCfg> = {
  1: {
    tileX: [46, 129, 212, 295],
    t2: { border: TILE_ORANGE, value: 'var(--gold)' },
    t34: { border: 'var(--blue)', value: 'var(--sky)' },
    banner: { border: 'var(--blue)', fill: 'rgb(5 29 96)' },
  },
  2: {
    tileX: [46, 135, 218, 301],
    t2: { border: TILE_ORANGE, value: 'var(--gold)' },
    t34: { border: 'var(--green-deep)', value: 'var(--sage)' },
    banner: { border: 'var(--green-deep)', fill: 'rgb(33 56 21)' },
  },
  3: {
    tileX: [46, 135, 218, 301],
    t2: { border: 'var(--blue)', value: 'var(--sky)' },
    t34: { border: TILE_ORANGE, value: 'var(--cream)' },
    banner: { border: 'var(--orange)', fill: 'rgb(91 20 7)' },
  },
  4: {
    tileX: [46, 135, 218, 301],
    t2: { border: 'var(--blue)', value: 'var(--sky)' },
    t34: { border: 'var(--pink)', value: 'var(--text)' },
    banner: { border: 'rgb(237 105 175)', fill: 'rgb(70 10 41)' },
  },
};

const heading: CSSProperties = { font: '500 14px/19px var(--font-grotesk)', letterSpacing: '0.02em' };
const headingLight: CSSProperties = { font: '300 14px/19px var(--font-grotesk)' };

function Heading({ strong, light }: { strong: string; light: string }) {
  return (
    <Text style={{ whiteSpace: 'pre' }}>
      <span style={{ ...heading, color: 'var(--text)' }}>{strong}</span>
      <span style={{ ...headingLight, color: 'var(--text-70)' }}> · {light}</span>
    </Text>
  );
}

function Tile({ x, w = 60, border, fill, glow, children }: { x: number; w?: number; border: string; fill?: string; glow: string; children: React.ReactNode }) {
  return (
    <View
      style={{
        position: 'absolute',
        left: x - 26, // row/list column starts at frame x=26
        top: 0,
        width: w,
        height: 60,
        borderRadius: 20,
        border: `1px solid ${border}`,
        background: fill ?? 'transparent',
        boxShadow: glow,
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 3,
      }}
    >
      {children}
    </View>
  );
}

function Dot() {
  return (
    <span
      style={{
        width: 8,
        height: 8,
        borderRadius: '50%',
        border: '1.5px solid var(--green)',
        boxShadow: '0 0 3px var(--green)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <span style={{ width: 3, height: 3, borderRadius: '50%', background: 'var(--green)' }} />
    </span>
  );
}

function StatsTiles({ id }: { id: PodId }) {
  const c = cfg[id];
  const [x1, x2, x3, x4] = c.tileX;
  const bright = '0 0 4px 1px rgb(255 255 255 / 0.45)';
  const soft = '0 0 3px 0.5px rgb(255 255 255 / 0.2)';
  const labelStyle = (color: string): CSSProperties => ({
    font: '300 8px/10px var(--font-univers)',
    letterSpacing: '0.01em',
    color,
    opacity: 0.65,
    marginTop: 1,
  });
  const value = (v: string, color: string, unit?: string) => (
    <Text variant="stat" color={color} style={{ lineHeight: '24px' }}>
      {v}
      {unit && <span style={{ font: '600 14px/1 var(--font-grotesk)' }}>{unit}</span>}
    </Text>
  );
  const specs = [extra.tiles[0], extra.tiles[1], extra.tiles[2]];
  return (
    <View style={{ position: 'relative', height: 60, marginLeft: 26, width: 350 }}>
      <Tile x={x1} border="var(--green-deep)" fill="rgb(32 33 30)" glow={bright}>
        <View row style={{ gap: 4, marginTop: 5 }}>
          <Dot />
          <Dot />
          <Dot />
        </View>
        <Text style={{ font: '400 9px/11px var(--font-mono)', letterSpacing: '0.1em', marginTop: 8 }} color="var(--green)">
          <span style={{ opacity: 0.55 }}>{extra.todayTile}</span>
        </Text>
      </Tile>
      <Tile x={x2} border={c.t2.border} fill="rgb(38 31 21)" glow={bright}>
        {value(specs[0].value, c.t2.value)}
        <span style={labelStyle(c.t2.border)}>{specs[0].label}</span>
      </Tile>
      <Tile x={x3} border={c.t34.border} glow={soft}>
        {value(specs[1].value, c.t34.value, specs[1].unit)}
        <span style={labelStyle(c.t34.border)}>{specs[1].label}</span>
      </Tile>
      <Tile x={x4} border={c.t34.border} glow={soft}>
        {value(specs[2].value, c.t34.value)}
        <span style={labelStyle(c.t34.border)}>{specs[2].label}</span>
      </Tile>
    </View>
  );
}

function OffBanner({ id }: { id: PodId }) {
  const shareTodayOnce = useApp((s) => s.shareTodayOnce);
  const showToast = useApp((s) => s.showToast);
  const b = cfg[id].banner;
  return (
    <View
      style={{
        position: 'relative',
        width: 352,
        height: 124,
        margin: '0 auto',
        borderRadius: 20,
        border: `2px solid ${b.border}`,
        background: b.fill,
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
      }}
    >
      <Icon name="lock" width={12} height={16} style={{ position: 'absolute', left: 13, top: 12 }} />
      <Text style={{ position: 'absolute', left: 35, top: 13.5, font: '700 14px/19px var(--font-grotesk)' }} color="var(--text)">
        {copy.autoSharingOffTitle}
      </Text>
      <Text style={{ position: 'absolute', left: 14, top: 40, font: '400 12px/16.2px var(--font-grotesk)', whiteSpace: 'pre' }} color="var(--text-80)">
        {copy.autoSharingOffBody}
        {'\n'}
        {copy.autoSharingOffBodyLine2}
      </Text>
      <Pressable
        feedback="scale"
        onPress={() => {
          shareTodayOnce(id);
          showToast(extra.sharedToast);
          haptic();
        }}
        style={{
          position: 'absolute',
          left: 14,
          top: 78,
          width: 320,
          height: 34,
          borderRadius: 10,
          background: b.border,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ font: '700 15px/1.35 var(--font-grotesk)', letterSpacing: '0.02em' }} color="var(--text)">
          {copy.shareTodayButton}
        </Text>
      </Pressable>
    </View>
  );
}

const ROW_GAP = 10;

function PodPage({ pod }: { pod: Pod }) {
  const id = pod.id;
  const autoShare = useApp((s) => s.autoShare);
  const showRealName = useApp((s) => s.showRealName);
  const sharedPods = useApp((s) => s.sharedTodayPods);
  const expanded = useApp((s) => s.expandedPod4);
  const setExpanded = useApp((s) => s.setExpandedPod4);
  const setOpen = useApp((s) => s.setSharingSheetOpen);
  const reduce = useReducedMotion();
  const off = !autoShare;
  const collapsible = !!pod.collapsible;
  const collapsed = collapsible && !expanded;
  const baseRows = pod.members.filter((m) => !m.expandedOnly);
  const extraRows = pod.members.filter((m) => m.expandedOnly);
  // After "Share today's progress" the You row shows on-track/calm. TODO(design): undesigned (OPEN_QUESTIONS #3).
  const youChips = off && sharedPods.includes(id) ? (['on track', 'calm'] as const) : undefined;
  const dur = reduce ? 0 : 0.28;

  const rowEl = (m: Pod['members'][number]) => (
    <MemberRow key={m.rank} member={m} showRealName={showRealName} chips={m.isYou && youChips ? [...youChips] : undefined} />
  );
  const lay = { layout: 'position' as const, transition: { duration: dur } };

  const toggleStyle: CSSProperties = { alignItems: 'center', alignSelf: 'center' };

  return (
    <PageScroll>
      {/* min-height: the page's content box, so the glow reaches the screen bottom when the list is short (pod 4 collapsed). */}
      <div style={{ position: 'relative', minHeight: '100%' }}>
        {/* Backdrop "status eciipse" 850×904, centre ~19pt above content bottom, behind the list; moves with the page. */}
        {/* Extends through the PageScroll bottom padding so the glow's centre sits at the frame's bottom edge (under the tab bar). */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 'calc(-1 * (var(--tabbar-content-h) + var(--bottom-inset) + 34px))', overflow: 'hidden', pointerEvents: 'none' }}>
          <Backdrop name={`ps-${id}` as BackdropName} style={{ top: 'auto', bottom: 0 }} />
        </div>
        <div style={{ position: 'relative' }} data-pod-theme={pod.theme}>
          <Header title={copy.title} subtitle={copy.subtitle} subtitleStyle="pod-status" titleX={54} action="gear-pod" onAction={() => setOpen(true)} />

          {off && (
            // banner top y=168
            <div style={{ marginTop: 51.1 }}>
              <OffBanner id={id} />
            </div>
          )}

          {/* heading centre y=159.5 (on) / 329 (off) */}
          <div style={{ marginLeft: 26, marginTop: off ? 25 : 31.6 }}>
            <Heading strong="YOUR STATS" light="what your pod can see" />
          </div>
          {/* tiles top y=193 (on) / 347 (off) */}
          <div style={{ marginTop: off ? 11.5 : 25.5 }}>
            <StatsTiles id={id} />
          </div>

          {/* THIS WEEK: own line + "N in pod" below (on); one line (off) */}
          {off ? (
            <View row style={{ margin: '25.5px 36px 0 26px', justifyContent: 'space-between', alignItems: 'center' }}>
              <Heading strong="THIS WEEK" light="by streak" />
              <Text variant="caption" color="var(--text-70)" style={{ font: '300 13px/16px var(--font-univers)' }}>
                {pod.size} {copy.inPod}
              </Text>
            </View>
          ) : (
            <>
              <div style={{ marginLeft: 26, marginTop: 23.5 }}>
                <Heading strong="THIS WEEK" light="by streak" />
              </div>
              <Text
                color="var(--text-70)"
                style={{ display: 'block', textAlign: 'right', marginRight: 36, marginTop: 8.5, font: '300 13px/16px var(--font-univers)' }}
              >
                {pod.size} {copy.inPod}
              </Text>
            </>
          )}

          {/* rows start y=325 (on) / 459 (off) */}
          <motion.div layout="position" transition={{ duration: dur }} style={{ margin: `${off ? 5.5 : 3}px 26px 0`, display: 'flex', flexDirection: 'column', gap: ROW_GAP }}>
            {baseRows.map(rowEl)}
            <AnimatePresence initial={false}>
              {collapsible &&
                expanded &&
                extraRows.map((m) => (
                  <motion.div
                    key={m.rank}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: dur }}
                    style={{ display: 'flex', flexDirection: 'column' }}
                  >
                    {rowEl(m)}
                  </motion.div>
                ))}
            </AnimatePresence>
          </motion.div>

          {/* Collapsed pod 4 frames show no footer, only "Tap to show more". */}
          {!collapsed && (
            <motion.div {...lay} style={{ marginTop: id === 1 && off ? 11.2 : 17.2, textAlign: 'center' }}>
              <Text style={{ font: '300 13px/17px var(--font-univers)', display: 'block' }} color="var(--text-80)">
                {copy.footer}
              </Text>
            </motion.div>
          )}

          {collapsible && (
            <motion.div {...lay} style={{ ...toggleStyle, display: 'flex', flexDirection: 'column', marginTop: collapsed ? 15.5 : 21 }}>
              <Pressable
                hitSlop44
                aria-label={collapsed ? copy.showMore : copy.hide}
                onPress={() => setExpanded(collapsed)}
                style={{ flexDirection: 'column', alignItems: 'center', gap: collapsed ? 8.2 : 11, transform: collapsed ? 'translateX(-6px)' : undefined }}
              >
                <Text style={{ font: '300 14px/17px var(--font-univers)' }} color="var(--text-80)">
                  {collapsed ? copy.showMore : copy.hide}
                </Text>
                {/* chevron 8×5 under the label; flipped for "Hide". */}
                <Icon name="chevrons" width={8} height={5} style={{ transform: collapsed ? undefined : 'scaleY(-1)' }} />
              </Pressable>
            </motion.div>
          )}
        </div>
      </div>
    </PageScroll>
  );
}

export default function PodStatus() {
  const id = Math.min(4, Math.max(1, Number(useParams().id ?? 1))) as PodId;
  const nav = useNav();
  const setSelectedPod = useApp((s) => s.setSelectedPod);
  const sheetOpen = useApp((s) => s.sharingSheetOpen);
  // Pull down at the top to drop back to this pod's planet.
  const swipe = useOverscrollSwipe({
    onDown: sheetOpen
      ? undefined
      : () => {
          setSelectedPod(id);
          nav.sink('/pods');
        },
  });
  return (
    <Screen
      tab="pods"
      scroll={false}
      rootProps={swipe}
      dots={{ count: 4, active: id - 1, onSelect: (i) => nav.silent(`/pods/${i + 1}`) }}
      overlay={<SharingSheet />}
    >
      <Pager
        count={4}
        index={id - 1}
        onIndexChange={(i) => nav.silent(`/pods/${i + 1}`)}
        renderPage={(i) => <PodPage pod={pods[i]} />}
      />
    </Screen>
  );
}
