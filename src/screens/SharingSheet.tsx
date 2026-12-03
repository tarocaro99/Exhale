// Sharing settings sheet (§6.9, 231:4943). Coordinates below are sheet-local pt measured from the frame.
import { Sheet } from '../components/Sheet';
import { Toggle } from '../components/Toggle';
import { PrimaryButton } from '../components/PrimaryButton';
import { Text, View } from '../components/primitives';
import { useApp } from '../store/app';
import { sharingSheetCopy as copy } from '../data/mock';

// 2px full-width divider, rgb(29,29,29) in the frame (no token) ≈ white @ 5%.
const divider = { height: 2, background: 'rgb(255 255 255 / 0.05)', flex: 'none' } as const;

function SettingRow({
  label,
  help,
  value,
  onChange,
}: {
  label: string;
  help: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <View row style={{ height: 70, padding: '0 28px', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <View style={{ paddingTop: 9.5 }}>
        <Text style={{ font: '500 16px/21.6px var(--font-grotesk)', letterSpacing: '0.01em' }} color="var(--sheet-title)">
          {label}
        </Text>
        <Text style={{ font: '400 11px/15px var(--font-grotesk)' }} color="var(--sheet-desc)">
          {help}
        </Text>
      </View>
      <View style={{ marginTop: 14 }}>
        <Toggle value={value} onChange={onChange} aria-label={label} />
      </View>
    </View>
  );
}

export default function SharingSheet() {
  const s = useApp();
  return (
    <Sheet open={s.sharingSheetOpen} onClose={() => s.setSharingSheetOpen(false)} aria-label={copy.title}>
      <View style={{ padding: '0 28px' }}>
        <Text variant="title" color="var(--text)" style={{ marginTop: -4.5 }}>
          {copy.title}
        </Text>
        <Text style={{ font: '400 12px/16.2px var(--font-grotesk)', marginTop: -2 }} color="var(--sheet-desc)">
          {copy.description}
        </Text>
      </View>
      <View style={{ marginTop: 15.3 }}>
        <div style={divider} />
        <SettingRow label={copy.autoShareLabel} help={copy.autoShareHelp} value={s.autoShare} onChange={s.setAutoShare} />
        <div style={divider} />
        <SettingRow label={copy.showRealNameLabel} help={copy.showRealNameHelp} value={s.showRealName} onChange={s.setShowRealName} />
        <div style={divider} />
        <SettingRow
          label={copy.showRawNumbersLabel}
          help={copy.showRawNumbersHelp}
          value={s.showRawNumbers}
          onChange={s.setShowRawNumbers}
        />
      </View>
      <View style={{ marginTop: 12, alignItems: 'center' }}>
        <PrimaryButton label={copy.doneButton} width={352} onPress={() => s.setSharingSheetOpen(false)} />
      </View>
    </Sheet>
  );
}
