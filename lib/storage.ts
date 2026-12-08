import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// SecureStore values are limited to ~2 KB, so long values (like a Supabase
// session) are split into chunks. Falls back to AsyncStorage when SecureStore
// is unavailable (web, or a failed native call).
const CHUNK = 1800;
const safeKey = (key: string) => key.replace(/[^A-Za-z0-9._-]/g, '_');

let secureAvailable: boolean | null = null;
async function canUseSecure(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  if (secureAvailable === null) {
    try {
      secureAvailable = await SecureStore.isAvailableAsync();
    } catch {
      secureAvailable = false;
    }
  }
  return secureAvailable;
}

export const secureStorage = {
  async getItem(key: string): Promise<string | null> {
    const k = safeKey(key);
    if (!(await canUseSecure())) return AsyncStorage.getItem(k);
    try {
      const count = await SecureStore.getItemAsync(`${k}__n`);
      if (count === null) return null;
      const parts = await Promise.all(
        Array.from({ length: Number(count) }, (_, i) => SecureStore.getItemAsync(`${k}__${i}`)),
      );
      return parts.some((p) => p === null) ? null : parts.join('');
    } catch {
      return AsyncStorage.getItem(k);
    }
  },

  async setItem(key: string, value: string): Promise<void> {
    const k = safeKey(key);
    if (!(await canUseSecure())) return AsyncStorage.setItem(k, value);
    try {
      await secureStorage.removeItem(key);
      const parts = value.match(new RegExp(`[\\s\\S]{1,${CHUNK}}`, 'g')) ?? [''];
      await Promise.all(parts.map((p, i) => SecureStore.setItemAsync(`${k}__${i}`, p)));
      await SecureStore.setItemAsync(`${k}__n`, String(parts.length));
    } catch {
      await AsyncStorage.setItem(k, value);
    }
  },

  async removeItem(key: string): Promise<void> {
    const k = safeKey(key);
    if (!(await canUseSecure())) return AsyncStorage.removeItem(k);
    try {
      const count = Number((await SecureStore.getItemAsync(`${k}__n`)) ?? 0);
      await Promise.all(Array.from({ length: count }, (_, i) => SecureStore.deleteItemAsync(`${k}__${i}`)));
      await SecureStore.deleteItemAsync(`${k}__n`);
    } catch {
      // ignore
    }
    await AsyncStorage.removeItem(k);
  },
};
