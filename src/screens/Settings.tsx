import { useState } from 'react';
import type { ReactNode } from 'react';
import { Screen } from '../components/Screen';
import { Header } from '../components/Header';
import { Backdrop } from '../components/Backdrop';
import { LiveClock } from '../components/LiveClock';
import { Icon } from '../components/Icon';
import { Toggle } from '../components/Toggle';
import { PrimaryButton } from '../components/PrimaryButton';
import { Pressable, Text, View } from '../components/primitives';
import { BackLink, IOSDialog, SectionLabel } from '../components/common';
import { TimePicker } from './settings/TimePicker';
import { useNav } from '../navigation/useNav';
import { formatTriggerTime, useApp } from '../store/app';
import { settingsCopy as copy } from '../data/mock';

// Module-level so the simulated device feed is never duplicated.
let simTimer: number | undefined;

const ROW_H = 66;

function Row({ icon, title, right, onPress }: { icon?: ReactNode; title: string; right: ReactNode; onPress?: () => void }) {
  const body = (
    <>
      {icon && <div style={{ position: 'absolute', left: 11, top: 0, bottom: 0, width: 42, /* icon centre x=53 (frame) */ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{icon}</div>}
      <Text variant="row-title" color="var(--text)" style={{ marginLeft: icon ? 66 : 20 }}>
        {title}
      </Text>
      <div style={{ marginLeft: 'auto', marginRight: 17, display: 'flex', alignItems: 'center' }}>{right}</div>
    </>
  );
  const style = { position: 'relative', width: 360, height: ROW_H, boxSizing: 'border-box', borderRadius: 'var(--r-20)', border: '1px solid rgb(255 255 255 / 0.9)', background: 'rgb(26 26 26 / 0.7)', flexDirection: 'row', alignItems: 'center', textAlign: 'left' } as const;
  return onPress ? (
    <Pressable onPress={onPress} aria-label={title} style={style}>
      {body}
    </Pressable>
  ) : (
    <View style={style}>{body}</View>
  );
}

const val = (s: string) => (
  <Text variant="label" color="var(--sage)">
    {s}
  </Text>
);

export default function Settings() {
  const nav = useNav();
  const triggerTime = useApp((s) => s.triggerTime);
  const setTriggerTime = useApp((s) => s.setTriggerTime);
  const notifications = useApp((s) => s.notifications);
  const setNotifications = useApp((s) => s.setNotifications);
  const devices = useApp((s) => s.devices);
  const addDevice = useApp((s) => s.addDevice);
  const addPuff = useApp((s) => s.addPuff);
  const logOut = useApp((s) => s.logOut);
  const showToast = useApp((s) => s.showToast);
  const [picker, setPicker] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [btUnavailable, setBtUnavailable] = useState(false);

  const pair = async () => {
    const bt = (navigator as unknown as { bluetooth?: { requestDevice: (o: unknown) => Promise<{ id: string; name?: string }> } }).bluetooth;
    if (!bt) {
      setBtUnavailable(true);
      return;
    }
    try {
      const d = await bt.requestDevice({ acceptAllDevices: true });
      addDevice({ id: d.id, name: d.name ?? 'DVS Module' });
      showToast('Device paired');
    } catch {
      /* user cancelled */
    }
  };

  const simulate = () => {
    addDevice({ id: 'sim-1', name: 'DVS Module (Simulated)', simulated: true });
    if (simTimer === undefined) simTimer = window.setInterval(() => addPuff(), 8000);
    showToast('Simulated device paired');
  };

  return (
    <Screen tab="profile" background={<Backdrop name="texture-1204" />} dots={{ count: 3, active: 2 }}>
      <Header title={copy.header} action="menu" />
      <BackLink style={{ marginLeft: 24, marginTop: 32, alignSelf: 'flex-start' }} />
      <View style={{ marginLeft: 20, marginTop: 24, gap: 8 }}>
        <Row icon={<LiveClock />} title={copy.dailyTriggerTime} right={val(`${formatTriggerTime(triggerTime)}  ›`)} onPress={() => setPicker(true)} />
        <Row icon={<Icon name="pods-row" width={40} height={26} />} title={copy.friendsAndPods} right={val(copy.friendsAndPodsValue)} onPress={() => nav.push('/pods')} />
        <Row title={copy.notifications} right={<Toggle value={notifications} onChange={setNotifications} aria-label={copy.notifications} />} />
        <Row title={copy.password} right={val(copy.passwordValue)} onPress={() => nav.push('/settings/password')} />
        <Row title={copy.logOut} right={val(copy.logOutValue)} onPress={() => setLogoutOpen(true)} />
      </View>

      <SectionLabel dotColor="var(--green-pale)" style={{ marginLeft: 20, marginTop: 26, gap: 11 }}>
        {copy.devicesHeading.replace('● ', '')}
      </SectionLabel>
      <Text variant="label" color="var(--text-70)" style={{ display: 'block', textAlign: 'center', marginTop: 7, padding: '0 20px', textTransform: 'uppercase' }}>
        {copy.devicesDescription}
      </Text>
      <div style={{ marginLeft: 21, marginTop: 8, height: 15, width: 360, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
        <Text variant="caption" color="var(--text-70)">
          {devices.length ? devices.map((d) => d.name).join(', ') : copy.noDevices}
        </Text>
      </div>
      <View style={{ marginLeft: 20, marginTop: 14 }}>
        <PrimaryButton label={copy.pairNewDevice} onPress={pair} width={360} height={55} radius="var(--r-14)" color="var(--mint)" />
      </View>
      <View style={{ alignItems: 'center', marginTop: 7 }}>
        <Pressable hitSlop44 onPress={simulate} aria-label="Simulate a device">
          <Text variant="caption" color="var(--text)">
            {copy.simulateDevice}
          </Text>
        </Pressable>
      </View>

      <TimePicker open={picker} value={triggerTime} onClose={() => setPicker(false)} onDone={setTriggerTime} />
      <IOSDialog
        open={logoutOpen}
        kind="action-sheet"
        actions={[
          {
            label: 'Log Out',
            style: 'destructive',
            onPress: () => {
              setLogoutOpen(false);
              logOut();
              nav.reset('/login');
            },
          },
          { label: 'Cancel', style: 'cancel', onPress: () => setLogoutOpen(false) },
        ]}
      />
      <IOSDialog
        open={btUnavailable}
        title="Bluetooth isn’t available"
        message="Use “simulate a device” below to try the pairing flow."
        actions={[{ label: 'OK', onPress: () => setBtUnavailable(false) }]}
      />
    </Screen>
  );
}
