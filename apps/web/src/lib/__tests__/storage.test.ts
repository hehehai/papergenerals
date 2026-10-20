import { beforeEach, describe, expect, it } from "vite-plus/test";
import {
  readJson,
  readString,
  removeKey,
  STORAGE_KEYS,
  writeJson,
  writeString,
} from "../storage";
import {
  type MemoryStorage,
  useDeniedStorage,
  useMemoryStorage,
  useNoStorage,
} from "../../test/memory-storage";

let storage: MemoryStorage;
beforeEach(() => {
  storage = useMemoryStorage();
});

describe("storage", () => {
  it("reads and writes strings and JSON", () => {
    expect(readString("k")).toBeNull();
    expect(writeString("k", "v")).toBe(true);
    expect(readString("k")).toBe("v");
    expect(writeJson("j", { a: [1, 2] })).toBe(true);
    expect(storage.getItem("j")).toBe('{"a":[1,2]}');
    expect(readJson("j")).toEqual({ a: [1, 2] });
    removeKey("j");
    expect(readJson("j")).toBeNull();
  });

  it("reads broken JSON as null", () => {
    storage.setItem("j", "{not json");
    expect(readJson("j")).toBeNull();
    storage.setItem("j", "");
    expect(readJson("j")).toBeNull();
  });

  it("survives disabled storage", () => {
    useDeniedStorage();
    expect(readString("k")).toBeNull();
    expect(readJson("k")).toBeNull();
    expect(writeString("k", "v")).toBe(false);
    expect(writeJson("k", 1)).toBe(false);
    expect(() => removeKey("k")).not.toThrow();
  });

  it("survives no storage at all (server)", () => {
    useNoStorage();
    expect(readString("k")).toBeNull();
    expect(writeJson("k", 1)).toBe(false);
    expect(() => removeKey("k")).not.toThrow();
  });

  it("lists every key once, all prefixed pg-", () => {
    const keys = Object.values(STORAGE_KEYS);
    expect(new Set(keys).size).toBe(keys.length);
    for (const k of keys) expect(k.startsWith("pg-")).toBe(true);
  });
});
