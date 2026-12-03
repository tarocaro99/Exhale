// StatsScreen — one screen, 3 swipeable ranges kept in sync with SegmentedControl + PageDots (§6.4–6.6).
// Architect-owned shell. Range content lives in stats/StatsDay|Week|Month.tsx (screen-builder owned).
import { useParams } from 'react-router-dom';
import { Screen } from '../components/Screen';
import { Backdrop } from '../components/Backdrop';
import { Pager, PageScroll } from '../components/Pager';
import { useNav } from '../navigation/useNav';
import StatsDay from './stats/StatsDay';
import StatsWeek from './stats/StatsWeek';
import StatsMonth from './stats/StatsMonth';

export type Range = 'day' | 'week' | 'month';
export const ranges: Range[] = ['day', 'week', 'month'];

/** Props every range page receives. */
export interface RangePageProps {
  /** Switch range (used by the SegmentedControl inside each page). */
  onRangeChange: (r: Range) => void;
  /** true while this page is the visible one (start mount animations then). */
  active: boolean;
}

const pages = [StatsDay, StatsWeek, StatsMonth];
const textures = ['texture-stats-day', 'texture-stats-week', 'texture-stats-month'] as const;

export default function Stats() {
  const { range = 'day' } = useParams<{ range: Range }>();
  const nav = useNav();
  const idx = Math.max(0, ranges.indexOf(range as Range));
  const go = (i: number) => nav.silent(`/stats/${ranges[i]}`);

  return (
    <Screen
      tab="home"
      scroll={false}
      dots={{ count: 3, active: idx, onSelect: go }}
    >
      <Pager
        count={3}
        index={idx}
        onIndexChange={go}
        renderPage={(i, active) => {
          const Page = pages[i];
          return (
            <PageScroll background={<Backdrop name={textures[i]} />}>
              <Page active={active} onRangeChange={(r) => go(ranges.indexOf(r))} />
            </PageScroll>
          );
        }}
      />
    </Screen>
  );
}
