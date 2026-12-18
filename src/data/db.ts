import * as SQLite from 'expo-sqlite';

import type { AppSettings, CallSession, LockMode, NewWishInput, Wish, WishCategory } from './types';

const DATABASE_NAME = 'santa-call.db';

export interface CallSessionRow {
  id: string;
  scenario_id: string;
  scenario_title: string;
  kid_name: string;
  delay_seconds: number;
  status: CallSession['status'];
  created_at: string;
  started_at: string | null;
  ended_at: string | null;
  duration_seconds: number;
  notification_id: string | null;
}

export interface WishRow {
  id: string;
  item_name: string;
  notes: string;
  category: WishCategory;
  fulfilled: number;
  created_at: string;
  updated_at: string;
  call_session_id: string | null;
}

export interface SettingRow {
  key: string;
  value: string;
}

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

export function resetDatabaseForTests(): void {
  databasePromise = null;
}

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = initializeDatabase();
  }
  return databasePromise;
}

async function initializeDatabase(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS call_sessions (
      id TEXT PRIMARY KEY NOT NULL,
      scenario_id TEXT NOT NULL,
      scenario_title TEXT NOT NULL,
      kid_name TEXT NOT NULL DEFAULT '',
      delay_seconds INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'completed',
      created_at TEXT NOT NULL,
      started_at TEXT,
      ended_at TEXT,
      duration_seconds INTEGER NOT NULL DEFAULT 0,
      notification_id TEXT
    );

    CREATE TABLE IF NOT EXISTS wishes (
      id TEXT PRIMARY KEY NOT NULL,
      item_name TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'Other',
      fulfilled INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      call_session_id TEXT,
      FOREIGN KEY (call_session_id) REFERENCES call_sessions(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_wishes_updated_at ON wishes(updated_at DESC);
    CREATE INDEX IF NOT EXISTS idx_wishes_call_session_id ON wishes(call_session_id);
    CREATE INDEX IF NOT EXISTS idx_call_sessions_created_at ON call_sessions(created_at DESC);
  `);
  return db;
}

function toCallSession(row: CallSessionRow): CallSession {
  return {
    id: row.id,
    scenarioId: row.scenario_id as CallSession['scenarioId'],
    scenarioTitle: row.scenario_title,
    kidName: row.kid_name,
    delaySeconds: row.delay_seconds as CallSession['delaySeconds'],
    status: row.status,
    createdAt: row.created_at,
    startedAt: row.started_at,
    endedAt: row.ended_at,
    durationSeconds: row.duration_seconds,
    notificationId: row.notification_id,
  };
}

function toWish(row: WishRow): Wish {
  return {
    id: row.id,
    itemName: row.item_name,
    notes: row.notes,
    category: row.category,
    fulfilled: row.fulfilled === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    callSessionId: row.call_session_id,
  };
}

export async function listWishes(): Promise<Wish[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<WishRow>(
    'SELECT id, item_name, notes, category, fulfilled, created_at, updated_at, call_session_id FROM wishes ORDER BY fulfilled ASC, updated_at DESC',
  );
  return rows.map(toWish);
}

export async function getWishById(id: string): Promise<Wish | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<WishRow>(
    'SELECT id, item_name, notes, category, fulfilled, created_at, updated_at, call_session_id FROM wishes WHERE id = ?',
    id,
  );
  return row ? toWish(row) : null;
}

export async function insertWish(input: NewWishInput & { id: string; createdAt?: string }): Promise<Wish> {
  const db = await getDatabase();
  const now = input.createdAt ?? new Date().toISOString();
  await db.runAsync(
    `INSERT INTO wishes (id, item_name, notes, category, fulfilled, created_at, updated_at, call_session_id)
     VALUES (?, ?, ?, ?, 0, ?, ?, ?)`,
    input.id,
    input.itemName.trim(),
    input.notes.trim(),
    input.category,
    now,
    now,
    input.callSessionId ?? null,
  );
  const wish = await getWishById(input.id);
  if (!wish) throw new Error('Wish could not be saved.');
  return wish;
}

export async function updateWish(
  id: string,
  input: Partial<Pick<Wish, 'itemName' | 'notes' | 'category' | 'fulfilled' | 'callSessionId'>>,
): Promise<Wish | null> {
  const db = await getDatabase();
  const existing = await getWishById(id);
  if (!existing) return null;
  const updatedAt = new Date().toISOString();
  await db.runAsync(
    `UPDATE wishes SET item_name = ?, notes = ?, category = ?, fulfilled = ?, updated_at = ?, call_session_id = ? WHERE id = ?`,
    input.itemName?.trim() ?? existing.itemName,
    input.notes?.trim() ?? existing.notes,
    input.category ?? existing.category,
    input.fulfilled === undefined ? (existing.fulfilled ? 1 : 0) : input.fulfilled ? 1 : 0,
    updatedAt,
    input.callSessionId === undefined ? existing.callSessionId : input.callSessionId,
    id,
  );
  return getWishById(id);
}

export async function deleteWish(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM wishes WHERE id = ?', id);
}

export async function listCallSessions(limit = 30): Promise<CallSession[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<CallSessionRow>(
    `SELECT id, scenario_id, scenario_title, kid_name, delay_seconds, status, created_at, started_at, ended_at, duration_seconds, notification_id
     FROM call_sessions ORDER BY created_at DESC LIMIT ?`,
    limit,
  );
  return rows.map(toCallSession);
}

export async function getCallSessionById(id: string): Promise<CallSession | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<CallSessionRow>(
    `SELECT id, scenario_id, scenario_title, kid_name, delay_seconds, status, created_at, started_at, ended_at, duration_seconds, notification_id
     FROM call_sessions WHERE id = ?`,
    id,
  );
  return row ? toCallSession(row) : null;
}

export async function insertCallSession(session: CallSession): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT INTO call_sessions
      (id, scenario_id, scenario_title, kid_name, delay_seconds, status, created_at, started_at, ended_at, duration_seconds, notification_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    session.id,
    session.scenarioId,
    session.scenarioTitle,
    session.kidName,
    session.delaySeconds,
    session.status,
    session.createdAt,
    session.startedAt,
    session.endedAt,
    session.durationSeconds,
    session.notificationId,
  );
}

export async function updateCallSession(
  id: string,
  patch: Partial<Pick<CallSession, 'status' | 'startedAt' | 'endedAt' | 'durationSeconds' | 'notificationId'>>,
): Promise<CallSession | null> {
  const db = await getDatabase();
  const existing = await getCallSessionById(id);
  if (!existing) return null;
  await db.runAsync(
    `UPDATE call_sessions SET status = ?, started_at = ?, ended_at = ?, duration_seconds = ?, notification_id = ? WHERE id = ?`,
    patch.status ?? existing.status,
    patch.startedAt === undefined ? existing.startedAt : patch.startedAt,
    patch.endedAt === undefined ? existing.endedAt : patch.endedAt,
    patch.durationSeconds ?? existing.durationSeconds,
    patch.notificationId === undefined ? existing.notificationId : patch.notificationId,
    id,
  );
  return getCallSessionById(id);
}

export async function getAppSettings(): Promise<AppSettings> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<SettingRow>('SELECT key, value FROM settings');
  const map = new Map(rows.map((row) => [row.key, row.value]));
  const rawLockMode = map.get('lockMode');
  const lockMode: LockMode = rawLockMode === 'pin' || rawLockMode === 'biometric' ? rawLockMode : 'off';
  return {
    lockMode,
    preferredKidName: map.get('preferredKidName') ?? '',
    notificationsExplained: map.get('notificationsExplained') === 'true',
  };
}

export async function setAppSetting(key: keyof AppSettings, value: string | boolean): Promise<void> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    key,
    String(value),
    now,
  );
}

export async function clearAllLocalData(): Promise<void> {
  const db = await getDatabase();
  await db.execAsync('DELETE FROM wishes; DELETE FROM call_sessions;');
}
