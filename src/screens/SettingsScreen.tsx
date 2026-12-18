import React, { useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LockChoiceModal, PinSetupModal } from '../components/ParentLock';
import { AppBackground, Divider, IconButton, ScreenHeader, Tag, ToastBanner } from '../components/UI';
import { useAppData } from '../context/AppDataContext';
import { clearStoredPin, authenticateWithBiometrics } from '../services/security';
import { APP_URLS } from '../services/urls';
import { colors, radii, spacing, type } from '../theme';

export function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { settings, setLockMode } = useAppData();
  const [showLockChoice, setShowLockChoice] = useState(false);
  const [showPinSetup, setShowPinSetup] = useState(false);
  const [lockMessage, setLockMessage] = useState<string | null>(null);

  const openUrl = async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) await Linking.openURL(url);
      else Alert.alert('Link unavailable', 'Please check the URL in app.json before release.');
    } catch {
      Alert.alert('Link unavailable', 'Please check the URL in app.json before release.');
    }
  };

  const enableBiometric = async () => {
    setLockMessage(null);
    const result = await authenticateWithBiometrics();
    if (result.success) {
      await setLockMode('biometric');
      setShowLockChoice(false);
    } else {
      setLockMessage(result.message ?? 'Biometrics are unavailable. You can create a PIN instead.');
    }
  };

  const disableLock = async () => {
    await clearStoredPin();
    await setLockMode('off');
    setShowLockChoice(false);
    setLockMessage(null);
  };

  return (
    <AppBackground>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + 110 }]} showsVerticalScrollIndicator={false}>
        <ScreenHeader eyebrow="MAKE IT YOURS" title="Settings" subtitle="Quiet, private, and ready for Christmas." right={<IconButton icon="ellipsis-horizontal" label="More settings" variant="ghost" />} />

        {lockMessage ? <ToastBanner icon="information-circle-outline" message={lockMessage} tone="navy" /> : null}

        <View style={styles.sectionCard}>
          <Text style={styles.cardEyebrow}>PARENT PRIVACY</Text>
          <Text style={styles.cardTitle}>Wish list lock</Text>
          <Text style={styles.cardCopy}>Protect the parent section while leaving the pretend call easy for everyone to enjoy.</Text>
          <Pressable onPress={() => { setLockMessage(null); setShowLockChoice(true); }} style={({ pressed }) => [styles.settingRow, pressed && styles.pressed]}>
            <View style={[styles.settingIcon, { backgroundColor: settings.lockMode === 'off' ? colors.canvas : colors.greenSoft }]}><Ionicons name={settings.lockMode === 'off' ? 'lock-open-outline' : 'lock-closed-outline'} size={21} color={settings.lockMode === 'off' ? colors.inkMuted : colors.green} /></View>
            <View style={styles.settingCopy}><Text style={styles.settingTitle}>{settings.lockMode === 'off' ? 'Off for now' : settings.lockMode === 'pin' ? 'Protected with PIN' : 'Protected with biometrics'}</Text><Text style={styles.settingSub}>{settings.lockMode === 'off' ? 'Tap to choose Face ID or a PIN' : 'Tap to change or turn it off'}</Text></View>
            <Ionicons name="chevron-forward" size={19} color={colors.inkFaint} />
          </Pressable>
          <View style={styles.lockTrust}><Ionicons name="shield-checkmark-outline" size={16} color={colors.green} /><Text style={styles.lockTrustText}>Your PIN is hashed and kept in the device secure store. Santa Call never sees or uploads it.</Text></View>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.cardEyebrow}>HOW IT WORKS</Text>
          <SettingInfo icon="call-outline" title="Novelty call only" copy="Santa Call never uses CallKit, your phone line, or emergency-style screens. It is a playful in-app experience." />
          <Divider />
          <SettingInfo icon="cloud-offline-outline" title="Offline by design" copy="Calls, notes, audio, and wish history are stored locally. No accounts, servers, analytics, or cloud sync." />
          <Divider />
          <SettingInfo icon="notifications-outline" title="Local reminders" copy="A scheduled call uses an on-device notification. Tap the reminder to open the pretend ringing screen." />
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.cardEyebrow}>HELP & TRANSPARENCY</Text>
          <LinkRow icon="document-text-outline" title="Privacy policy" subtitle="What Santa Call stores, and what it never collects" onPress={() => void openUrl(APP_URLS.privacyPolicy)} />
          <Divider />
          <LinkRow icon="mail-outline" title="Contact support" subtitle={APP_URLS.supportEmail} onPress={() => void openUrl(`mailto:${APP_URLS.supportEmail}`)} />
          <Divider />
          <LinkRow icon="globe-outline" title="Support page" subtitle="Setup help and troubleshooting" onPress={() => void openUrl(APP_URLS.support)} />
        </View>

        <View style={styles.appFooter}>
          <Tag label="SANTA CALL" icon="sparkles-outline" color={colors.red} background={colors.redSoft} />
          <Text style={styles.version}>Version {Constants.expoConfig?.version ?? '1.0.0'} · Built for small moments</Text>
          <Text style={styles.disclaimer}>Santa Call is a novelty app and is not affiliated with or endorsed by Santa Claus, any carrier, or any emergency service.</Text>
        </View>
      </ScrollView>
      <LockChoiceModal
        visible={showLockChoice}
        onClose={() => setShowLockChoice(false)}
        onPin={() => { setShowLockChoice(false); setShowPinSetup(true); }}
        onBiometric={() => void enableBiometric()}
        onDisable={settings.lockMode !== 'off' ? () => void disableLock() : undefined}
        message={lockMessage}
      />
      <PinSetupModal visible={showPinSetup} onClose={() => setShowPinSetup(false)} onSaved={() => setLockMode('pin')} />
    </AppBackground>
  );
}

function SettingInfo({ icon, title, copy }: { icon: keyof typeof Ionicons.glyphMap; title: string; copy: string }) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}><Ionicons name={icon} size={20} color={colors.navy} /></View>
      <View style={styles.settingCopy}><Text style={styles.settingTitle}>{title}</Text><Text style={styles.infoCopy}>{copy}</Text></View>
    </View>
  );
}

function LinkRow({ icon, title, subtitle, onPress }: { icon: keyof typeof Ionicons.glyphMap; title: string; subtitle: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.infoRow, pressed && styles.pressed]}>
      <View style={[styles.infoIcon, { backgroundColor: colors.goldSoft }]}><Ionicons name={icon} size={20} color="#A26D22" /></View>
      <View style={styles.settingCopy}><Text style={styles.settingTitle}>{title}</Text><Text style={styles.infoCopy}>{subtitle}</Text></View>
      <Ionicons name="open-outline" size={17} color={colors.inkFaint} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.xl },
  sectionCard: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, padding: spacing.lg, marginBottom: spacing.lg },
  cardEyebrow: { ...type.eyebrow, color: colors.inkFaint, fontSize: 10, marginBottom: 5 },
  cardTitle: { color: colors.ink, fontSize: 18, lineHeight: 24, fontWeight: '800' },
  cardCopy: { color: colors.inkMuted, fontSize: 13, lineHeight: 19, fontWeight: '600', marginTop: 6 },
  settingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.lg, padding: spacing.md, borderRadius: radii.md, backgroundColor: colors.canvas },
  settingIcon: { width: 43, height: 43, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  settingCopy: { flex: 1 },
  settingTitle: { color: colors.ink, fontSize: 14, lineHeight: 19, fontWeight: '800' },
  settingSub: { color: colors.inkMuted, fontSize: 11, lineHeight: 16, fontWeight: '600', marginTop: 2 },
  lockTrust: { flexDirection: 'row', gap: 7, alignItems: 'flex-start', marginTop: spacing.md, paddingHorizontal: 4 },
  lockTrustText: { flex: 1, color: colors.inkMuted, fontSize: 11, lineHeight: 16, fontWeight: '600' },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, paddingVertical: spacing.sm },
  infoIcon: { width: 40, height: 40, borderRadius: 14, backgroundColor: colors.tealSoft, alignItems: 'center', justifyContent: 'center' },
  infoCopy: { color: colors.inkMuted, fontSize: 12, lineHeight: 17, fontWeight: '600', marginTop: 3 },
  appFooter: { alignItems: 'center', paddingVertical: spacing.lg },
  version: { color: colors.inkFaint, fontSize: 11, fontWeight: '700', marginTop: spacing.md },
  disclaimer: { color: colors.inkFaint, fontSize: 10, lineHeight: 15, fontWeight: '600', textAlign: 'center', marginTop: spacing.md, maxWidth: 310 },
  pressed: { opacity: 0.7 },
});
