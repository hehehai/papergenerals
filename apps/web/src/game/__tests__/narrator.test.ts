import { describe, expect, it } from "vite-plus/test";
import { Narrator, type NarratorState } from "../learn/narrator";

const set = (n: Narrator, patch: Partial<NarratorState>) =>
  (n as unknown as { set(p: Partial<NarratorState>): void }).set(patch);

describe("Narrator", () => {
  it("keeps the line snapshot while only the progress moves", () => {
    const n = new Narrator();
    let calls = 0;
    n.subscribe(() => calls++);
    set(n, { playing: true, key: "a", progress: 0 });
    const line = n.getLine();
    expect(line).toEqual({ playing: true, key: "a", blocked: false });
    for (let i = 1; i <= 10; i++) set(n, { progress: i / 10 });
    // subtitles still hear every step…
    expect(calls).toBe(11);
    expect(n.getState().progress).toBe(1);
    // …the page (line snapshot) doesn't change
    expect(n.getLine()).toBe(line);
    set(n, { key: "b", progress: 0 });
    expect(n.getLine()).not.toBe(line);
    expect(n.getLine().key).toBe("b");
  });
});
