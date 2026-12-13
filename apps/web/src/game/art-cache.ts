/** Small shared CPU artwork cache. Eviction drops a reference, never clears a
 * canvas another board, image editor or texture might still be drawing. */
export class ArtCache<T> {
  private entries = new Map<string, T>();

  constructor(private limit: number) {}

  has(key: string) {
    return this.entries.has(key);
  }

  get(key: string) {
    const hit = this.entries.get(key);
    if (hit !== undefined) this.set(key, hit);
    return hit;
  }

  set(key: string, value: T) {
    this.entries.delete(key);
    this.entries.set(key, value);
    if (this.entries.size > this.limit)
      this.entries.delete(this.entries.keys().next().value!);
  }
}
