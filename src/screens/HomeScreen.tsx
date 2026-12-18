import React, { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppBackground, BrandMark, FieldLabel, IconButton, PrimaryButton, SectionHeading, Tag, TextField, ToastBanner } from '../components/UI';
import { useAppData } from '../context/AppDataContext';
import { DELAY_OPTIONS, getScenario, SCENARIOS, type DelaySeconds, type ScenarioId } from '../data/types';
import { colors, radii, shadows, spacing, type } from '../theme';

export interface StartCallOptions {
  scenarioId: ScenarioId;
  kidName: string;
  delaySeconds: DelaySeconds;
}

export function HomeScreen({
  onStartCall,
  onOpenWishes,
  onQuickAdd,
  scheduledSession,
  onCancelScheduled,
}: {
  onStartCall: (options: StartCallOptions) => Promise<{ scheduled: boolean; fallback?: string }>;
  onOpenWishes: () => void;
  onQuickAdd: () => void;
  scheduledSession: { kidName: string; scenarioTitle: string; delaySeconds: DelaySeconds } | null;
  onCancelScheduled: () => Promise<void>;
}) {
  const insets = useSafeAreaInsets();
  const { settings, wishes, setPreferredKidName } = useAppData();
  const [selectedScenario, setSelectedScenario] = useState<ScenarioId>('classic');
  const [delaySeconds, setDelaySeconds] = useState<DelaySeconds>(0);
  const [kidName, setKidName] = useState('');
  const [isStarting, setIsStarting] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  useEffect(() => {
    if (settings.preferredKidName && !kidName) setKidName(settings.preferredKidName);
  }, [settings.preferredKidName]);

  const selected = useMemo(() => getScenario(selectedScenario), [selectedScenario]);
  const openWishCount = wishes.filter((wish) => !wish.fulfilled).length;

  const start = async () => {
    setIsStarting(true);
    setBanner(null);
    try {
      const result = await onStartCall({ scenarioId: selectedScenario, kidName: kidName.trim(), delaySeconds });
      if (result.fallback) {
        setBanner(result.fallback);
      } else if (result.scheduled) {
        setBanner(`Your pretend call is queued for ${delaySeconds === 60 ? '1 minute' : `${delaySeconds} seconds`}.`);
      }
    } catch (error) {
      setBanner('We could not set that up. Try again in a moment.');
    } finally {
      setIsStarting(false);
    }
  };

  return (
    <AppBackground>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + 100 }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.topRow}>
            <BrandMark />
            <IconButton icon="shield-checkmark-outline" label="Offline and private" variant="ghost" onPress={() => setBanner('Your calls and wish list stay on this device.')} />
          </View>

          <View style={styles.hero}>
            <View style={styles.heroOrbOne} />
            <View style={styles.heroOrbTwo} />
            <View style={styles.heroStarOne}><Ionicons name="sparkles" size={14} color={colors.gold} /></View>
            <View style={styles.heroStarTwo}><Ionicons name="sparkles" size={10} color="#F58A73" /></View>
            <Tag label="MAKE SOME MAGIC" icon="sparkles-outline" color={colors.gold} background="rgba(246,201,108,0.16)" />
            <Text style={styles.heroTitle}>A little North Pole magic, right on cue.</Text>
            <Text style={styles.heroCopy}>Set up a playful pretend call with Santa, then keep their wishes close.</Text>
            <View style={styles.heroFooter}>
              <View style={styles.heroStatus}><View style={styles.liveDot} /><Text style={styles.heroStatusText}>Works offline</Text></View>
              <Text style={styles.heroSmall}>No accounts · No tracking</Text>
            </View>
          </View>

          {banner ? <ToastBanner message={banner} tone="green" /> : null}

          {scheduledSession ? (
            <View style={styles.scheduledCard}>
              <View style={styles.scheduledIcon}><Ionicons name="alarm-outline" size={22} color={colors.navy} /></View>
              <View style={styles.scheduledCopy}>
                <Text style={styles.scheduledEyebrow}>UP NEXT</Text>
                <Text style={styles.scheduledTitle}>Santa is getting ready{scheduledSession.kidName ? ` for ${scheduledSession.kidName}` : ''}</Text>
                <Text style={styles.scheduledSub}>Your device will show a reminder. Tap it to open the pretend call.</Text>
              </View>
              <Pressable onPress={onCancelScheduled} hitSlop={10}><Ionicons name="close-circle-outline" size={23} color={colors.inkFaint} /></Pressable>
            </View>
          ) : null}

          <SectionHeading title="Choose the moment" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scenarioRail}>
            {SCENARIOS.map((scenario) => {
              const active = scenario.id === selectedScenario;
              return (
                <Pressable
                  key={scenario.id}
                  onPress={() => setSelectedScenario(scenario.id)}
                  style={({ pressed }) => [
                    styles.scenarioCard,
                    { backgroundColor: active ? scenario.accent : colors.paper },
                    active && shadows.raised,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={[styles.scenarioIcon, { backgroundColor: active ? 'rgba(255,255,255,0.18)' : scenario.softAccent }]}>
                    <Ionicons name={scenario.icon} size={22} color={active ? colors.white : scenario.accent} />
                  </View>
                  <Text style={[styles.scenarioEyebrow, { color: active ? 'rgba(255,255,255,0.72)' : scenario.accent }]}>{scenario.eyebrow}</Text>
                  <Text style={[styles.scenarioTitle, { color: active ? colors.white : colors.ink }]}>{scenario.title}</Text>
                  <Text numberOfLines={3} style={[styles.scenarioDescription, { color: active ? 'rgba(255,255,255,0.76)' : colors.inkMuted }]}>{scenario.description}</Text>
                  <View style={styles.scenarioCheck}>{active ? <Ionicons name="checkmark" size={14} color={scenario.accent} /> : null}</View>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.setupCard}>
            <View style={styles.setupCardHeader}>
              <View>
                <Text style={styles.setupEyebrow}>CALL DETAILS</Text>
                <Text style={styles.setupTitle}>{selected.title}</Text>
              </View>
              <View style={[styles.setupIcon, { backgroundColor: selected.softAccent }]}><Ionicons name={selected.icon} size={22} color={selected.accent} /></View>
            </View>

            <View style={styles.fieldBlock}>
              <FieldLabel hint="optional">Kid's name</FieldLabel>
              <TextField
                value={kidName}
                onChangeText={setKidName}
                onBlur={() => void setPreferredKidName(kidName.trim())}
                placeholder="What should Santa call them?"
                returnKeyType="done"
                maxLength={32}
                autoCapitalize="words"
              />
              <Text style={styles.fieldHelp}>Saved only on this device for next time.</Text>
            </View>

            <View style={styles.fieldBlock}>
              <FieldLabel>When should Santa call?</FieldLabel>
              <View style={styles.delayRow}>
                {DELAY_OPTIONS.map((option) => {
                  const active = delaySeconds === option.seconds;
                  return (
                    <Pressable key={option.seconds} onPress={() => setDelaySeconds(option.seconds)} style={[styles.delayOption, active && styles.delayOptionActive]}>
                      <Text style={[styles.delayText, active && styles.delayTextActive]}>{option.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
              <Text style={styles.fieldHelp}>{delaySeconds === 0 ? 'The call opens right away.' : 'A local notification will remind you when it is time.'}</Text>
            </View>

            <PrimaryButton title={delaySeconds === 0 ? 'Ring Santa now' : 'Schedule pretend call'} icon={delaySeconds === 0 ? 'call' : 'alarm'} onPress={start} loading={isStarting} subtitle="Novelty call · never a real phone call" />
          </View>

          <View style={styles.wishTeaser}>
            <View style={styles.wishTeaserIcon}><Ionicons name="gift-outline" size={21} color={colors.red} /></View>
            <View style={styles.wishTeaserCopy}>
              <Text style={styles.wishTeaserTitle}>{openWishCount ? `${openWishCount} wish${openWishCount === 1 ? '' : 'es'} to remember` : 'Keep the wish list close'}</Text>
              <Text style={styles.wishTeaserSub}>{openWishCount ? 'Review or mark a wish fulfilled.' : 'Add requests during or after any call.'}</Text>
            </View>
            <Pressable onPress={onOpenWishes} hitSlop={10}><Ionicons name="chevron-forward" size={20} color={colors.inkMuted} /></Pressable>
          </View>

          <Pressable style={styles.quickAdd} onPress={onQuickAdd}>
            <Ionicons name="add-circle-outline" size={18} color={colors.red} />
            <Text style={styles.quickAddText}>Quick-add a wish</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </AppBackground>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: spacing.xl },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.xxl },
  hero: { minHeight: 224, borderRadius: radii.xl, backgroundColor: colors.navy, padding: spacing.xxl, marginBottom: spacing.xxl, overflow: 'hidden', ...shadows.raised },
  heroOrbOne: { position: 'absolute', width: 235, height: 235, borderRadius: 118, backgroundColor: 'rgba(61,120,144,0.42)', top: -122, right: -72 },
  heroOrbTwo: { position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(217,79,80,0.23)', bottom: -118, left: -58 },
  heroStarOne: { position: 'absolute', top: 26, right: 32 },
  heroStarTwo: { position: 'absolute', top: 60, right: 63 },
  heroTitle: { ...type.display, color: colors.white, maxWidth: 300, marginTop: spacing.lg },
  heroCopy: { ...type.body, color: 'rgba(255,255,255,0.74)', maxWidth: 305, marginTop: spacing.md },
  heroFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.xl },
  heroStatus: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#7ED5AA' },
  heroStatusText: { color: '#B8EBCB', fontSize: 12, fontWeight: '800' },
  heroSmall: { color: 'rgba(255,255,255,0.48)', fontSize: 10, fontWeight: '700' },
  scheduledCard: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, backgroundColor: colors.goldSoft, borderRadius: radii.md, padding: spacing.lg, marginBottom: spacing.xxl, borderWidth: 1, borderColor: '#F2DFAE' },
  scheduledIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#F9D986', alignItems: 'center', justifyContent: 'center' },
  scheduledCopy: { flex: 1 },
  scheduledEyebrow: { ...type.eyebrow, color: '#A26D22', fontSize: 10, marginBottom: 3 },
  scheduledTitle: { color: colors.ink, fontSize: 14, lineHeight: 19, fontWeight: '800' },
  scheduledSub: { color: '#8B7653', fontSize: 12, lineHeight: 16, fontWeight: '600', marginTop: 4 },
  scenarioRail: { gap: spacing.md, paddingBottom: spacing.xl },
  scenarioCard: { width: 218, minHeight: 210, borderRadius: radii.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, position: 'relative' },
  scenarioIcon: { width: 44, height: 44, borderRadius: 15, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  scenarioEyebrow: { fontSize: 10, lineHeight: 14, fontWeight: '900', letterSpacing: 0.75, marginBottom: 5 },
  scenarioTitle: { fontSize: 16, lineHeight: 21, fontWeight: '800' },
  scenarioDescription: { fontSize: 12, lineHeight: 17, fontWeight: '600', marginTop: 7 },
  scenarioCheck: { position: 'absolute', top: 16, right: 16, width: 22, height: 22, borderRadius: 11, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  setupCard: { backgroundColor: colors.paper, borderRadius: radii.lg, padding: spacing.xl, borderWidth: 1, borderColor: colors.border, ...shadows.card },
  setupCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.border, marginBottom: spacing.lg },
  setupEyebrow: { ...type.eyebrow, color: colors.inkFaint, fontSize: 10 },
  setupTitle: { color: colors.ink, fontSize: 18, lineHeight: 24, fontWeight: '800', marginTop: 4 },
  setupIcon: { width: 44, height: 44, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  fieldBlock: { marginBottom: spacing.xl },
  fieldHelp: { color: colors.inkFaint, fontSize: 11, lineHeight: 15, fontWeight: '600', marginTop: 7 },
  delayRow: { flexDirection: 'row', gap: 7 },
  delayOption: { flex: 1, minHeight: 43, borderRadius: radii.sm, backgroundColor: colors.canvas, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'transparent' },
  delayOptionActive: { backgroundColor: colors.redSoft, borderColor: colors.red },
  delayText: { color: colors.inkMuted, fontSize: 12, fontWeight: '800' },
  delayTextActive: { color: colors.red },
  wishTeaser: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: 'rgba(255,253,248,0.66)', borderRadius: radii.md, padding: spacing.lg, marginTop: spacing.xl, borderWidth: 1, borderColor: colors.border },
  wishTeaserIcon: { width: 40, height: 40, borderRadius: 14, backgroundColor: colors.redSoft, alignItems: 'center', justifyContent: 'center' },
  wishTeaserCopy: { flex: 1 },
  wishTeaserTitle: { color: colors.ink, fontSize: 14, fontWeight: '800' },
  wishTeaserSub: { color: colors.inkMuted, fontSize: 12, lineHeight: 16, fontWeight: '600', marginTop: 3 },
  quickAdd: { flexDirection: 'row', alignItems: 'center', alignSelf: 'center', gap: 7, paddingVertical: spacing.xl },
  quickAddText: { color: colors.red, fontSize: 13, lineHeight: 18, fontWeight: '800' },
  pressed: { opacity: 0.75 },
});
