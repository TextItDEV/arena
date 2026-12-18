import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

const PIN_HASH_KEY = 'santa_call_pin_hash_v1';
const PIN_SALT_KEY = 'santa_call_pin_salt_v1';

async function getOrCreateSalt(): Promise<string> {
  const existing = await SecureStore.getItemAsync(PIN_SALT_KEY);
  if (existing) return existing;
  const bytes = await Crypto.getRandomBytesAsync(16);
  const salt = Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
  await SecureStore.setItemAsync(PIN_SALT_KEY, salt);
  return salt;
}

export async function hashPin(pin: string): Promise<string> {
  const salt = await getOrCreateSalt();
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${pin}`);
}

export async function savePin(pin: string): Promise<void> {
  const hash = await hashPin(pin);
  await SecureStore.setItemAsync(PIN_HASH_KEY, hash);
}

export async function verifyPin(pin: string): Promise<boolean> {
  const storedHash = await SecureStore.getItemAsync(PIN_HASH_KEY);
  if (!storedHash) return false;
  const candidate = await hashPin(pin);
  return candidate === storedHash;
}

export async function hasStoredPin(): Promise<boolean> {
  return Boolean(await SecureStore.getItemAsync(PIN_HASH_KEY));
}

export async function clearStoredPin(): Promise<void> {
  await SecureStore.deleteItemAsync(PIN_HASH_KEY);
  await SecureStore.deleteItemAsync(PIN_SALT_KEY);
}

export async function authenticateWithBiometrics(): Promise<{ success: boolean; message?: string }> {
  const LocalAuthentication = await import('expo-local-authentication');
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  const isEnrolled = hasHardware && (await LocalAuthentication.isEnrolledAsync());
  if (!hasHardware) return { success: false, message: 'This device does not have biometric hardware.' };
  if (!isEnrolled) return { success: false, message: 'No Face ID or fingerprint is enrolled on this device.' };

  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Unlock your wish list',
    cancelLabel: 'Use PIN',
    fallbackLabel: 'Use PIN',
    disableDeviceFallback: false,
  });
  return result.success ? { success: true } : { success: false, message: 'Biometric check was cancelled.' };
}
