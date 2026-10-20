import { beforeEach, describe, expect, it } from "vite-plus/test";
import {
  hintSeen,
  loadLastVariant,
  loadRoomFilter,
  loadWorkshopVariant,
  markHintSeen,
  saveLastVariant,
  saveRoomFilter,
  saveWorkshopVariant,
} from "../prefs";
import {
  type MemoryStorage,
  useDeniedStorage,
  useMemoryStorage,
} from "../../test/memory-storage";

let storage: MemoryStorage;
beforeEach(() => {
  storage = useMemoryStorage();
  (globalThis as { window?: unknown }).window = globalThis;
});

describe("device preferences", () => {
  it("remembers the variant of a new room (xiangqi by default)", () => {
    expect(loadLastVariant()).toBe("xiangqi");
    saveLastVariant("chess");
    expect(storage.getItem("pg-last-variant")).toBe("chess");
    expect(loadLastVariant()).toBe("chess");
    storage.setItem("pg-last-variant", "go");
    expect(loadLastVariant()).toBe("xiangqi");
  });

  it("the workshop falls back to the room's variant", () => {
    saveLastVariant("chess");
    expect(loadWorkshopVariant()).toBe("chess");
    saveWorkshopVariant("xiangqi");
    expect(storage.getItem("pg-workshop-variant")).toBe("xiangqi");
    expect(loadWorkshopVariant()).toBe("xiangqi");
  });

  it("remembers the room list filter", () => {
    expect(loadRoomFilter()).toBe("all");
    saveRoomFilter("chess");
    expect(loadRoomFilter()).toBe("chess");
    storage.setItem("pg-room-filter", "nonsense");
    expect(loadRoomFilter()).toBe("all");
  });

  it("one-time hints", () => {
    expect(hintSeen("checkHintSeen")).toBe(false);
    markHintSeen("checkHintSeen");
    expect(storage.getItem("pg-check-hint-seen")).toBe("1");
    expect(hintSeen("checkHintSeen")).toBe(true);
    expect(hintSeen("nudgeHintSeen")).toBe(false);
    markHintSeen("nudgeHintSeen");
    expect(storage.getItem("pg-board-nudge-hint")).toBe("1");
  });

  it("defaults when storage is disabled", () => {
    useDeniedStorage();
    expect(loadLastVariant()).toBe("xiangqi");
    expect(loadWorkshopVariant()).toBe("xiangqi");
    expect(loadRoomFilter()).toBe("all");
    expect(hintSeen("checkHintSeen")).toBe(false);
    expect(() => markHintSeen("checkHintSeen")).not.toThrow();
  });
});
