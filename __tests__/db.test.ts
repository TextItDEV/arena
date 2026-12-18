import * as SQLite from 'expo-sqlite';

import { getDatabase, insertWish, listWishes, resetDatabaseForTests } from '../src/data/db';

const sqlite = SQLite as unknown as { openDatabaseAsync: jest.Mock };

function makeDb() {
  return {
    execAsync: jest.fn().mockResolvedValue(undefined),
    runAsync: jest.fn().mockResolvedValue({ changes: 1 }),
    getAllAsync: jest.fn().mockResolvedValue([]),
    getFirstAsync: jest.fn(),
  };
}

describe('offline SQLite data layer', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    resetDatabaseForTests();
  });

  it('initializes the local schema with WAL and parent-owned tables', async () => {
    const db = makeDb();
    sqlite.openDatabaseAsync.mockResolvedValue(db);
    await getDatabase();
    expect(sqlite.openDatabaseAsync).toHaveBeenCalledWith('santa-call.db');
    expect(db.execAsync).toHaveBeenCalledWith(expect.stringContaining('CREATE TABLE IF NOT EXISTS wishes'));
    expect(db.execAsync).toHaveBeenCalledWith(expect.stringContaining('PRAGMA journal_mode = WAL'));
  });

  it('maps integer fulfilled flags to booleans and orders the local list query', async () => {
    const db = makeDb();
    sqlite.openDatabaseAsync.mockResolvedValue(db);
    db.getAllAsync.mockResolvedValue([{ id: 'wish_1', item_name: 'Sled', notes: 'Red', category: 'Toys', fulfilled: 0, created_at: '2026-12-18', updated_at: '2026-12-18', call_session_id: null }]);
    const wishes = await listWishes();
    expect(wishes[0]).toMatchObject({ id: 'wish_1', itemName: 'Sled', fulfilled: false, category: 'Toys' });
    expect(db.getAllAsync).toHaveBeenCalledWith(expect.stringContaining('ORDER BY fulfilled ASC'),);
  });

  it('trims and writes a new wish linked to a session', async () => {
    const db = makeDb();
    sqlite.openDatabaseAsync.mockResolvedValue(db);
    db.getFirstAsync.mockResolvedValue({ id: 'wish_1', item_name: 'Train', notes: ' Wooden ', category: 'Toys', fulfilled: 0, created_at: '2026-12-18', updated_at: '2026-12-18', call_session_id: 'call_1' });
    const wish = await insertWish({ id: 'wish_1', itemName: ' Train ', notes: ' Wooden ', category: 'Toys', callSessionId: 'call_1' });
    expect(wish.itemName).toBe('Train');
    expect(db.runAsync).toHaveBeenCalledWith(expect.stringContaining('INSERT INTO wishes'), 'wish_1', 'Train', 'Wooden', 'Toys', expect.any(String), expect.any(String), 'call_1');
  });
});
