import type { StateStorage } from 'zustand/middleware';

/**
 * Encrypts what is saved about the child (profile, results) before it reaches localStorage.
 *
 * AES-256-GCM through Web Crypto. The key is created on this device as non-extractable and kept
 * in IndexedDB, so it cannot be read back out as bytes and is never sent anywhere.
 *
 * What this protects: a copy of the browser's files, a shared computer's profile folder, backups.
 * What it does not: script running on the page (an XSS bug can ask the browser to decrypt), so
 * the Content-Security-Policy still matters.
 *
 * The server is the master copy. If the key is lost (site data cleared in part), the unreadable
 * cache is discarded and the next sign-in restores everything that was uploaded.
 */
const PREFIX = 'enc1:';

export interface KeyStore {
  load(): Promise<CryptoKey | null>;
  save(key: CryptoKey): Promise<void>;
}

const DB_NAME = 'rwk-secure';
const STORE = 'keys';
const KEY_ID = 'learner-v1';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export const indexedDbKeyStore: KeyStore = {
  async load() {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const req = db.transaction(STORE).objectStore(STORE).get(KEY_ID);
      req.onsuccess = () => resolve((req.result as CryptoKey | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
  },
  async save(key) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(key, KEY_ID);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  },
};

/** Web Crypto and IndexedDB need a secure context (https or localhost). Otherwise we cannot encrypt. */
export const canEncrypt = () =>
  typeof crypto !== 'undefined' && !!crypto.subtle && typeof indexedDB !== 'undefined';

const toBase64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const fromBase64 = (b64: string) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

export function createEncryptedStorage(
  backing: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>,
  keys: KeyStore = indexedDbKeyStore,
  enabled: () => boolean = canEncrypt,
): StateStorage {
  let keyPromise: Promise<CryptoKey> | null = null;
  const getKey = () =>
    (keyPromise ??= (async () => {
      const existing = await keys.load();
      if (existing) return existing;
      const fresh = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
      await keys.save(fresh);
      return fresh;
    })().catch((e) => {
      keyPromise = null;
      throw e;
    }));

  async function encrypt(plain: string): Promise<string> {
    const key = await getKey();
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(plain)));
    const out = new Uint8Array(iv.length + data.length);
    out.set(iv);
    out.set(data, iv.length);
    return PREFIX + toBase64(out);
  }

  async function decrypt(stored: string): Promise<string | null> {
    try {
      const key = await getKey();
      const bytes = fromBase64(stored.slice(PREFIX.length));
      const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, key, bytes.slice(12));
      return new TextDecoder().decode(plain);
    } catch {
      return null;
    }
  }

  // Writes run one after another, so the last call always wins and a wipe cannot be undone by an
  // earlier write that was still encrypting.
  let queue: Promise<unknown> = Promise.resolve();
  const enqueue = <T>(fn: () => Promise<T>): Promise<T> => {
    const next = queue.then(fn, fn);
    queue = next.catch(() => undefined);
    return next;
  };

  return {
    getItem: async (name) => {
      const raw = backing.getItem(name);
      if (raw === null) return null;
      if (!raw.startsWith(PREFIX)) return raw; // saved before encryption existed: re-saved encrypted on the next change
      const plain = await decrypt(raw);
      if (plain === null) backing.removeItem(name); // key lost or data damaged: the server has the real copy
      return plain;
    },
    setItem: (name, value) =>
      enqueue(async () => {
        if (!enabled()) {
          backing.setItem(name, value);
          return;
        }
        try {
          backing.setItem(name, await encrypt(value));
        } catch {
          // Learning must never fail because storage did. Do not leave an older readable copy behind.
          backing.removeItem(name);
        }
      }),
    removeItem: (name) =>
      enqueue(async () => {
        backing.removeItem(name);
      }),
  };
}

export const secureLocalStorage = () => createEncryptedStorage(localStorage);
