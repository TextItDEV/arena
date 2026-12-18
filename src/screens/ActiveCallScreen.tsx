import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AudioModule } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SantaClipPlayer } from '../components/AudioControllers';
import { IconButton, PrimaryButton, Tag } from '../components/UI';
import type { AudioClip, CallSession, Scenario } from '../data/types';
import { colors, formatDuration, radii, shadows, spacing, type } from '../theme';

export function ActiveCallScreen({ session, scenario, onEnd, onAddWish }: { session: CallSession; scenario: Scenario; onEnd: (durationSeconds: number) => Promise<void>; onAddWish: () => void }) {
  const insets = useSafeAreaInsets();
  const [elapsed, setElapsed] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(true);
  const [selectedClipId, setSelectedClipId] = useState(scenario.clips[0].id);
  const [clipPlaying, setClipPlaying] = useState(true);
  const [ending, setEnding] = useState(false);

  useEffect(() => {
    const start = session.startedAt ? new Date(session.startedAt).getTime() : Date.now();
    const update = () => setElapsed(Math.max(0, Math.floor((Date.now() - start) / 1000)));
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [session.startedAt]);

  useEffect(() => {
    void AudioModule.setAudioModeAsync({ playsInSilentMode: true }).catch(() => undefined);
  }, []);

  const selectedClip = useMemo(() => scenario.clips.find((clip) => clip.id === selectedClipId) ?? scenario.clips[0], [scenario.clips, selectedClipId]);

  const end = async () => {
    setEnding(true);
    try {
      await onEnd(elapsed);
    } finally {
      setEnding(false);
    }
  };

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
        <IconButton icon="gift-outline" label="Add a wish" variant="dark" onPress={onAddWish} />
        <View style={styles.headerCenter}><View style={styles.liveDot} /><Text style={styles.headerLabel}>PRETEND CALL</Text></View>
        <Text style={styles.timer}>{formatDuration(elapsed)}</Text>
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxl }]} showsVerticalScrollIndicator={false}>
        <View style={styles.callerBlock}>
          <View style={styles.avatar}><View style={styles.hatTop} /><View style={styles.hatBand} /><View style={styles.face}><View style={styles.eyeRow}><View style={styles.eye} /><View style={styles.eye} /></View><View style={styles.beard} /></View><Ionicons name="sparkles" size={16} color={colors.gold} style={styles.avatarSparkle} /></View>
          <Text style={styles.callerName}>Santa Claus</Text>
          <Text style={styles.callerSub}>{session.kidName ? `A private hello for ${session.kidName}` : 'Live from the North Pole'}</Text>
          <Tag label="NOVELTY EXPERIENCE" icon="sparkles-outline" color={colors.gold} background="rgba(246,201,108,0.14)" />
        </View>

        <View style={styles.callCard}>
          <View style={styles.audioController}><SantaClipPlayer clip={selectedClip} autoPlay={clipPlaying} muted={muted || !speaker} /></View>
          <View style={styles.callCardTop}><View><Text style={styles.cardEyebrow}>SANTA'S NOTES</Text><Text style={styles.cardTitle}>{scenario.title}</Text></View><View style={[styles.cardIcon, { backgroundColor: scenario.softAccent }]}><Ionicons name={scenario.icon} size={20} color={scenario.accent} /></View></View>
          <Text style={styles.cardCopy}>Choose a moment to play. These gentle audio clips are bundled with the app and work without Wi-Fi.</Text>
          <View style={styles.clipList}>
            {scenario.clips.map((clip) => <ClipRow key={clip.id} clip={clip} active={selectedClipId === clip.id && clipPlaying} muted={muted || !speaker} onPress={() => { if (selectedClipId === clip.id) setClipPlaying((value) => !value); else { setSelectedClipId(clip.id); setClipPlaying(true); } void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined); }} />)}
          </View>
        </View>

        <View style={styles.controlsCard}>
          <ControlButton icon={muted ? 'mic-off-outline' : 'mic-outline'} label={muted ? 'Muted' : 'Mute'} active={muted} onPress={() => setMuted((value) => !value)} />
          <ControlButton icon={speaker ? 'volume-high-outline' : 'volume-mute-outline'} label={speaker ? 'Speaker' : 'Quiet'} active={speaker} onPress={() => setSpeaker((value) => !value)} />
          <ControlButton icon="gift-outline" label="Add wish" onPress={onAddWish} />
        </View>

        <View style={styles.callNote}><Ionicons name="lock-closed-outline" size={14} color={colors.inkFaint} /><Text style={styles.callNoteText}>No microphone is used or recorded. Mute is a playful control for this pretend call.</Text></View>
        <PrimaryButton title="End pretend call" icon="call" variant="outline" onPress={end} loading={ending} style={styles.endButton} />
      </ScrollView>
    </View>
  );
}

function ClipRow({ clip, active, muted, onPress }: { clip: AudioClip; active: boolean; muted: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.clipRow, active && styles.clipRowActive, pressed && styles.pressed]}>
      <View style={[styles.clipPlay, active && styles.clipPlayActive]}><Ionicons name={active ? 'pause' : 'play'} size={16} color={active ? colors.white : colors.red} /></View>
      <View style={styles.clipCopy}><Text style={[styles.clipTitle, active && styles.clipTitleActive]}>{clip.title}</Text><Text style={[styles.clipSub, active && styles.clipSubActive]}>{muted && active ? 'Muted for now' : clip.subtitle}</Text></View>
      <Text style={[styles.clipDuration, active && styles.clipSubActive]}>{clip.durationLabel}</Text>
    </Pressable>
  );
}

function ControlButton({ icon, label, active = false, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; active?: boolean; onPress: () => void }) {
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.control, active && styles.controlActive, pressed && styles.pressed]}><View style={styles.controlIcon}><Ionicons name={icon} size={20} color={active ? colors.navy : colors.inkMuted} /></View><Text style={[styles.controlLabel, active && styles.controlLabelActive]}>{label}</Text></Pressable>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.navy },
  header: { minHeight: 68, paddingHorizontal: spacing.xl, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#7ED5AA' },
  headerLabel: { color: 'rgba(255,255,255,0.62)', fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  timer: { minWidth: 44, color: 'rgba(255,255,255,0.74)', fontSize: 12, fontWeight: '800', textAlign: 'right' },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg },
  callerBlock: { alignItems: 'center', paddingVertical: spacing.lg },
  avatar: { width: 112, height: 112, borderRadius: 56, backgroundColor: '#F3C6A9', alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden', borderWidth: 5, borderColor: 'rgba(255,255,255,0.12)' },
  hatTop: { position: 'absolute', width: 82, height: 60, borderRadius: 50, backgroundColor: colors.red, top: -20, left: 13, transform: [{ rotate: '-9deg' }] },
  hatBand: { position: 'absolute', width: 92, height: 16, borderRadius: 9, backgroundColor: colors.white, top: 25, left: 8, transform: [{ rotate: '-9deg' }] },
  face: { width: 80, height: 60, borderTopLeftRadius: 40, borderTopRightRadius: 40, backgroundColor: '#E9B390', alignItems: 'center', paddingTop: 17 },
  eyeRow: { flexDirection: 'row', gap: 22 },
  eye: { width: 5, height: 7, borderRadius: 4, backgroundColor: colors.ink },
  beard: { width: 63, height: 38, borderTopLeftRadius: 32, borderTopRightRadius: 32, backgroundColor: colors.white, marginTop: 6 },
  avatarSparkle: { position: 'absolute', right: 9, top: 13 },
  callerName: { color: colors.white, fontSize: 24, lineHeight: 30, fontWeight: '900', marginTop: spacing.md },
  callerSub: { color: 'rgba(255,255,255,0.63)', fontSize: 13, lineHeight: 18, fontWeight: '600', marginTop: 3, marginBottom: spacing.md },
  callCard: { backgroundColor: colors.paper, borderRadius: radii.lg, padding: spacing.lg, marginTop: spacing.lg, ...shadows.raised },
  audioController: { position: 'absolute', width: 1, height: 1, opacity: 0 },
  callCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardEyebrow: { ...type.eyebrow, color: colors.inkFaint, fontSize: 10 },
  cardTitle: { color: colors.ink, fontSize: 18, lineHeight: 24, fontWeight: '800', marginTop: 4 },
  cardIcon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  cardCopy: { color: colors.inkMuted, fontSize: 12, lineHeight: 17, fontWeight: '600', marginTop: spacing.md },
  clipList: { gap: 8, marginTop: spacing.lg },
  clipRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 62, padding: spacing.sm, paddingRight: spacing.md, borderRadius: radii.sm, backgroundColor: colors.canvas },
  clipRowActive: { backgroundColor: colors.red },
  clipPlay: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.redSoft, alignItems: 'center', justifyContent: 'center', paddingLeft: 2 },
  clipPlayActive: { backgroundColor: 'rgba(255,255,255,0.2)' },
  clipCopy: { flex: 1 },
  clipTitle: { color: colors.ink, fontSize: 13, lineHeight: 18, fontWeight: '800' },
  clipTitleActive: { color: colors.white },
  clipSub: { color: colors.inkMuted, fontSize: 11, lineHeight: 15, fontWeight: '600', marginTop: 1 },
  clipSubActive: { color: 'rgba(255,255,255,0.68)' },
  clipDuration: { color: colors.inkFaint, fontSize: 10, fontWeight: '800' },
  controlsCard: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: radii.md, marginTop: spacing.lg, paddingVertical: spacing.md },
  control: { minWidth: 78, alignItems: 'center', gap: 5, paddingVertical: spacing.sm, borderRadius: radii.sm },
  controlActive: { backgroundColor: 'rgba(246,201,108,0.15)' },
  controlIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.paper, alignItems: 'center', justifyContent: 'center' },
  controlLabel: { color: 'rgba(255,255,255,0.56)', fontSize: 10, fontWeight: '800' },
  controlLabelActive: { color: colors.gold },
  callNote: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'center', gap: 6, marginTop: spacing.lg, paddingHorizontal: spacing.md },
  callNoteText: { color: 'rgba(255,255,255,0.44)', fontSize: 10, lineHeight: 15, fontWeight: '600', textAlign: 'center', flex: 1 },
  endButton: { marginTop: spacing.xl, backgroundColor: 'transparent', borderColor: 'rgba(255,255,255,0.25)' },
  pressed: { opacity: 0.7 },
});
