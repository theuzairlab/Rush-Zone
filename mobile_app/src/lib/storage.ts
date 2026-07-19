import { Platform } from 'react-native';

const memory = new Map<string, string>();

type AsyncStorageModule = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
};

let nativeStorage: AsyncStorageModule | null | undefined;
let nativeBroken = false;

function getNativeStorage(): AsyncStorageModule | null {
  if (nativeBroken) return null;
  if (nativeStorage !== undefined) return nativeStorage;
  if (Platform.OS === 'web') {
    nativeStorage = null;
    return null;
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('@react-native-async-storage/async-storage').default;
    nativeStorage = mod;
    return mod;
  } catch {
    console.warn('[storage] AsyncStorage unavailable — using in-memory fallback');
    nativeStorage = null;
    return null;
  }
}

async function safeGet(key: string): Promise<string | null> {
  if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
    return localStorage.getItem(key);
  }
  const native = getNativeStorage();
  if (native) {
    try {
      return await native.getItem(key);
    } catch {
      nativeBroken = true;
      console.warn('[storage] AsyncStorage failed — using in-memory fallback');
      return memory.get(key) ?? null;
    }
  }
  return memory.get(key) ?? null;
}

async function safeSet(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
    localStorage.setItem(key, value);
    return;
  }
  const native = getNativeStorage();
  if (native) {
    try {
      await native.setItem(key, value);
      return;
    } catch {
      nativeBroken = true;
    }
  }
  memory.set(key, value);
}

async function safeRemove(key: string): Promise<void> {
  if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
    localStorage.removeItem(key);
    return;
  }
  const native = getNativeStorage();
  if (native) {
    try {
      await native.removeItem(key);
      return;
    } catch {
      nativeBroken = true;
    }
  }
  memory.delete(key);
}

export const storage = {
  getItem: safeGet,
  setItem: safeSet,
  removeItem: safeRemove,
};
