// MemberRow — Pod Status leaderboard card. §5.11
// Measured from frames 231:4963 etc.: row 350×67.67 (pitch 77.67), 1px accent stroke, radius 16,
// rank x+14, avatar 32, name/chips column, right-aligned outlined streak number + "day streak".
// "quiet today" rows are dimmed to ~60% (frame sample: blue 102,148,255 → 69,93,150).
import { Text, View } from './primitives';
import type { PodMember, StatusChip } from '../data/types';
import { accentColor } from '../theme/tokens';
import { podStatusExtra } from '../data/mock';

export interface MemberRowProps {
  member: PodMember;
  /** Override chips (e.g. after "Share today's progress"). */
  chips?: StatusChip[];
  /** From sharing settings: false → show initials instead of name for "You". TODO(design) */
  showRealName?: boolean;
}

interface ChipStyle {
  bg: string;
  fg: string;
  border: string;
}

// Sampled from the frames. 'quiet today' uses the row accent (see below).
const chipStyle: Record<Exclude<StatusChip, 'quiet today'>, ChipStyle> = {
  'on track': { bg: 'var(--green-pale)', fg: 'var(--green-dark)', border: 'var(--green-deep)' },
  calm: { bg: 'var(--cream)', fg: 'var(--orange)', border: 'var(--gold)' },
  resetting: { bg: '#fff', fg: 'var(--pink)', border: 'var(--pink)' },
  // No token within a few steps of the sampled grey fill rgb(145,146,150) / text rgb(77,79,85).
  'not shared yet': { bg: 'rgb(145 146 150)', fg: 'rgb(77 79 85)', border: 'rgb(145 146 150)' },
};

export function MemberRow({ member, chips = member.chips, showRealName = true }: MemberRowProps) {
  const color = accentColor[member.accent];
  const quiet = chips.includes('quiet today');
  // TODO(design): showRawNumbers ("on track / calm" instead of %) has no visible effect — no % is designed in rows.
  const name = member.isYou && !showRealName ? member.initials : member.name;
  return (
    <View
      row
      style={{
        height: 67.67,
        flex: 'none',
        borderRadius: 'var(--r-16)',
        border: `1px solid ${color}`,
        background: 'rgb(26 26 26 / 0.85)', // --surface-1 at 85% (fill sampled over the pod backdrop)
        opacity: quiet ? 0.6 : 1,
        alignItems: 'center',
        padding: '0 15px 0 13px',
      }}
    >
      <Text
        variant="label"
        color={member.isYou ? 'var(--muted)' : color}
        style={{ width: 13, textAlign: 'left', opacity: member.isYou ? 1 : 0.9 }}
      >
        {member.rank}
      </Text>
      <View
        style={{
          width: 32,
          height: 32,
          flex: 'none',
          borderRadius: '50%',
          border: `1px solid ${color}`,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ font: '700 12px/1 var(--font-grotesk)' }} color="var(--text)">
          {member.initials}
        </Text>
      </View>
      <View style={{ flex: 1, marginLeft: 12, gap: 1 }}>
        <Text variant="name" color={color} style={{ lineHeight: '20px' }}>
          {name}
        </Text>
        <View row style={{ gap: 7 }}>
          {chips.map((c) => {
            const st: ChipStyle =
              c === 'quiet today'
                ? { bg: `color-mix(in srgb, ${color} 15%, transparent)`, fg: color, border: color }
                : chipStyle[c];
            return (
              <Text
                key={c}
                variant="caption"
                style={{
                  height: 18,
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '0 8px',
                  borderRadius: 9,
                  background: st.bg,
                  border: `1px solid ${st.border}`,
                }}
                color={st.fg}
              >
                {c}
              </Text>
            );
          })}
        </View>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text
          variant="mono-big"
          color="transparent"
          style={{ lineHeight: '22px', position: 'relative', top: 2, WebkitTextStroke: `1px ${color}` }}
        >
          {member.streak}
        </Text>
        <Text style={{ font: '300 12.5px/14px var(--font-univers)', marginTop: -1, position: 'relative', top: 1 }} color={color}>
          {podStatusExtra.dayStreak}
        </Text>
      </View>
    </View>
  );
}
