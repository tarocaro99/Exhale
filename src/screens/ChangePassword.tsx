import { useState } from 'react';
import { Screen } from '../components/Screen';
import { Header } from '../components/Header';
import { Backdrop } from '../components/Backdrop';
import { TextField } from '../components/TextField';
import { PrimaryButton } from '../components/PrimaryButton';
import { Text, View } from '../components/primitives';
import { BackLink, SectionLabel } from '../components/common';
import { useNav } from '../navigation/useNav';
import { useApp } from '../store/app';
import { changePasswordCopy as copy } from '../data/mock';

export default function ChangePassword() {
  const nav = useNav();
  const setPassword = useApp((s) => s.setPassword);
  const showToast = useApp((s) => s.showToast);
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');

  const submit = () => {
    if (!pw || !confirm) return setError('Please fill in both fields.');
    if (pw !== confirm) return setError('Passwords don’t match.');
    setPassword(pw);
    showToast('Password updated');
    nav.back();
  };
  const bad = !!error;
  const heading = (s: string) => s.replace('● ', '');

  return (
    <Screen tab="profile" background={<Backdrop name="texture-964" />} dots={{ count: 3, active: 2 }}>
      <Header title={copy.header} action="gear" />
      <BackLink style={{ marginLeft: 24, marginTop: 32, alignSelf: 'flex-start' }} />
      <SectionLabel dotColor="var(--text)" style={{ marginLeft: 20, marginTop: 19, gap: 11 }}>
        {heading(copy.newPasswordHeading)}
      </SectionLabel>
      <Text variant="caption" color="var(--text)" style={{ display: 'block', marginLeft: 36, marginTop: 8, maxWidth: 330 }}>
        {copy.newPasswordNote}
      </Text>
      <View style={{ marginLeft: 20, marginTop: 17 }}>
        <TextField placeholder={copy.newPasswordPlaceholder} type="password" autoComplete="new-password" value={pw} onChange={(v) => { setPw(v); setError(''); }} width={360} height={56} invalid={bad} />
      </View>
      <SectionLabel dotColor="var(--text)" style={{ marginLeft: 20, marginTop: 15, gap: 11 }}>
        {heading(copy.confirmPasswordHeading)}
      </SectionLabel>
      <View style={{ marginLeft: 20, marginTop: 9 }}>
        <TextField placeholder={copy.confirmPasswordPlaceholder} type="password" autoComplete="new-password" enterKeyHint="done" value={confirm} onChange={(v) => { setConfirm(v); setError(''); }} width={360} height={56} invalid={bad} onSubmit={submit} />
      </View>
      <div style={{ marginLeft: 36, marginTop: 6, height: 14 }} role="alert">
        {error && (
          <Text variant="caption" color="var(--coral)">
            {error}
          </Text>
        )}
      </div>
      <View style={{ marginLeft: 25, marginTop: 351 }}>
        <PrimaryButton label={copy.changePasswordButton} onPress={submit} width={352} height={48} radius="var(--r-14)" />
      </View>
    </Screen>
  );
}
