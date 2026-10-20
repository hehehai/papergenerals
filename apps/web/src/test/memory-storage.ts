/** A Map-backed localStorage for unit tests in Node. */
export class MemoryStorage {
  private items = new Map<string, string>();
  get length() {
    return this.items.size;
  }
  getItem(key: string) {
    return this.items.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.items.set(key, String(value));
  }
  removeItem(key: string) {
    this.items.delete(key);
  }
  clear() {
    this.items.clear();
  }
  key(i: number) {
    return [...this.items.keys()][i] ?? null;
  }
  keys() {
    return [...this.items.keys()].sort();
  }
}

/** Install a fresh MemoryStorage as `globalThis.localStorage`. */
export function useMemoryStorage(): MemoryStorage {
  const storage = new MemoryStorage();
  (globalThis as { localStorage?: unknown }).localStorage = storage;
  return storage;
}

/** A localStorage whose every call throws (disabled storage). */
export function useDeniedStorage() {
  const deny = () => {
    throw new Error("denied");
  };
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: deny,
    setItem: deny,
    removeItem: deny,
  };
}

/** No localStorage at all (server rendering). */
export function useNoStorage() {
  delete (globalThis as { localStorage?: unknown }).localStorage;
}
