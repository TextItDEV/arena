import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton, PrimaryButton } from './UI';
import { authenticateWithBiometrics, hasStoredPin, savePin, verifyPin } from '../services/security';
import type { LockMode } from '../data/types';
import { colors, radii, spacing, type } from '../theme';

export function ParentLockScreen({ mode, onUnlocked, onClose }: { mode: LockMode; onUnlocked: () => void; onClose: () => void }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [showPinFallback, setShowPinFallback] = useState(mode === 'pin');
  const [pinAvailable, setPinAvailable] = useState(false);
  const [isChecking, setIsChecking] = useState(mode === 'biometric');
  const attempted = useRef(false);

  useEffect(() => {
    let mounted = true;
    void hasStoredPin().then((available) => {
      if (mounted) setPinAvailable(available);
    });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (mode !== 'biometric' || attempted.current) return;
    attempted.current = true;
    void (async () => {
      const result = await authenticateWithBiometrics();
      if (result.success) {
        onUnlocked();
      } else {
        setIsChecking(false);
        setError(result.message ?? 'Face ID could not unlock the wish list.');
        if (pinAvailable) setShowPinFallback(true);
      }
    })();
  }, [mode, onUnlocked, pinAvailable]);

  const submitPin = async (candidate: string) => {
    if (candidate.length < 4) return;
    const valid = await verifyPin(candidate);
    if (valid) {
      onUnlocked();
    } else {
      setPin('');
      setError('That PIN did not match. Try again.');
    }
  };

  const addDigit = (digit: string) => {
    if (pin.length >= 4) return;
    const next = `${pin}${digit}`;
    setPin(next);
    if (next.length === 4) void submitPin(next);
  };

  return (
    <View style={styles.lockRoot}>
      <View style={styles.lockOrb} />
      <View style={styles.lockHeader}><IconButton icon="close" label="Back" variant="dark" onPress={onClose} /></View>
      <View style={styles.lockContent}>
        <View style={styles.lockIcon}><Ionicons name={mode === 'biometric' && !showPinFallback ? 'scan-outline' : 'lock-closed-outline'} size={32} color={colors.gold} /></View>
        <Text style={styles.lockEyebrow}>PARENT SPACE</Text>
        <Text style={styles.lockTitle}>{showPinFallback || mode === 'pin' ? 'Enter your PIN' : 'Unlock your wish list'}</Text>
        <Text style={styles.lockCopy}>{showPinFallback || mode === 'pin' ? 'Only you need to see the details they asked for.' : 'Use Face ID to open your private notes. Nothing biometric is stored by Santa Call.'}</Text>

        {isChecking && !showPinFallback ? (
          <View style={styles.checking}><ActivityIndicator color={colors.gold} /><Text style={styles.checkingText}>Waiting for Face ID…</Text></View>
        ) : null}

        {showPinFallback || mode === 'pin' ? (
          <>
            <View style={styles.pinDots}>
              {[0, 1, 2, 3].map((index) => <View key={index} style={[styles.pinDot, pin.length > index && styles.pinDotFilled]} />)}
            </View>
            <PinPad onDigit={addDigit} onBackspace={() => setPin((current) => current.slice(0, -1))} />
          </>
        ) : null}

        {error ? <Text style={styles.lockError}>{error}</Text> : null}
        {mode === 'biometric' && !showPinFallback && pinAvailable ? <Pressable onPress={() => { setShowPinFallback(true); setIsChecking(false); setError(null); }}><Text style={styles.fallbackLink}>Use PIN instead</Text></Pressable> : null}
        {mode === 'biometric' && !pinAvailable && !isChecking ? <Text style={styles.noPinHint}>Go to Settings to create a PIN if Face ID is unavailable.</Text> : null}
      </View>
    </View>
  );
}

export function PinPad({ onDigit, onBackspace }: { onDigit: (digit: string) => void; onBackspace: () => void }) {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'back'];
  return (
    <View style={styles.pinPad}>
      {keys.map((key, index) => {
        if (!key) return <View key={`empty-${index}`} style={styles.key} />;
        if (key === 'back') return <Pressable key={key} onPress={onBackspace} style={({ pressed }) => [styles.key, pressed && styles.keyPressed]}><Ionicons name="backspace-outline" size={22} color={colors.white} /></Pressable>;
        return <Pressable key={key} accessibilityLabel={`PIN digit ${key}`} onPress={() => onDigit(key)} style={({ pressed }) => [styles.key, pressed && styles.keyPressed]}><Text style={styles.keyText}>{key}</Text></Pressable>;
      })}
    </View>
  );
}

export function LockChoiceModal({ visible, onClose, onPin, onBiometric, onDisable, message }: { visible: boolean; onClose: () => void; onPin: () => void; onBiometric: () => void; onDisable?: () => void; message?: string | null }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={[styles.choiceSheet, { paddingBottom: Math.max(insets.bottom, spacing.xl) }]}>
          <View style={styles.handle} />
          <View style={styles.sheetHeader}><View><Text style={styles.sheetEyebrow}>PARENT LOCK</Text><Text style={styles.sheetTitle}>Keep wishes private</Text></View><IconButton icon="close" label="Close" variant="ghost" onPress={onClose} /></View>
          <Text style={styles.sheetCopy}>Choose how you want to protect the wish list. Lock is off by default, and everything stays on this device.</Text>
          {message ? <Text style={styles.modalMessage}>{message}</Text> : null}
          <Pressable onPress={onBiometric} style={({ pressed }) => [styles.choiceRow, pressed && styles.keyPressed]}><View style={[styles.choiceIcon, { backgroundColor: colors.tealSoft }]}><Ionicons name="scan-outline" size={22} color={colors.teal} /></View><View style={styles.choiceCopy}><Text style={styles.choiceTitle}>Face ID or biometrics</Text><Text style={styles.choiceSub}>Fastest when your device supports it</Text></View><Ionicons name="chevron-forward" size={19} color={colors.inkFaint} /></Pressable>
          <Pressable onPress={onPin} style={({ pressed }) => [styles.choiceRow, pressed && styles.keyPressed]}><View style={[styles.choiceIcon, { backgroundColor: colors.goldSoft }]}><Ionicons name="keypad-outline" size={22} color="#A26D22" /></View><View style={styles.choiceCopy}><Text style={styles.choiceTitle}>Create a 4-digit PIN</Text><Text style={styles.choiceSub}>A simple offline fallback</Text></View><Ionicons name="chevron-forward" size={19} color={colors.inkFaint} /></Pressable>
          {onDisable ? <Pressable onPress={onDisable} style={styles.disableLock}><Text style={styles.disableText}>Turn parent lock off</Text></Pressable> : null}
        </View>
      </View>
    </Modal>
  );
}

export function PinSetupModal({ visible, onClose, onSaved }: { visible: boolean; onClose: () => void; onSaved: () => Promise<void> }) {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<'create' | 'confirm'>('create');
  const [firstPin, setFirstPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setStep('create'); setFirstPin(''); setConfirmPin(''); setError(null); setSaving(false);
  }, [visible]);

  const current = step === 'create' ? firstPin : confirmPin;
  const onDigit = (digit: string) => {
    if (current.length >= 4) return;
    const next = `${current}${digit}`;
    if (step === 'create') {
      setFirstPin(next);
      if (next.length === 4) setTimeout(() => setStep('confirm'), 120);
    } else {
      setConfirmPin(next);
      if (next.length === 4) {
        if (next !== firstPin) {
          setError('Those PINs do not match. Start again.');
          setConfirmPin('');
        } else {
          void (async () => {
            setSaving(true);
            await savePin(next);
            await onSaved();
            setSaving(false);
            onClose();
          })();
        }
      }
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={[styles.choiceSheet, { paddingBottom: Math.max(insets.bottom, spacing.xl) }]}>
          <View style={styles.handle} />
          <View style={styles.sheetHeader}><View><Text style={styles.sheetEyebrow}>NEW PIN</Text><Text style={styles.sheetTitle}>{step === 'create' ? 'Choose a PIN' : 'Confirm your PIN'}</Text></View><IconButton icon="close" label="Close" variant="ghost" onPress={onClose} /></View>
          <Text style={styles.sheetCopy}>{step === 'create' ? 'Pick four digits you will remember. Santa Call stores only a secure hash.' : 'Enter the same four digits once more.'}</Text>
          <View style={styles.pinDotsDark}>{[0, 1, 2, 3].map((index) => <View key={index} style={[styles.pinDotDark, current.length > index && styles.pinDotDarkFilled]} />)}</View>
          <PinPad onDigit={onDigit} onBackspace={() => step === 'create' ? setFirstPin((value) => value.slice(0, -1)) : setConfirmPin((value) => value.slice(0, -1))} />
          {error ? <Text style={styles.modalMessage}>{error}</Text> : null}
          {saving ? <ActivityIndicator color={colors.red} style={styles.saving} /> : null}
          {step === 'confirm' ? <PrimaryButton title="Start over" variant="outline" onPress={() => { setStep('create'); setFirstPin(''); setConfirmPin(''); setError(null); }} style={styles.startOver} /> : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  lockRoot: { flex: 1, backgroundColor: colors.navy, overflow: 'hidden' },
  lockOrb: { position: 'absolute', width: 390, height: 390, borderRadius: 195, backgroundColor: 'rgba(61,120,144,0.28)', top: -160, right: -180 },
  lockHeader: { paddingTop: spacing.xl, paddingHorizontal: spacing.xl, alignItems: 'flex-start' },
  lockContent: { flex: 1, alignItems: 'center', paddingHorizontal: spacing.xxxl, paddingTop: 70 },
  lockIcon: { width: 78, height: 78, borderRadius: 28, backgroundColor: 'rgba(246,201,108,0.15)', alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xl },
  lockEyebrow: { ...type.eyebrow, color: colors.gold, marginBottom: 8 },
  lockTitle: { color: colors.white, fontSize: 25, lineHeight: 31, fontWeight: '900', textAlign: 'center' },
  lockCopy: { color: 'rgba(255,255,255,0.68)', fontSize: 14, lineHeight: 21, fontWeight: '600', textAlign: 'center', maxWidth: 320, marginTop: spacing.md },
  checking: { alignItems: 'center', marginTop: spacing.xxxl, gap: spacing.md },
  checkingText: { color: 'rgba(255,255,255,0.7)', fontSize: 13, fontWeight: '700' },
  pinDots: { flexDirection: 'row', gap: 14, marginTop: spacing.xxxl, marginBottom: spacing.xl },
  pinDot: { width: 13, height: 13, borderRadius: 7, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.45)' },
  pinDotFilled: { backgroundColor: colors.gold, borderColor: colors.gold },
  pinPad: { width: 244, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12 },
  key: { width: 68, height: 52, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  keyPressed: { opacity: 0.68 },
  keyText: { color: colors.white, fontSize: 21, lineHeight: 26, fontWeight: '700' },
  lockError: { color: '#FFB1A4', fontSize: 12, lineHeight: 17, fontWeight: '700', textAlign: 'center', marginTop: spacing.lg },
  fallbackLink: { color: colors.gold, fontSize: 13, fontWeight: '800', marginTop: spacing.xl },
  noPinHint: { color: 'rgba(255,255,255,0.55)', fontSize: 12, lineHeight: 17, fontWeight: '600', textAlign: 'center', marginTop: spacing.xl, maxWidth: 260 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(20,36,59,0.58)' },
  choiceSheet: { backgroundColor: colors.canvas, borderTopLeftRadius: radii.xl, borderTopRightRadius: radii.xl, paddingTop: spacing.md, paddingHorizontal: spacing.xl },
  handle: { width: 42, height: 5, borderRadius: 3, backgroundColor: colors.borderStrong, alignSelf: 'center', marginBottom: spacing.xl },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.md },
  sheetEyebrow: { ...type.eyebrow, color: colors.red, marginBottom: 5 },
  sheetTitle: { ...type.title, color: colors.ink },
  sheetCopy: { color: colors.inkMuted, fontSize: 13, lineHeight: 19, fontWeight: '600', marginTop: spacing.md, marginBottom: spacing.lg },
  modalMessage: { color: colors.red, fontSize: 12, lineHeight: 17, fontWeight: '700', marginBottom: spacing.md },
  choiceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.border, borderRadius: radii.md, padding: spacing.md, marginBottom: spacing.md },
  choiceIcon: { width: 45, height: 45, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  choiceCopy: { flex: 1 },
  choiceTitle: { color: colors.ink, fontSize: 14, fontWeight: '800' },
  choiceSub: { color: colors.inkMuted, fontSize: 11, lineHeight: 15, fontWeight: '600', marginTop: 3 },
  disableLock: { alignItems: 'center', paddingVertical: spacing.lg },
  disableText: { color: colors.red, fontSize: 13, fontWeight: '800' },
  pinDotsDark: { flexDirection: 'row', justifyContent: 'center', gap: 14, marginBottom: spacing.xl },
  pinDotDark: { width: 13, height: 13, borderRadius: 7, borderWidth: 1.5, borderColor: colors.borderStrong },
  pinDotDarkFilled: { backgroundColor: colors.red, borderColor: colors.red },
  saving: { marginTop: spacing.lg },
  startOver: { marginTop: spacing.xl, minHeight: 46 },
});
