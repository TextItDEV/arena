import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export type ScenarioId = 'classic' | 'good-list' | 'north-pole';

export type DelaySeconds = 0 | 10 | 30 | 60;

export type SessionStatus = 'scheduled' | 'ringing' | 'active' | 'completed' | 'declined';

export type LockMode = 'off' | 'pin' | 'biometric';

export interface AudioClip {
  id: string;
  title: string;
  subtitle: string;
  asset: number;
  durationLabel: string;
  icon: IconName;
}

export interface Scenario {
  id: ScenarioId;
  eyebrow: string;
  title: string;
  description: string;
  icon: IconName;
  accent: string;
  softAccent: string;
  clips: AudioClip[];
}

export interface CallSession {
  id: string;
  scenarioId: ScenarioId;
  scenarioTitle: string;
  kidName: string;
  delaySeconds: DelaySeconds;
  status: SessionStatus;
  createdAt: string;
  startedAt: string | null;
  endedAt: string | null;
  durationSeconds: number;
  notificationId: string | null;
}

export type WishCategory = 'Toys' | 'Books' | 'Games' | 'Experiences' | 'Cozy' | 'Other';

export interface Wish {
  id: string;
  itemName: string;
  notes: string;
  category: WishCategory;
  fulfilled: boolean;
  createdAt: string;
  updatedAt: string;
  callSessionId: string | null;
}

export interface AppSettings {
  lockMode: LockMode;
  preferredKidName: string;
  notificationsExplained: boolean;
}

export interface NewWishInput {
  itemName: string;
  notes: string;
  category: WishCategory;
  callSessionId?: string | null;
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'classic',
    eyebrow: 'A warm hello',
    title: 'Santa says hello',
    description: 'A friendly check-in from the North Pole, perfect for first calls.',
    icon: 'chatbubble-ellipses-outline',
    accent: '#D94F50',
    softAccent: '#FBE1D8',
    clips: [
      {
        id: 'hello',
        title: 'A hello from Santa',
        subtitle: 'A cheerful North Pole chime',
        asset: require('../../assets/audio/santa-hello.wav'),
        durationLabel: '0:03',
        icon: 'sparkles-outline',
      },
      {
        id: 'wish',
        title: 'Tell me your wish',
        subtitle: 'A little listening moment',
        asset: require('../../assets/audio/santa-wish.wav'),
        durationLabel: '0:03',
        icon: 'gift-outline',
      },
      {
        id: 'goodbye',
        title: 'Until next time',
        subtitle: 'A cozy goodbye',
        asset: require('../../assets/audio/santa-goodbye.wav'),
        durationLabel: '0:03',
        icon: 'moon-outline',
      },
    ],
  },
  {
    id: 'good-list',
    eyebrow: 'A gentle nudge',
    title: 'Nice-list check-in',
    description: 'A playful reminder that kindness and helping at home matter most.',
    icon: 'star-outline',
    accent: '#C48535',
    softAccent: '#FFF0CA',
    clips: [
      {
        id: 'hello',
        title: 'The nice-list chime',
        subtitle: 'A bright little welcome',
        asset: require('../../assets/audio/santa-hello.wav'),
        durationLabel: '0:03',
        icon: 'star-outline',
      },
      {
        id: 'wish',
        title: 'One kind wish',
        subtitle: 'A thoughtful pause',
        asset: require('../../assets/audio/santa-wish.wav'),
        durationLabel: '0:03',
        icon: 'heart-outline',
      },
      {
        id: 'goodbye',
        title: 'Keep the sparkle',
        subtitle: 'A warm sign-off',
        asset: require('../../assets/audio/santa-goodbye.wav'),
        durationLabel: '0:03',
        icon: 'sparkles-outline',
      },
    ],
  },
  {
    id: 'north-pole',
    eyebrow: 'Straight from the workshop',
    title: 'North Pole update',
    description: 'A magical workshop moment with room to share a special request.',
    icon: 'snow-outline',
    accent: '#3D7890',
    softAccent: '#DCEFF2',
    clips: [
      {
        id: 'hello',
        title: 'Workshop welcome',
        subtitle: 'A twinkling arrival',
        asset: require('../../assets/audio/santa-hello.wav'),
        durationLabel: '0:03',
        icon: 'snow-outline',
      },
      {
        id: 'wish',
        title: 'The wish window',
        subtitle: 'A magical listening moment',
        asset: require('../../assets/audio/santa-wish.wav'),
        durationLabel: '0:03',
        icon: 'paper-plane-outline',
      },
      {
        id: 'goodbye',
        title: 'Back to the workshop',
        subtitle: 'A soft winter goodbye',
        asset: require('../../assets/audio/santa-goodbye.wav'),
        durationLabel: '0:03',
        icon: 'moon-outline',
      },
    ],
  },
];

export const DELAY_OPTIONS: { label: string; seconds: DelaySeconds }[] = [
  { label: 'Now', seconds: 0 },
  { label: '10 sec', seconds: 10 },
  { label: '30 sec', seconds: 30 },
  { label: '1 min', seconds: 60 },
];

export const WISH_CATEGORIES: WishCategory[] = ['Toys', 'Books', 'Games', 'Experiences', 'Cozy', 'Other'];

export function getScenario(id: ScenarioId): Scenario {
  return SCENARIOS.find((scenario) => scenario.id === id) ?? SCENARIOS[0];
}
