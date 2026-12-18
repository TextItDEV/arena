import * as Notifications from 'expo-notifications';

import { addNotificationResponseListener, getInitialNotificationData, requestNotificationPermission, scheduleCallNotification } from '../src/services/notifications';
import type { CallSession } from '../src/data/types';

const mock = Notifications as unknown as Record<string, jest.Mock>;

const session: CallSession = {
  id: 'call_test',
  scenarioId: 'classic',
  scenarioTitle: 'Santa says hello',
  kidName: 'Milo',
  delaySeconds: 30,
  status: 'scheduled',
  createdAt: '2026-12-18T00:00:00.000Z',
  startedAt: null,
  endedAt: null,
  durationSeconds: 0,
  notificationId: null,
};

describe('local notification service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mock.getPermissionsAsync.mockResolvedValue({ granted: true, status: 'granted' });
    mock.scheduleNotificationAsync.mockResolvedValue('notification_123');
    mock.getLastNotificationResponseAsync.mockResolvedValue(null);
  });

  it('does not prompt again when permission is already granted', async () => {
    await expect(requestNotificationPermission()).resolves.toBe(true);
    expect(mock.requestPermissionsAsync).not.toHaveBeenCalled();
  });

  it('schedules an offline notification with a direct ringing route', async () => {
    await expect(scheduleCallNotification(session)).resolves.toBe('notification_123');
    expect(mock.scheduleNotificationAsync).toHaveBeenCalledWith(expect.objectContaining({
      content: expect.objectContaining({
        title: expect.stringContaining('Santa'),
        body: expect.stringContaining('Milo'),
        data: { route: 'ringing', sessionId: 'call_test' },
      }),
      trigger: expect.objectContaining({ seconds: 30, repeats: false }),
    }));
  });

  it('maps notification response data for a warm app', () => {
    let listener: ((response: any) => void) | undefined;
    mock.addNotificationResponseReceivedListener.mockImplementation((callback) => {
      listener = callback;
      return { remove: jest.fn() };
    });
    const handler = jest.fn();
    addNotificationResponseListener(handler);
    listener?.({ notification: { request: { content: { data: { route: 'ringing', sessionId: 'call_test' } } } } });
    expect(handler).toHaveBeenCalledWith({ route: 'ringing', sessionId: 'call_test' });
  });

  it('returns null when there is no cold-start response', async () => {
    await expect(getInitialNotificationData()).resolves.toBeNull();
  });
});
