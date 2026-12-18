import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { CallSession } from '../data/types';

let handlerConfigured = false;

export function configureNotificationHandler(): void {
  if (handlerConfigured) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
  handlerConfigured = true;
}

export async function requestNotificationPermission(): Promise<boolean> {
  configureNotificationHandler();
  const current = await Notifications.getPermissionsAsync();
  if (current.granted || current.status === 'granted') return true;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('santa-calls', {
      name: 'Santa calls',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 180, 250],
      sound: 'ringtone.wav',
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    });
  }
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted || requested.status === 'granted';
}

export async function scheduleCallNotification(session: CallSession): Promise<string> {
  configureNotificationHandler();
  const seconds = Math.max(1, session.delaySeconds);
  const trigger: Notifications.TimeIntervalTriggerInput = {
    type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
    seconds,
    repeats: false,
  };
  return Notifications.scheduleNotificationAsync({
    content: {
      title: 'Santa is ready for a pretend call 🎅',
      body: session.kidName ? `A little North Pole hello for ${session.kidName}.` : 'A little North Pole hello is waiting.',
      sound: 'ringtone.wav',
      data: { route: 'ringing', sessionId: session.id },
      ...(Platform.OS === 'android' ? { channelId: 'santa-calls' } : {}),
    },
    trigger,
  });
}

export async function cancelCallNotification(notificationId: string | null): Promise<void> {
  if (!notificationId) return;
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}

export function addNotificationResponseListener(listener: (data: Record<string, unknown>) => void) {
  configureNotificationHandler();
  return Notifications.addNotificationResponseReceivedListener((response) => {
    const data = response.notification.request.content.data;
    listener((data ?? {}) as Record<string, unknown>);
  });
}

export async function getInitialNotificationData(): Promise<Record<string, unknown> | null> {
  configureNotificationHandler();
  const response = await Notifications.getLastNotificationResponseAsync();
  if (!response) return null;
  const data = response.notification.request.content.data;
  return (data ?? {}) as Record<string, unknown>;
}
