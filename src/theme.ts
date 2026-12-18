import { Platform, StyleSheet } from 'react-native';

export const colors = {
  canvas: '#F8F1E7',
  paper: '#FFFDF8',
  ink: '#14243B',
  inkMuted: '#6A7885',
  inkFaint: '#9BA5AB',
  navy: '#143052',
  navySoft: '#1D4161',
  red: '#D94F50',
  redDark: '#B83D44',
  redSoft: '#FBE1D8',
  gold: '#F6C96C',
  goldSoft: '#FFF0CA',
  teal: '#3D7890',
  tealSoft: '#DCEFF2',
  green: '#438B6E',
  greenSoft: '#E0F1E9',
  border: '#E8DDD0',
  borderStrong: '#D8C9B9',
  white: '#FFFFFF',
  black: '#000000',
  overlay: 'rgba(20, 36, 59, 0.68)',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const radii = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 30,
  pill: 999,
};

export const shadows = StyleSheet.create({
  card: {
    ...Platform.select({
      ios: {
        shadowColor: '#2A3140',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.08,
        shadowRadius: 18,
      },
      android: { elevation: 3 },
      default: {},
    }),
  },
  raised: {
    ...Platform.select({
      ios: {
        shadowColor: '#14243B',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.14,
        shadowRadius: 18,
      },
      android: { elevation: 6 },
      default: {},
    }),
  },
});

export const type = {
  display: { fontSize: 31, lineHeight: 36, fontWeight: '800' as const, letterSpacing: -0.7 },
  title: { fontSize: 23, lineHeight: 29, fontWeight: '800' as const, letterSpacing: -0.3 },
  heading: { fontSize: 18, lineHeight: 24, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '500' as const },
  small: { fontSize: 13, lineHeight: 18, fontWeight: '600' as const },
  eyebrow: { fontSize: 11, lineHeight: 15, fontWeight: '800' as const, letterSpacing: 1.15 },
};

export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, '0');
  const remainder = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${minutes}:${remainder}`;
}

export function formatWishDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Just now';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function formatCallDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Just now';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
