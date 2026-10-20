import { describe, expect, it } from "vite-plus/test";
import {
  classify,
  type References,
  referencesInDesigns,
} from "../../services/panel/storage-report";

const hash = "a".repeat(64);
const src = "b".repeat(64);

describe("storage report", () => {
  it("finds pictures and collage sources named by an account set", () => {
    const refs: References = { keys: new Set(), sources: new Set() };
    referencesInDesigns(
      "u1",
      JSON.stringify({
        pieces: {
          K: {
            art: { kind: "custom", url: `/media/custom/${hash}.png` },
            collage: { images: [{ source: src }] },
          },
          A: { art: { kind: "ai", url: "/media/ai/u1/x-1.png" } },
        },
      }),
      refs
    );
    expect(refs.keys.has(`custom/${hash}.png`)).toBe(true);
    expect(refs.keys.has("ai/u1/x-1.png")).toBe(true);
    expect(refs.sources.has(`workshop-private/u1/${src}.png`)).toBe(true);
  });

  it("sorts objects into groups and never guesses for guests", () => {
    const refs: References = {
      keys: new Set([`custom/${hash}.png`]),
      sources: new Set(),
    };
    const o = (key: string) => ({ key, size: 1, uploaded: 0 });
    expect(classify(o(`custom/${hash}.png`), refs, undefined)).toBe(
      "referenced"
    );
    expect(classify(o("custom/x.png"), refs, undefined)).toBe("unknown");
    expect(
      classify(o("custom/x.png"), refs, {
        key: "custom/x.png",
        userId: null,
        guestId: "g1",
        lastSeenAt: 0,
      })
    ).toBe("guest_only");
    expect(
      classify(o("custom/x.png"), refs, {
        key: "custom/x.png",
        userId: "u1",
        guestId: null,
        lastSeenAt: 0,
      })
    ).toBe("unreferenced");
  });
});
