import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import {
  getAppSettings,
  getCallSessionById,
  insertCallSession,
  insertWish,
  listCallSessions,
  listWishes,
  setAppSetting,
  updateCallSession,
  updateWish,
  deleteWish as deleteWishFromDb,
} from '../data/db';
import type { AppSettings, CallSession, LockMode, NewWishInput, Wish } from '../data/types';
import { createId } from '../utils/id';

interface AppDataContextValue {
  isReady: boolean;
  wishes: Wish[];
  sessions: CallSession[];
  settings: AppSettings;
  refresh: () => Promise<void>;
  getSession: (id: string) => Promise<CallSession | null>;
  createSession: (input: Pick<CallSession, 'scenarioId' | 'scenarioTitle' | 'kidName' | 'delaySeconds' | 'status'>) => Promise<CallSession>;
  patchSession: (id: string, patch: Partial<Pick<CallSession, 'status' | 'startedAt' | 'endedAt' | 'durationSeconds' | 'notificationId'>>) => Promise<CallSession | null>;
  addWish: (input: NewWishInput) => Promise<Wish>;
  editWish: (id: string, input: Partial<Pick<Wish, 'itemName' | 'notes' | 'category' | 'fulfilled' | 'callSessionId'>>) => Promise<Wish | null>;
  removeWish: (id: string) => Promise<void>;
  setLockMode: (mode: LockMode) => Promise<void>;
  setPreferredKidName: (name: string) => Promise<void>;
  setNotificationsExplained: (value: boolean) => Promise<void>;
}

const defaultSettings: AppSettings = {
  lockMode: 'off',
  preferredKidName: '',
  notificationsExplained: false,
};

const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [sessions, setSessions] = useState<CallSession[]>([]);
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);

  const refresh = useCallback(async () => {
    const [nextWishes, nextSessions, nextSettings] = await Promise.all([listWishes(), listCallSessions(), getAppSettings()]);
    setWishes(nextWishes);
    setSessions(nextSessions);
    setSettings(nextSettings);
  }, []);

  useEffect(() => {
    let mounted = true;
    refresh()
      .catch((error) => console.warn('Could not open local Santa Call database', error))
      .finally(() => {
        if (mounted) setIsReady(true);
      });
    return () => {
      mounted = false;
    };
  }, [refresh]);

  const createSession = useCallback(
    async (input: Pick<CallSession, 'scenarioId' | 'scenarioTitle' | 'kidName' | 'delaySeconds' | 'status'>) => {
      const session: CallSession = {
        ...input,
        id: createId('call'),
        createdAt: new Date().toISOString(),
        startedAt: null,
        endedAt: null,
        durationSeconds: 0,
        notificationId: null,
      };
      await insertCallSession(session);
      setSessions((current) => [session, ...current]);
      return session;
    },
    [],
  );

  const patchSession = useCallback(async (id: string, patch: Parameters<typeof updateCallSession>[1]) => {
    const updated = await updateCallSession(id, patch);
    if (updated) setSessions((current) => current.map((session) => (session.id === id ? updated : session)));
    return updated;
  }, []);

  const addWish = useCallback(async (input: NewWishInput) => {
    const wish = await insertWish({ ...input, id: createId('wish') });
    setWishes((current) => [wish, ...current]);
    return wish;
  }, []);

  const editWish = useCallback(async (id: string, input: Parameters<typeof updateWish>[1]) => {
    const updated = await updateWish(id, input);
    if (updated) setWishes((current) => current.map((wish) => (wish.id === id ? updated : wish)));
    return updated;
  }, []);

  const removeWish = useCallback(async (id: string) => {
    await deleteWishFromDb(id);
    setWishes((current) => current.filter((wish) => wish.id !== id));
  }, []);

  const setLockMode = useCallback(async (mode: LockMode) => {
    await setAppSetting('lockMode', mode);
    setSettings((current) => ({ ...current, lockMode: mode }));
  }, []);

  const setPreferredKidName = useCallback(async (name: string) => {
    await setAppSetting('preferredKidName', name);
    setSettings((current) => ({ ...current, preferredKidName: name }));
  }, []);

  const setNotificationsExplained = useCallback(async (value: boolean) => {
    await setAppSetting('notificationsExplained', value);
    setSettings((current) => ({ ...current, notificationsExplained: value }));
  }, []);

  const getSession = useCallback((id: string) => getCallSessionById(id), []);

  const value = useMemo<AppDataContextValue>(
    () => ({
      isReady,
      wishes,
      sessions,
      settings,
      refresh,
      getSession,
      createSession,
      patchSession,
      addWish,
      editWish,
      removeWish,
      setLockMode,
      setPreferredKidName,
      setNotificationsExplained,
    }),
    [
      isReady,
      wishes,
      sessions,
      settings,
      refresh,
      getSession,
      createSession,
      patchSession,
      addWish,
      editWish,
      removeWish,
      setLockMode,
      setPreferredKidName,
      setNotificationsExplained,
    ],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData(): AppDataContextValue {
  const value = useContext(AppDataContext);
  if (!value) throw new Error('useAppData must be used inside AppDataProvider');
  return value;
}
