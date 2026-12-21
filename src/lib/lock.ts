// App lock: the PIN or password is never stored, only a salted hash, kept in the phone's secure storage.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const K = 'flutterbie.lock';
type Saved = { type: 'pin' | 'pw'; salt: string; hash: string };

// Secure storage is phone-only; the browser check-up build falls back to local storage.
const get = (k: string) => (Platform.OS === 'web' ? AsyncStorage.getItem(k) : SecureStore.getItemAsync(k));
const set = (k: string, v: string) => (Platform.OS === 'web' ? AsyncStorage.setItem(k, v) : SecureStore.setItemAsync(k, v));
const del = (k: string) => (Platform.OS === 'web' ? AsyncStorage.removeItem(k) : SecureStore.deleteItemAsync(k));

const hash = (salt: string, code: string) => Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${code}`);

export async function setLock(type: 'pin' | 'pw', code: string) {
  const salt = Crypto.randomUUID();
  await set(K, JSON.stringify({ type, salt, hash: await hash(salt, code) } satisfies Saved));
}
export const clearLock = () => del(K).catch(() => {});

export async function checkLock(code: string) {
  const raw = await get(K);
  if (!raw) return true;
  const sv = JSON.parse(raw) as Saved;
  return (await hash(sv.salt, code)) === sv.hash;
}
export async function hasLock() {
  return !!(await get(K).catch(() => null));
}
