// Login (231:4626) and Signup (231:4705): one screen, `mode` switches the form below a shared top section (§6.1–6.2).
// Frame y → content y = y − 58 (Screen's scroll content starts under the status bar).
import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Screen } from '../components/Screen';
import { Backdrop } from '../components/Backdrop';
import { Icon } from '../components/Icon';
import { PrimaryButton } from '../components/PrimaryButton';
import { TextField } from '../components/TextField';
import { Pressable, Text, View } from '../components/primitives';
import { useApp } from '../store/app';
import { useNav } from '../navigation/useNav';
import { authCopy } from '../data/mock';

const Y = (frameY: number) => frameY - 58;
type Mode = 'login' | 'signup';

/** Local auth pill (50pt tall, 1px sage stroke, selected segment = sage fill, #2E2E2E text). */
function AuthPill({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) {
  const reduce = useReducedMotion();
  const seg = (value: Mode, label: string) => {
    const on = mode === value;
    return (
      <Pressable
        feedback="none"
        onPress={() => onChange(value)}
        aria-label={label}
        style={{ flex: 1, height: 42, alignItems: 'center', justifyContent: 'center', position: 'relative', zIndex: 1 }}
      >
        <Text variant={on ? 'segment-active' : 'segment'} color={on ? 'var(--surface-3)' : 'var(--text)'} style={{ letterSpacing: '0.05em' }}>
          {label}
        </Text>
      </Pressable>
    );
  };
  return (
    <View
      row
      style={{
        position: 'relative',
        width: 361,
        height: 50,
        boxSizing: 'border-box',
        padding: 3,
        borderRadius: 'var(--r-20)',
        border: '1px solid var(--sage-80)',
      }}
    >
      <motion.span
        aria-hidden
        initial={false}
        animate={{ x: mode === 'login' ? 0 : '100%' }}
        transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 400, damping: 36 }}
        style={{
          position: 'absolute',
          // Even 3pt inset on all four sides (matches the 3pt padding the segments sit in).
          left: 3,
          top: 3,
          bottom: 3,
          width: 'calc(50% - 3px)',
          borderRadius: 'var(--r-14)',
          background: 'var(--sage-80)',
        }}
      />
      {seg('login', authCopy.logInTab)}
      {seg('signup', authCopy.signUpTab)}
    </View>
  );
}

function Heading({ children, dot, tracking, size }: { children: string; dot: string; tracking?: string; size?: number }) {
  return (
    <View row style={{ alignItems: 'center', gap: 11, marginLeft: 20 }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: dot, flex: 'none' }} />
      <Text variant="section" color="var(--text)" style={{ letterSpacing: tracking, fontSize: size }}>
        {children.replace('● ', '')}
      </Text>
    </View>
  );
}

export default function Auth({ mode }: { mode: Mode }) {
  const nav = useNav();
  const reduce = useReducedMotion();
  const logIn = useApp((s) => s.logIn);
  const [user, setUser] = useState('');
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');

  const submit = () => {
    logIn();
    nav.reset('/home');
  };
  const fade = reduce ? { duration: 0 } : { duration: 0.2, ease: 'easeOut' as const };

  return (
    <Screen background={<Backdrop name="auth" />}>
      <div style={{ position: 'relative', width: 402, minHeight: Y(874) }}>
        {/* Shared top section: stays put across modes. */}
        <View row style={{ position: 'absolute', left: 0, right: 0, top: Y(159) - 23 + 23, height: 46, alignItems: 'center', justifyContent: 'center', gap: 13 }}>
          <Text variant="logo" color="var(--text)">
            {authCopy.wordmark}
          </Text>
          <Icon name="logo-mark" width={14} height={40} />
        </View>
        <Text variant="label" color="var(--text)" style={{ position: 'absolute', left: 0, right: 0, top: Y(222), textAlign: 'center', letterSpacing: '0.24em' }}>
          {authCopy.tagline}
        </Text>

        <div style={{ position: 'absolute', left: 20, top: Y(277) }}>
          <AuthPill mode={mode} onChange={(m) => nav.silent(`/${m}`)} />
        </div>

        {/* Form: crossfades (opacity only) when the mode changes. */}
        <motion.div
          key={mode}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={fade}
          style={{ position: 'relative', paddingTop: Y(363), paddingBottom: 40 }}
        >
          {mode === 'login' ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submit();
              }}
            >
              <Heading dot="var(--sage-60)" tracking="0.1em">{authCopy.welcomeBack}</Heading>
              <View style={{ marginLeft: 20, marginTop: 16, gap: 16 }}>
                <TextField placeholder={authCopy.usernameOrEmailField} value={user} onChange={setUser} autoComplete="username" autoCapitalize="none" enterKeyHint="next" />
                <TextField placeholder={authCopy.passwordField} value={pw} onChange={setPw} type="password" autoComplete="current-password" enterKeyHint="go" onSubmit={submit} />
              </View>
              <View style={{ marginLeft: 20, marginTop: 16 }}>
                <PrimaryButton variant="light" label={authCopy.logInButton} onPress={submit} width={361} height={56} />
              </View>
              <View row style={{ justifyContent: 'center', marginTop: 18 }}>
                <Text variant="caption" color="var(--text)">
                  {"don't have an account?\u00A0\u00A0"}
                </Text>
                <Pressable hitSlop44 feedback="opacity" onPress={() => nav.silent('/signup')} aria-label="Sign up">
                  <Text variant="caption" color="var(--text)">
                    sign up
                  </Text>
                </Pressable>
              </View>
            </form>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submit();
              }}
            >
              <div style={{ height: 1 }} />
              <Heading dot="var(--sage-60)" size={15}>{authCopy.createAccountHeading}</Heading>
              <View style={{ marginLeft: 20, marginTop: 18, gap: 16 }}>
                <TextField placeholder={authCopy.usernameOrEmailField} value={user} onChange={setUser} autoComplete="username" autoCapitalize="none" enterKeyHint="next" />
                <TextField placeholder={authCopy.passwordField} value={pw} onChange={setPw} type="password" autoComplete="new-password" enterKeyHint="next" />
                <TextField placeholder={authCopy.confirmPasswordField} value={confirm} onChange={setConfirm} type="password" autoComplete="new-password" enterKeyHint="go" onSubmit={submit} />
              </View>
              <div style={{ marginTop: 36 }}>
                <Heading dot="var(--sage)" size={15}>{authCopy.yourUsernameHeading}</Heading>
              </div>
              <Text variant="label" color="var(--mint)" style={{ display: 'block', marginLeft: 21, marginTop: 19, letterSpacing: '0.1em' }}>
                {authCopy.autoGeneratedCaption}
              </Text>
              <View
                row
                aria-label="Your username"
                style={{
                  marginLeft: 20,
                  marginTop: 15,
                  width: 361,
                  height: 47,
                  boxSizing: 'border-box',
                  padding: '0 20px 0 17px',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderRadius: 'var(--r-16)',
                  background: 'var(--sage-80)',
                }}
              >
                <Text color="var(--surface-3)" style={{ font: '600 13.5px/1.35 var(--font-grotesk)' }}>
                  {authCopy.handle}
                </Text>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--surface-3)' }} />
              </View>
              <View style={{ marginLeft: 20, marginTop: 16 }}>
                <PrimaryButton variant="glow" accent dashed label={authCopy.createAccountButton} color="var(--mint)" tracking="0.19em" onPress={submit} width={361} height={56} radius="var(--r-20)" />
              </View>
            </form>
          )}
        </motion.div>
      </div>
    </Screen>
  );
}
