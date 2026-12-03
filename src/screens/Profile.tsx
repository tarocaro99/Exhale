// Profile — Figma 231:4226 (§6.10)
import { Screen } from '../components/Screen';
import { Header } from '../components/Header';
import { Backdrop } from '../components/Backdrop';
import { SectionLabel } from '../components/common';
import { Pressable, Text, View } from '../components/primitives';
import { useNav } from '../navigation/useNav';
import { useApp } from '../store/app';
import { profileCopy, user } from '../data/mock';
import { ToneDial } from './profile/ToneDial';

// Frame y → Screen-child y (content starts at frame y=58).
const Y = (y: number) => y - 110; // children start under the 52pt Header (no subtitle) → frame y=110
const CARD_BG = 'rgb(26 26 26 / 0.7)'; // frame card fill (~#241c15 over texture); no token

function Stat({ cx, value, label }: { cx: number; value: string; label: string }) {
  return (
    <div style={{ position: 'absolute', left: cx - 50, top: Y(374), width: 100, textAlign: 'center' }}>
      <Text variant="stat" color="var(--sage-80)" style={{ display: 'block' }}>
        {value}
      </Text>
      <Text variant="label" color="var(--sage-60)" style={{ display: 'block', marginTop: -2, letterSpacing: '0.18em' }}>
        {label}
      </Text>
    </div>
  );
}

export default function Profile() {
  const nav = useNav();
  const displayName = useApp((s) => s.displayName);
  const username = useApp((s) => s.username);

  return (
    <Screen tab="profile" background={<Backdrop name="texture-964" />} dots={{ count: 3, active: 2 }}>
      <Header title={profileCopy.header} action="gear" onAction={() => nav.push('/settings')} />
      <View style={{ position: 'relative', height: 640 }}>
        {/* avatar 150–250 × 177–276 */}
        <div
          style={{
            position: 'absolute', left: 150, top: Y(177), width: 100, height: 100, borderRadius: 'var(--r-30)',
            border: '2px solid var(--pink)', boxShadow: '0 0 12px var(--pink), inset 0 0 12px var(--pink)',
            background: 'linear-gradient(180deg, rgb(255 116 190 / 0.18), rgb(255 116 190 / 0.05))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <div style={{ position: 'absolute', inset: 10, borderRadius: 'var(--r-20)', border: '1.5px solid var(--pink)' }} />
          <Text variant="display-l" color="var(--pink)" style={{ position: 'relative' }}>{user.initials}</Text>
        </div>

        <Text variant="title-xl" color="var(--text)" style={{ position: 'absolute', left: 0, right: 0, top: Y(288), textAlign: 'center' }}>
          {displayName}
        </Text>
        <Text variant="body" color="var(--pink)" style={{ position: 'absolute', left: 0, right: 0, top: Y(334), textAlign: 'center' }}>
          {`@${username}  ·  ${user.tag}`}
        </Text>

        <Stat cx={124} value={user.streak} label={profileCopy.statStreakLabel} />
        <Stat cx={210} value={user.minutes} label={profileCopy.statMinutesLabel} />
        <Stat cx={286} value={user.podsCount} label={profileCopy.statPodsLabel} />

        {/* TONE DIAL */}
        <SectionLabel color="var(--sage)" dotColor="var(--sage)" style={{ position: 'absolute', left: 20, top: Y(472) }}>
          {profileCopy.toneDialHeading.replace('● ', '')}
        </SectionLabel>
        <div style={{ position: 'absolute', left: 20, top: Y(505), width: 360, height: 108, borderRadius: 'var(--r-20)', background: CARD_BG }}>
          <Text variant="body" color="var(--text-80)" style={{ position: 'absolute', left: 16, top: 9 }}>
            {profileCopy.toneDialDescription}
          </Text>
          <Text variant="label" color="var(--green)" style={{ position: 'absolute', left: 16, top: 41 }}>{profileCopy.toneEdge}</Text>
          <Text variant="label" color="var(--coral)" style={{ position: 'absolute', right: 16, top: 41 }}>{profileCopy.toneNudge}</Text>
          <div style={{ position: 'absolute', left: 15, top: 65 }}>
            <ToneDial />
          </div>
          <Text variant="caption" color="var(--text-50)" style={{ position: 'absolute', left: 15, top: 83 }}>{profileCopy.toneGentle}</Text>
          <Text variant="caption" color="var(--text-50)" style={{ position: 'absolute', right: 17, top: 83 }}>{profileCopy.toneFirm}</Text>
        </div>

        {/* ACCOUNT */}
        <SectionLabel color="var(--sage)" dotColor="var(--sage)" style={{ position: 'absolute', left: 20, top: Y(625) }}>
          {profileCopy.accountHeading.replace('● ', '')}
        </SectionLabel>
        <Pressable
          onPress={() => nav.push('/profile/edit-name')}
          style={{ position: 'absolute', left: 20, top: Y(657), width: 360, height: 48, borderRadius: 'var(--r-20)', background: CARD_BG, alignItems: 'center' }}
        >
          <div style={{ position: 'absolute', left: 14, top: 6, width: 37, height: 37, borderRadius: 'var(--r-10)', border: '1px solid var(--sage)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Text variant="row-title" color="var(--sage)">{user.initials}</Text>
          </div>
          <Text variant="name" color="var(--text)" style={{ position: 'absolute', left: 61, top: 13 }}>{profileCopy.accountFirstName}</Text>
          <Text variant="caption" color="var(--text-80)" style={{ position: 'absolute', right: 16, top: 16, font: '300 12px/1 var(--font-univers)' }}>
            {profileCopy.accountDisplayNameLink}
          </Text>
        </Pressable>
      </View>
    </Screen>
  );
}
