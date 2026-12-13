import type { Object3D } from "three";

/** One lease per card or sticker (not per figure: a figure may have many). */
const leases = new WeakMap<Object3D, () => void>();

export function releaseArt(object: Object3D) {
  leases.get(object)?.();
  leases.delete(object);
}

/**
 * Three registers renderer-specific dispose listeners on each texture,
 * material and geometry. A global cache of those would keep old contexts
 * alive. Share only the source art across renderers; within one renderer
 * share the GPU resources too, keeping recent entries warm between games.
 * Never evict an entry still used by a visible or sleeping piece.
 */
export class FigureCache<K, T> {
  private entries = new Map<K, { value: T; users: number }>();

  constructor(
    private limit: number,
    private create: (key: K) => T,
    private destroy: (value: T) => void
  ) {}

  borrow(key: K, owner: Object3D): T {
    const entry = this.entries.get(key) ?? {
      value: this.create(key),
      users: 0,
    };
    entry.users++;
    this.entries.delete(key);
    this.entries.set(key, entry);
    leases.set(owner, () => {
      entry.users--;
      this.trim();
    });
    this.trim();
    return entry.value;
  }

  private trim() {
    if (this.entries.size <= this.limit) return;
    for (const [key, entry] of this.entries) {
      if (entry.users) continue;
      this.entries.delete(key);
      this.destroy(entry.value);
      break;
    }
  }

  dispose() {
    for (const entry of this.entries.values()) this.destroy(entry.value);
    this.entries.clear();
  }
}
