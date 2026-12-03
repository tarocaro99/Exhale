// Edit name — Figma 231:4440 (§6.11)
import { useState } from 'react';
import { Screen } from '../components/Screen';
import { Header } from '../components/Header';
import { Backdrop } from '../components/Backdrop';
import { BackLink, SectionLabel } from '../components/common';
import { PrimaryButton } from '../components/PrimaryButton';
import { TextField } from '../components/TextField';
import { Text, View } from '../components/primitives';
import { useNav } from '../navigation/useNav';
import { useApp } from '../store/app';
import { editNameCopy } from '../data/mock';

const Y = (y: number) => y - 110; // children start under the 52pt Header (no subtitle) → frame y=110

export default function EditName() {
  const nav = useNav();
  const { username: curUser, displayName: curName, setNames, showToast } = useApp();
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');

  const done = () => {
    setNames(username.trim() || curUser, displayName.trim() || curName);
    showToast('Saved');
    nav.back();
  };

  return (
    <Screen tab="profile" background={<Backdrop name="texture-964" />} dots={{ count: 3, active: 2 }}>
      <Header title={editNameCopy.header} action="gear" />
      <View style={{ position: 'relative', height: 730 }}>
        <BackLink style={{ position: 'absolute', left: 24, top: Y(140), flexDirection: 'row' }} />

        <SectionLabel dotColor="var(--text)" style={{ position: 'absolute', left: 20, top: Y(174) }}>
          {editNameCopy.usernameHeading.replace('● ', '')}
        </SectionLabel>
        <Text variant="caption" color="var(--text-80)" style={{ position: 'absolute', left: 36, top: Y(203), width: 330, lineHeight: '14px' }}>
          {editNameCopy.usernameNote}
        </Text>
        <div style={{ position: 'absolute', left: 20, top: Y(246) }}>
          <TextField placeholder={editNameCopy.usernamePlaceholder} value={username} onChange={setUsername} autoComplete="username" autoCapitalize="none" width={361} height={56} />
        </div>

        <SectionLabel dotColor="var(--text)" style={{ position: 'absolute', left: 20, top: Y(317) }}>
          {editNameCopy.displayNameHeading.replace('● ', '')}
        </SectionLabel>
        <Text variant="caption" color="var(--text-80)" style={{ position: 'absolute', left: 36, top: Y(346), width: 330, lineHeight: '14px' }}>
          {editNameCopy.displayNameNote}
        </Text>
        <div style={{ position: 'absolute', left: 20, top: Y(389) }}>
          <TextField placeholder={editNameCopy.displayNamePlaceholder} value={displayName} onChange={setDisplayName} autoComplete="nickname" autoCapitalize="words" width={361} height={56} />
        </div>

        <div style={{ position: 'absolute', left: 25, top: Y(774) }}>
          <PrimaryButton label={editNameCopy.doneButton} onPress={done} variant="glow" width={352} height={49} radius="var(--r-20)" />
        </div>
      </View>
    </Screen>
  );
}
