import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radii, shadows, spacing, type } from '../theme';
import type { IconName } from '../data/types';

export function AppBackground({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.background, style]}>
      <View pointerEvents="none" style={styles.backgroundGlowTop} />
      <View pointerEvents="none" style={styles.backgroundGlowBottom} />
      {children}
    </View>
  );
}

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <View style={[styles.brandMark, compact && styles.brandMarkCompact]}>
      <View style={styles.brandMoon}>
        <View style={styles.brandMoonCutout} />
        <View style={styles.brandStar} />
      </View>
      {!compact && (
        <View>
          <Text style={styles.brandName}>Santa Call</Text>
          <Text style={styles.brandTagline}>a little magic, offline</Text>
        </View>
      )}
    </View>
  );
}

export function ScreenHeader({
  eyebrow,
  title,
  subtitle,
  right,
  light = false,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  light?: boolean;
}) {
  return (
    <View style={styles.screenHeader}>
      <View style={styles.screenHeaderCopy}>
        {eyebrow ? <Text style={[styles.eyebrow, light && styles.eyebrowLight]}>{eyebrow}</Text> : null}
        <Text style={[styles.screenTitle, light && styles.lightText]}>{title}</Text>
        {subtitle ? <Text style={[styles.screenSubtitle, light && styles.lightMutedText]}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function IconButton({
  icon,
  onPress,
  label,
  variant = 'light',
  size = 44,
  disabled = false,
}: {
  icon: IconName;
  onPress?: () => void;
  label?: string;
  variant?: 'light' | 'dark' | 'ghost';
  size?: number;
  disabled?: boolean;
}) {
  const button = (
    <View
      style={[
        styles.iconButton,
        { width: size, height: size, borderRadius: size / 2 },
        variant === 'dark' && styles.iconButtonDark,
        variant === 'ghost' && styles.iconButtonGhost,
        disabled && styles.disabled,
      ]}
    >
      <Ionicons
        name={icon}
        size={size * 0.47}
        color={variant === 'dark' ? colors.white : variant === 'ghost' ? colors.inkMuted : colors.ink}
      />
    </View>
  );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [pressed && styles.pressed, { borderRadius: size / 2 }]}
    >
      {button}
    </Pressable>
  );
}

export function PrimaryButton({
  title,
  onPress,
  icon,
  variant = 'red',
  loading = false,
  disabled = false,
  style,
  subtitle,
}: {
  title: string;
  onPress?: () => void;
  icon?: IconName;
  variant?: 'red' | 'navy' | 'cream' | 'outline' | 'green';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  subtitle?: string;
}) {
  const foreground = variant === 'cream' ? colors.navy : variant === 'outline' ? colors.navy : colors.white;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading }}
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.primaryButton,
        variant === 'navy' && styles.primaryNavy,
        variant === 'cream' && styles.primaryCream,
        variant === 'outline' && styles.primaryOutline,
        variant === 'green' && styles.primaryGreen,
        (disabled || loading) && styles.primaryDisabled,
        pressed && styles.buttonPressed,
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={foreground} size="small" /> : null}
      {!loading && icon ? <Ionicons name={icon} size={20} color={foreground} /> : null}
      <View style={styles.primaryTextWrap}>
        <Text style={[styles.primaryText, { color: foreground }]}>{title}</Text>
        {subtitle ? <Text style={[styles.primarySubtitle, { color: foreground }]}>{subtitle}</Text> : null}
      </View>
    </Pressable>
  );
}

export function SecondaryButton({
  title,
  onPress,
  icon,
  style,
}: {
  title: string;
  onPress?: () => void;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.secondaryButton, pressed && styles.buttonPressed, style]}>
      {icon ? <Ionicons name={icon} size={18} color={colors.inkMuted} /> : null}
      <Text style={styles.secondaryText}>{title}</Text>
    </Pressable>
  );
}

export function SectionHeading({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={styles.sectionAction}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function FieldLabel({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <View style={styles.fieldLabelRow}>
      <Text style={styles.fieldLabel}>{children}</Text>
      {hint ? <Text style={styles.fieldHint}>{hint}</Text> : null}
    </View>
  );
}

export function TextField({ style, ...props }: TextInputProps & { style?: StyleProp<ViewStyle> }) {
  return (
    <TextInput
      placeholderTextColor={colors.inkFaint}
      selectionColor={colors.red}
      style={[styles.textField, style]}
      {...props}
    />
  );
}

export function Tag({ label, icon, color = colors.navy, background = colors.paper }: { label: string; icon?: IconName; color?: string; background?: string }) {
  return (
    <View style={[styles.tag, { backgroundColor: background }]}>
      {icon ? <Ionicons name={icon} size={13} color={color} /> : null}
      <Text style={[styles.tagText, { color }]}>{label}</Text>
    </View>
  );
}

export function Divider() {
  return <View style={styles.divider} />;
}

export function TabBar({
  activeTab,
  onTabChange,
  wishesCount,
}: {
  activeTab: 'home' | 'wishes' | 'settings';
  onTabChange: (tab: 'home' | 'wishes' | 'settings') => void;
  wishesCount: number;
}) {
  const insets = useSafeAreaInsets();
  const tabs: { key: 'home' | 'wishes' | 'settings'; label: string; icon: IconName }[] = [
    { key: 'home', label: 'Call', icon: 'call-outline' },
    { key: 'wishes', label: 'Wish list', icon: 'gift-outline' },
    { key: 'settings', label: 'Settings', icon: 'settings-outline' },
  ];
  return (
    <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {tabs.map((tab) => {
        const selected = activeTab === tab.key;
        return (
          <Pressable
            key={tab.key}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={tab.label}
            onPress={() => onTabChange(tab.key)}
            style={({ pressed }) => [styles.tab, pressed && styles.pressed]}
          >
            <View style={styles.tabIconWrap}>
              {selected ? <View style={styles.tabSelectedPill} /> : null}
              <Ionicons name={tab.icon} size={22} color={selected ? colors.red : colors.inkFaint} />
              {tab.key === 'wishes' && wishesCount > 0 ? (
                <View style={styles.countBadge}>
                  <Text style={styles.countBadgeText}>{wishesCount > 9 ? '9+' : wishesCount}</Text>
                </View>
              ) : null}
            </View>
            <Text style={[styles.tabLabel, selected && styles.tabLabelSelected]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function LoadingScreen() {
  return (
    <AppBackground style={styles.loadingScreen}>
      <BrandMark />
      <ActivityIndicator color={colors.red} style={styles.loadingIndicator} />
      <Text style={styles.loadingText}>Opening your little North Pole notebook…</Text>
    </AppBackground>
  );
}

export function ToastBanner({ icon = 'checkmark-circle', message, tone = 'green' }: { icon?: IconName; message: string; tone?: 'green' | 'navy' }) {
  const background = tone === 'green' ? colors.greenSoft : '#E8EEF4';
  const foreground = tone === 'green' ? colors.green : colors.navy;
  return (
    <View style={[styles.toast, { backgroundColor: background }]}>
      <Ionicons name={icon} size={19} color={foreground} />
      <Text style={[styles.toastText, { color: foreground }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, backgroundColor: colors.canvas, overflow: 'hidden' },
  backgroundGlowTop: {
    position: 'absolute', width: 260, height: 260, borderRadius: 130, top: -150, right: -70,
    backgroundColor: 'rgba(246, 201, 108, 0.18)',
  },
  backgroundGlowBottom: {
    position: 'absolute', width: 220, height: 220, borderRadius: 110, bottom: 80, left: -145,
    backgroundColor: 'rgba(61, 120, 144, 0.08)',
  },
  brandMark: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandMarkCompact: { gap: 0 },
  brandMoon: { width: 35, height: 35, borderRadius: 18, backgroundColor: colors.navy, overflow: 'hidden', position: 'relative' },
  brandMoonCutout: { position: 'absolute', width: 29, height: 29, borderRadius: 15, backgroundColor: colors.canvas, top: -6, right: -5 },
  brandStar: { position: 'absolute', width: 6, height: 6, borderRadius: 3, backgroundColor: colors.gold, left: 8, bottom: 8 },
  brandName: { color: colors.navy, fontSize: 17, lineHeight: 20, fontWeight: '800', letterSpacing: -0.2 },
  brandTagline: { color: colors.inkMuted, fontSize: 10, lineHeight: 13, fontWeight: '600', letterSpacing: 0.2 },
  screenHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.md, marginBottom: spacing.xl },
  screenHeaderCopy: { flex: 1 },
  eyebrow: { ...type.eyebrow, color: colors.red, marginBottom: 7 },
  eyebrowLight: { color: colors.gold },
  screenTitle: { ...type.title, color: colors.ink },
  screenSubtitle: { ...type.body, color: colors.inkMuted, marginTop: 6 },
  lightText: { color: colors.white },
  lightMutedText: { color: 'rgba(255,255,255,0.72)' },
  iconButton: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.border },
  iconButtonDark: { backgroundColor: colors.navy, borderColor: 'rgba(255,255,255,0.16)' },
  iconButtonGhost: { backgroundColor: 'transparent', borderColor: 'transparent' },
  pressed: { opacity: 0.72 },
  disabled: { opacity: 0.45 },
  primaryButton: { minHeight: 56, borderRadius: radii.md, paddingHorizontal: spacing.xl, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, backgroundColor: colors.red, ...shadows.raised },
  primaryNavy: { backgroundColor: colors.navy },
  primaryCream: { backgroundColor: colors.paper, shadowOpacity: 0.05 },
  primaryOutline: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.borderStrong, shadowOpacity: 0 },
  primaryGreen: { backgroundColor: colors.green },
  primaryDisabled: { opacity: 0.5 },
  buttonPressed: { transform: [{ scale: 0.985 }] },
  primaryTextWrap: { alignItems: 'center' },
  primaryText: { fontSize: 16, lineHeight: 21, fontWeight: '800', letterSpacing: 0.1 },
  primarySubtitle: { fontSize: 11, lineHeight: 14, marginTop: 1, opacity: 0.75, fontWeight: '600' },
  secondaryButton: { minHeight: 44, paddingHorizontal: spacing.lg, borderRadius: radii.sm, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, backgroundColor: 'rgba(255,255,255,0.52)' },
  secondaryText: { color: colors.inkMuted, fontSize: 14, lineHeight: 19, fontWeight: '700' },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.md },
  sectionTitle: { ...type.heading, color: colors.ink },
  sectionAction: { color: colors.red, fontSize: 13, fontWeight: '800' },
  fieldLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  fieldLabel: { color: colors.ink, fontSize: 13, lineHeight: 18, fontWeight: '800' },
  fieldHint: { color: colors.inkFaint, fontSize: 12, fontWeight: '600' },
  textField: { minHeight: 52, borderRadius: radii.sm, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.paper, paddingHorizontal: spacing.lg, color: colors.ink, fontSize: 16, fontWeight: '600' },
  tag: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', borderRadius: radii.pill, paddingHorizontal: 11, paddingVertical: 7, gap: 5 },
  tagText: { fontSize: 11, lineHeight: 14, fontWeight: '800', letterSpacing: 0.2 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.lg },
  tabBar: { flexDirection: 'row', backgroundColor: 'rgba(255,253,248,0.96)', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 9 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 58, gap: 3 },
  tabIconWrap: { width: 38, height: 27, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  tabSelectedPill: { position: 'absolute', width: 38, height: 27, borderRadius: 14, backgroundColor: colors.redSoft },
  countBadge: { position: 'absolute', top: -4, right: 0, minWidth: 16, height: 16, paddingHorizontal: 3, borderRadius: 8, backgroundColor: colors.red, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.paper },
  countBadgeText: { color: colors.white, fontSize: 8, lineHeight: 10, fontWeight: '900' },
  tabLabel: { color: colors.inkFaint, fontSize: 11, lineHeight: 15, fontWeight: '700' },
  tabLabelSelected: { color: colors.red, fontWeight: '800' },
  loadingScreen: { alignItems: 'center', justifyContent: 'center', padding: spacing.xxxl },
  loadingIndicator: { marginTop: spacing.xxxl },
  loadingText: { marginTop: spacing.lg, color: colors.inkMuted, fontSize: 13, fontWeight: '600', textAlign: 'center' },
  toast: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderRadius: radii.sm, paddingHorizontal: spacing.md, paddingVertical: 11, marginBottom: spacing.lg },
  toastText: { flex: 1, fontSize: 13, lineHeight: 18, fontWeight: '700' },
});
