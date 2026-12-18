import * as SecureStore from 'expo-secure-store';

import { clearStoredPin, hasStoredPin, savePin, verifyPin } from '../src/services/security';

const secure = SecureStore as unknown as Record<string, jest.Mock>;

beforeEach(() => {
  jest.clearAllMocks();
  secure.getItemAsync.mockImplementation(async (key: string) => key.includes('hash') ? 'hash:salt:1234' : 'salt');
  secure.setItemAsync.mockResolvedValue(undefined);
  secure.deleteItemAsync.mockResolvedValue(undefined);
});

describe('parent lock storage', () => {
  it('stores a hash, never the raw PIN', async () => {
    await savePin('1234');
    const values = secure.setItemAsync.mock.calls.map((call) => String(call[1]));
    expect(values).not.toContain('1234');
    expect(values.some((value) => value.includes('salt:1234'))).toBe(true);
  });

  it('checks a matching PIN and rejects a different one', async () => {
    secure.getItemAsync.mockImplementation(async (key: string) => key.includes('hash') ? 'hash:salt:1234' : 'salt');
    await expect(verifyPin('1234')).resolves.toBe(true);
    await expect(verifyPin('9999')).resolves.toBe(false);
  });

  it('knows whether a stored PIN exists and can clear it', async () => {
    await expect(hasStoredPin()).resolves.toBe(true);
    await clearStoredPin();
    expect(secure.deleteItemAsync).toHaveBeenCalledTimes(2);
  });
});
