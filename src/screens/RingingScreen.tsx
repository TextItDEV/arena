import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RingtoneController } from '../components/AudioControllers';
import { IconButton } from '../components/UI';
import type { CallSession, Scenario } from '../data/types';
import { colors, radii, spacing, type } from '../theme';

export function RingingScreen({ session, scenario, onAccept, onDecline }: { session: CallSession; scenario: Scenario; onAccept: () => void; onDecline: () => void }) {
  const insets = useSafeAreaInsets();
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.16, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
    );
    animation.start();
    const interval = setInterval(() => {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => undefined);
    }, 1650);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => undefined);
    return () => { animation.stop(); clearInterval(interval); };
  }, [pulse]);

  const greeting = session.kidName ? `for ${session.kidName}` : 'for a special friend';

  return (
    <View style={styles.root}>
      <RingtoneController playing />
      <View style={[styles.topBar, { paddingTop: insets.top + spacing.md }]}>
        <IconButton icon="chevron-down" label="Close call" variant="dark" onPress={onDecline} />
        <View style={styles.noveltyPill}><View style={styles.pillDot} /><Text style={styles.noveltyText}>PRETEND CALL</Text></View>
        <View style={{ width: 44 }} />
      </View>
      <View style={styles.content}>
        <Text style={styles.eyebrow}>INCOMING FROM THE NORTH POLE</Text>
        <Text style={styles.title}>Santa is calling</Text>
        <Text style={styles.subtitle}>{greeting}</Text>
        <View style={styles.avatarStage}>
          <Animated.View style={[styles.ringOuter, { transform: [{ scale: pulse }] }]} />
          <Animated.View style={[styles.ringMiddle, { transform: [{ scale: pulse }] }]} />
          <View style={styles.avatar}>
            <Ionicons name="sparkles" size={19} color={colors.gold} style={styles.avatarSparkle} />
            <View style={styles.hatTop} />
            <View style={styles.hatBand} />
            <View style={styles.avatarFace}><View style={styles.eyeRow}><View style={styles.eye} /><View style={styles.eye} /></View><View style={styles.beard} /></View>
          </View>
        </View>
        <Text style={styles.scenario}>{scenario.title}</Text>
        <Text style={styles.tapHint}>Tap accept when you are ready to make some magic.</Text>
      </View>
      <View style={[styles.actionArea, { paddingBottom: Math.max(insets.bottom, spacing.xl) }]}>
        <View style={styles.actionRow}>
          <View style={styles.actionGroup}><Pressable onPress={onDecline} accessibilityRole="button" accessibilityLabel="Decline pretend call" style={({ pressed }) => [styles.declineButton, pressed && styles.pressed]}><Ionicons name="close" size={28} color={colors.white} /></Pressable><Text style={styles.actionLabel}>Decline</Text></View>
          <View style={styles.actionGroup}><Pressable onPress={onAccept} accessibilityRole="button" accessibilityLabel="Accept pretend call" style={({ pressed }) => [styles.acceptButton, pressed && styles.pressed]}><Ionicons name="call" size={28} color={colors.white} /></Pressable><Text style={styles.actionLabel}>Accept</Text></View>
        </View>
        <Text style={styles.safetyText}><Ionicons name="information-circle-outline" size={13} color="rgba(255,255,255,0.45)" /> This is a playful in-app experience, not a real phone call.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.navy },
  topBar: { paddingHorizontal: spacing.xl, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  noveltyPill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 11, paddingVertical: 8, borderRadius: radii.pill, backgroundColor: 'rgba(255,255,255,0.1)' },
  pillDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.gold },
  noveltyText: { color: 'rgba(255,255,255,0.76)', fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  content: { flex: 1, alignItems: 'center', paddingTop: 52, paddingHorizontal: spacing.xl },
  eyebrow: { ...type.eyebrow, color: colors.gold, textAlign: 'center', fontSize: 10 },
  title: { color: colors.white, fontSize: 34, lineHeight: 40, fontWeight: '900', letterSpacing: -0.8, textAlign: 'center', marginTop: spacing.md },
  subtitle: { color: 'rgba(255,255,255,0.66)', fontSize: 15, lineHeight: 21, fontWeight: '600', textAlign: 'center', marginTop: 6 },
  avatarStage: { width: 290, height: 290, alignItems: 'center', justifyContent: 'center', marginTop: 22 },
  ringOuter: { position: 'absolute', width: 266, height: 266, borderRadius: 133, borderWidth: 1, borderColor: 'rgba(246,201,108,0.25)' },
  ringMiddle: { position: 'absolute', width: 212, height: 212, borderRadius: 106, borderWidth: 1, borderColor: 'rgba(246,201,108,0.42)' },
  avatar: { width: 155, height: 155, borderRadius: 78, backgroundColor: '#F3C6A9', alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden', borderWidth: 8, borderColor: 'rgba(255,255,255,0.13)' },
  avatarSparkle: { position: 'absolute', top: 16, right: 16 },
  hatTop: { position: 'absolute', width: 110, height: 82, borderRadius: 59, backgroundColor: colors.red, top: -29, left: 16, transform: [{ rotate: '-9deg' }] },
  hatBand: { position: 'absolute', width: 126, height: 23, borderRadius: 12, backgroundColor: colors.white, top: 35, left: 10, transform: [{ rotate: '-9deg' }] },
  avatarFace: { width: 110, height: 84, borderTopLeftRadius: 54, borderTopRightRadius: 54, backgroundColor: '#E9B390', alignItems: 'center', justifyContent: 'flex-start', paddingTop: 24 },
  eyeRow: { flexDirection: 'row', gap: 30 },
  eye: { width: 7, height: 9, borderRadius: 4, backgroundColor: colors.ink },
  beard: { width: 86, height: 54, borderTopLeftRadius: 42, borderTopRightRadius: 42, backgroundColor: colors.white, marginTop: 9 },
  scenario: { color: colors.white, fontSize: 17, lineHeight: 22, fontWeight: '800', marginTop: 5 },
  tapHint: { color: 'rgba(255,255,255,0.52)', fontSize: 12, lineHeight: 17, fontWeight: '600', textAlign: 'center', marginTop: 6 },
  actionArea: { alignItems: 'center', paddingHorizontal: spacing.xl },
  actionRow: { width: '100%', flexDirection: 'row', justifyContent: 'space-evenly', marginBottom: spacing.xl },
  actionGroup: { alignItems: 'center', gap: 9 },
  declineButton: { width: 66, height: 66, borderRadius: 33, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.red },
  acceptButton: { width: 66, height: 66, borderRadius: 33, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.green },
  actionLabel: { color: 'rgba(255,255,255,0.72)', fontSize: 12, fontWeight: '800' },
  safetyText: { color: 'rgba(255,255,255,0.42)', fontSize: 10, lineHeight: 15, fontWeight: '600', textAlign: 'center', marginBottom: 4 },
  pressed: { opacity: 0.7, transform: [{ scale: 0.96 }] },
});
