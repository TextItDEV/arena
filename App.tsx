import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ParentLockScreen } from './src/components/ParentLock';
import { LoadingScreen, TabBar } from './src/components/UI';
import { WishFormModal } from './src/components/WishFormModal';
import { AppDataProvider, useAppData } from './src/context/AppDataContext';
import { getScenario, type CallSession, type Wish } from './src/data/types';
import { ActiveCallScreen } from './src/screens/ActiveCallScreen';
import { HomeScreen, type StartCallOptions } from './src/screens/HomeScreen';
import { RingingScreen } from './src/screens/RingingScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { WishesScreen } from './src/screens/WishesScreen';
import { addNotificationResponseListener, cancelCallNotification, getInitialNotificationData, requestNotificationPermission, scheduleCallNotification } from './src/services/notifications';
import { colors } from './src/theme';

export type AppTab = 'home' | 'wishes' | 'settings';

type CallFlow = { stage: 'ringing' | 'active'; session: CallSession };

type WishModalState = { visible: boolean; initialWish: Wish | null; linkedCallSessionId: string | null };

export default function App() {
  return (
    <SafeAreaProvider>
      <AppDataProvider>
        <AppShell />
      </AppDataProvider>
    </SafeAreaProvider>
  );
}

function AppShell() {
  const { isReady, settings, sessions, wishes, createSession, patchSession, getSession, addWish, editWish, removeWish } = useAppData();
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [callFlow, setCallFlow] = useState<CallFlow | null>(null);
  const [wishesUnlocked, setWishesUnlocked] = useState(false);
  const [wishModal, setWishModal] = useState<WishModalState>({ visible: false, initialWish: null, linkedCallSessionId: null });

  const scheduledSession = useMemo(() => sessions.find((session) => session.status === 'scheduled') ?? null, [sessions]);

  const openNotification = useCallback(async (data: Record<string, unknown>) => {
    if (data.route !== 'ringing' || typeof data.sessionId !== 'string') return;
    const session = await getSession(data.sessionId);
    if (!session) return;
    const ringingSession = await patchSession(session.id, { status: 'ringing', notificationId: null });
    setCallFlow({ stage: 'ringing', session: ringingSession ?? { ...session, status: 'ringing', notificationId: null } });
    setActiveTab('home');
  }, [getSession, patchSession]);

  useEffect(() => {
    if (!isReady) return;
    const subscription = addNotificationResponseListener((data) => { void openNotification(data); });
    void getInitialNotificationData().then((data) => {
      if (data) void openNotification(data);
    });
    return () => subscription.remove();
  }, [isReady, openNotification]);

  const startCall = useCallback(async ({ scenarioId, kidName, delaySeconds }: StartCallOptions): Promise<{ scheduled: boolean; fallback?: string }> => {
    const scenario = getScenario(scenarioId);
    const session = await createSession({
      scenarioId,
      scenarioTitle: scenario.title,
      kidName,
      delaySeconds,
      status: delaySeconds > 0 ? 'scheduled' : 'ringing',
    });

    if (delaySeconds === 0) {
      setCallFlow({ stage: 'ringing', session });
      return { scheduled: false };
    }

    const permission = await requestNotificationPermission();
    if (!permission) {
      await patchSession(session.id, { status: 'ringing' });
      const fallbackSession = { ...session, status: 'ringing' as const };
      setCallFlow({ stage: 'ringing', session: fallbackSession });
      return { scheduled: false, fallback: 'Notifications are off, so Santa is calling now instead.' };
    }

    try {
      const notificationId = await scheduleCallNotification(session);
      const updated = await patchSession(session.id, { notificationId });
      if (updated) {
        // The context state is now the source of truth for the scheduled card.
      }
      return { scheduled: true };
    } catch {
      await patchSession(session.id, { status: 'ringing' });
      setCallFlow({ stage: 'ringing', session: { ...session, status: 'ringing' } });
      return { scheduled: false, fallback: 'The reminder could not be scheduled, so Santa is calling now instead.' };
    }
  }, [createSession, patchSession]);

  const acceptCall = useCallback(async () => {
    if (!callFlow) return;
    const startedAt = new Date().toISOString();
    const updated = await patchSession(callFlow.session.id, { status: 'active', startedAt, endedAt: null });
    setCallFlow({ stage: 'active', session: updated ?? { ...callFlow.session, status: 'active', startedAt } });
  }, [callFlow, patchSession]);

  const declineCall = useCallback(async () => {
    if (!callFlow) return;
    await patchSession(callFlow.session.id, { status: 'declined', endedAt: new Date().toISOString() });
    setCallFlow(null);
  }, [callFlow, patchSession]);

  const endCall = useCallback(async (durationSeconds: number) => {
    if (!callFlow) return;
    const sessionId = callFlow.session.id;
    await patchSession(sessionId, { status: 'completed', endedAt: new Date().toISOString(), durationSeconds });
    setCallFlow(null);
    setWishModal({ visible: true, initialWish: null, linkedCallSessionId: sessionId });
  }, [callFlow, patchSession]);

  const cancelScheduled = useCallback(async () => {
    if (!scheduledSession) return;
    await cancelCallNotification(scheduledSession.notificationId);
    await patchSession(scheduledSession.id, { status: 'declined', notificationId: null });
  }, [patchSession, scheduledSession]);

  const openNewWish = useCallback((linkedCallSessionId: string | null = null) => {
    setWishModal({ visible: true, initialWish: null, linkedCallSessionId });
  }, []);

  const openEditWish = useCallback((wish: Wish) => {
    setWishModal({ visible: true, initialWish: wish, linkedCallSessionId: wish.callSessionId });
  }, []);

  const saveWish = useCallback(async (input: Parameters<typeof addWish>[0], existingId?: string) => {
    if (existingId) await editWish(existingId, input);
    else await addWish(input);
  }, [addWish, editWish]);

  const selectTab = (tab: AppTab) => {
    if (tab !== 'wishes') setWishesUnlocked(false);
    setActiveTab(tab);
  };

  if (!isReady) return <LoadingFallback />;

  if (callFlow?.stage === 'ringing') {
    return (
      <View style={styles.fullScreen}>
        <StatusBar style="light" />
        <RingingScreen session={callFlow.session} scenario={getScenario(callFlow.session.scenarioId)} onAccept={() => void acceptCall()} onDecline={() => void declineCall()} />
      </View>
    );
  }

  if (callFlow?.stage === 'active') {
    return (
      <View style={styles.fullScreen}>
        <StatusBar style="light" />
        <ActiveCallScreen session={callFlow.session} scenario={getScenario(callFlow.session.scenarioId)} onEnd={endCall} onAddWish={() => openNewWish(callFlow.session.id)} />
        <WishFormModal visible={wishModal.visible} initialWish={wishModal.initialWish} linkedCallSessionId={wishModal.linkedCallSessionId} onClose={() => setWishModal((current) => ({ ...current, visible: false }))} onSave={saveWish} onDelete={removeWish} />
      </View>
    );
  }

  if (activeTab === 'wishes' && settings.lockMode !== 'off' && !wishesUnlocked) {
    return <ParentLockScreen mode={settings.lockMode} onUnlocked={() => setWishesUnlocked(true)} onClose={() => selectTab('home')} />;
  }

  return (
    <View style={styles.appRoot}>
      <StatusBar style="dark" />
      <View style={styles.content}>
        {activeTab === 'home' ? (
          <HomeScreen
            onStartCall={(options) => startCall(options)}
            onOpenWishes={() => selectTab('wishes')}
            onQuickAdd={() => openNewWish(null)}
            scheduledSession={scheduledSession ? { kidName: scheduledSession.kidName, scenarioTitle: scheduledSession.scenarioTitle, delaySeconds: scheduledSession.delaySeconds } : null}
            onCancelScheduled={cancelScheduled}
          />
        ) : null}
        {activeTab === 'wishes' ? <WishesScreen onAddWish={() => openNewWish(null)} onEditWish={openEditWish} /> : null}
        {activeTab === 'settings' ? <SettingsScreen /> : null}
      </View>
      <TabBarFallback activeTab={activeTab} onTabChange={selectTab} wishesCount={wishes.filter((wish) => !wish.fulfilled).length} />
      <WishFormModal visible={wishModal.visible} initialWish={wishModal.initialWish} linkedCallSessionId={wishModal.linkedCallSessionId} onClose={() => setWishModal((current) => ({ ...current, visible: false }))} onSave={saveWish} onDelete={removeWish} />
    </View>
  );
}

function LoadingFallback() {
  return <LoadingScreen />;
}

function TabBarFallback({ activeTab, onTabChange, wishesCount }: { activeTab: AppTab; onTabChange: (tab: AppTab) => void; wishesCount: number }) {
  return <TabBar activeTab={activeTab} onTabChange={onTabChange} wishesCount={wishesCount} />;
}

const styles = StyleSheet.create({
  appRoot: { flex: 1, backgroundColor: colors.canvas },
  content: { flex: 1 },
  fullScreen: { flex: 1, backgroundColor: colors.navy },
});
