import { afterEach, beforeEach, describe, expect, it } from "vite-plus/test";
import {
  deviceTier,
  getQuality,
  gpuTier,
  isSoftwareRenderer,
  lowerTier,
  medianFrameMs,
  nextAutoTier,
  parseAutoQuality,
  parseQualityChoice,
  qualityProfile,
  reportFrameTimes,
  reportGpu,
  reportNo3d,
  resetQualityForTests,
  resolveTier,
  setQualityChoice,
  subscribeQuality,
} from "../quality";
import {
  type MemoryStorage,
  useMemoryStorage,
} from "../../test/memory-storage";

describe("画质 rules", () => {
  it("device signals: memory and cores lower the start, unknown says nothing", () => {
    expect(deviceTier({})).toEqual({ tier: "high", reason: "device" });
    expect(deviceTier({ memory: 8, cores: 8 }).tier).toBe("high");
    expect(deviceTier({ memory: 4, cores: 4 }).tier).toBe("high");
    expect(deviceTier({ memory: 2, cores: 8 })).toEqual({
      tier: "mid",
      reason: "memory",
    });
    expect(deviceTier({ memory: 1 })).toEqual({
      tier: "low",
      reason: "memory",
    });
    expect(deviceTier({ memory: 0.5, cores: 8 }).tier).toBe("low");
    expect(deviceTier({ cores: 2 })).toEqual({ tier: "low", reason: "cores" });
    expect(deviceTier({ saveData: true })).toEqual({
      tier: "mid",
      reason: "save-data",
    });
  });

  it("software GPUs and refused contexts are low; real GPUs say nothing", () => {
    expect(
      isSoftwareRenderer(
        "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)"
      )
    ).toBe(true);
    expect(isSoftwareRenderer("llvmpipe (LLVM 15.0.7, 256 bits)")).toBe(true);
    expect(isSoftwareRenderer("Microsoft Basic Render Driver")).toBe(true);
    expect(isSoftwareRenderer("Apple GPU")).toBe(false);
    expect(isSoftwareRenderer("Adreno (TM) 610")).toBe(false);
    expect(
      gpuTier({ renderer: "Mali-G52", maxTextureSize: 8192, caveat: false })
    ).toBeNull();
    expect(
      gpuTier({ renderer: "Mali-G52", maxTextureSize: 8192, caveat: true })
    ).toEqual({ tier: "low", reason: "caveat" });
    expect(
      gpuTier({ renderer: "", maxTextureSize: 2048, caveat: false })?.reason
    ).toBe("texture");
  });

  it("frame times: slow steps down, very slow on low goes 2D, fast steps back up to the ceiling", () => {
    expect(nextAutoTier("high", 16.7)).toBe("high");
    expect(nextAutoTier("high", 33.4)).toBe("high"); // 30 Hz (low power mode)
    expect(nextAutoTier("high", 60)).toBe("mid");
    expect(nextAutoTier("mid", 60)).toBe("low");
    expect(nextAutoTier("low", 80)).toBe("low");
    expect(nextAutoTier("low", 150)).toBe("2d");
    expect(nextAutoTier("2d", 10)).toBe("2d");
    expect(nextAutoTier("low", 16, "high")).toBe("mid");
    expect(nextAutoTier("mid", 16, "mid")).toBe("mid");
    expect(nextAutoTier("high", Number.NaN)).toBe("high");
  });

  it("median frame time ignores gaps and needs enough frames", () => {
    expect(medianFrameMs([16, 17, 16, 17])).toBeNaN();
    expect(medianFrameMs([16, 17, 16, 17, 18, 16, 17, 5000, 16])).toBe(16.5);
  });

  it("profiles: boil is off by default across all tiers; reduced motion stops idle and pulse", () => {
    const high = qualityProfile("high");
    expect(high).toMatchObject({
      maxDpr: { game: 1.25, other: 1.5 },
      antialias: true,
      shadowMap: 1024,
      paperPx: 96,
      boilMs: 0,
      livelyFps: 15,
    });
    expect(qualityProfile("mid")).toMatchObject({
      boilMs: 0,
      livelyFps: 15,
      anisotropy: 4,
    });
    expect(qualityProfile("low")).toMatchObject({
      shadowMap: 0,
      antialias: false,
      boilMs: 0,
      idleFps: 0,
      livelyFps: 15,
      anisotropy: 2,
    });
    expect(qualityProfile("mid", true)).toMatchObject({
      boilMs: 0,
      idleFps: 0,
      livelyFps: 0,
    });
    expect(lowerTier("high", "low")).toBe("low");
    expect(lowerTier("2d", "mid")).toBe("2d");
  });

  it("stored values are checked", () => {
    expect(parseQualityChoice("low")).toBe("low");
    expect(parseQualityChoice("ultra")).toBe("auto");
    expect(parseQualityChoice(null)).toBe("auto");
    const now = 1_000_000_000_000;
    expect(
      parseAutoQuality({ tier: "low", reason: "slow", at: now - 1000 }, now)
    ).toEqual({ tier: "low", reason: "slow", at: now - 1000 });
    // too old, from the future, malformed
    expect(
      parseAutoQuality(
        { tier: "low", reason: "slow", at: now - 4 * 864e5 },
        now
      )
    ).toBeNull();
    expect(
      parseAutoQuality({ tier: "low", reason: "slow", at: now + 864e5 }, now)
    ).toBeNull();
    expect(
      parseAutoQuality({ tier: "ultra", reason: "x", at: now }, now)
    ).toBeNull();
  });

  it("a choice beats 自动; 自动 only goes below the device; no 3D beats everything", () => {
    const device = { tier: "mid" as const, reason: "memory" as const };
    const at = Date.now();
    expect(resolveTier("auto", device, null, null)).toEqual(device);
    expect(resolveTier("high", device, null, null)).toEqual({
      tier: "high",
      reason: "choice",
    });
    expect(
      resolveTier("auto", device, { tier: "low", reason: "slow", at }, null)
    ).toEqual({ tier: "low", reason: "slow" });
    // a stale finding above what the device allows is ignored
    expect(
      resolveTier(
        "auto",
        device,
        { tier: "high", reason: "measured", at },
        null
      )
    ).toEqual(device);
    expect(
      resolveTier("high", device, null, { tier: "2d", reason: "no-webgl" })
    ).toEqual({ tier: "2d", reason: "no-webgl" });
  });
});

describe("画质 store", () => {
  let storage: MemoryStorage;
  const nav = { hardwareConcurrency: 8, deviceMemory: 8 } as Record<
    string,
    unknown
  >;
  beforeEach(() => {
    storage = useMemoryStorage();
    resetQualityForTests();
    (globalThis as Record<string, unknown>).window = {
      matchMedia: () => ({ matches: false, addEventListener() {} }),
      addEventListener() {},
    };
    Object.defineProperty(globalThis, "navigator", {
      configurable: true,
      value: nav,
    });
  });
  afterEach(() => {
    delete (globalThis as Record<string, unknown>).window;
  });

  it("starts high on a capable device, steps down on slow frames and remembers it", () => {
    expect(getQuality()).toMatchObject({ choice: "auto", tier: "high" });
    let changes = 0;
    const off = subscribeQuality(() => changes++);
    // one slow report is not enough (a heavy moment)…
    reportFrameTimes(70);
    expect(getQuality().tier).toBe("high");
    reportFrameTimes(16);
    reportFrameTimes(70);
    expect(getQuality().tier).toBe("high");
    // …two in a row are
    reportFrameTimes(70);
    expect(getQuality()).toMatchObject({ tier: "mid", reason: "slow" });
    reportFrameTimes(70);
    reportFrameTimes(70);
    expect(getQuality().tier).toBe("low");
    expect(changes).toBe(2);
    expect(JSON.parse(storage.getItem("pg-board-quality-auto")!)).toMatchObject(
      { tier: "low", reason: "slow" }
    );
    // fast again: one step back up; at the device's own tier the record goes
    reportFrameTimes(15);
    reportFrameTimes(15);
    expect(getQuality().tier).toBe("mid");
    reportFrameTimes(15);
    reportFrameTimes(15);
    expect(getQuality().tier).toBe("high");
    expect(storage.getItem("pg-board-quality-auto")).toBeNull();
    off();
  });

  it("a software GPU caps 自动 at low and frames cannot raise it above", () => {
    reportGpu({ renderer: "SwiftShader", maxTextureSize: 8192, caveat: true });
    expect(getQuality()).toMatchObject({ tier: "low", reason: "software" });
    reportFrameTimes(15);
    reportFrameTimes(15);
    expect(getQuality().tier).toBe("low");
  });

  it("a picked tier is kept whatever the frames say; 自动 is written too (synced)", () => {
    setQualityChoice("high");
    expect(storage.getItem("pg-board-quality")).toBe("high");
    reportFrameTimes(200);
    reportFrameTimes(200);
    expect(getQuality()).toMatchObject({ tier: "high", reason: "choice" });
    setQualityChoice("auto");
    expect(storage.getItem("pg-board-quality")).toBe("auto");
  });

  it("no WebGL: 2D now and on the next page; a lost context only for this page", () => {
    reportNo3d("context-lost");
    expect(getQuality()).toMatchObject({ tier: "2d", reason: "context-lost" });
    expect(storage.getItem("pg-board-quality-auto")).toBeNull();
    // picking something tries 3D again
    setQualityChoice("low");
    expect(getQuality().tier).toBe("low");
    reportNo3d("no-webgl");
    expect(getQuality().tier).toBe("2d");
    // Next page: a picked 3D tier tries again (and fails over again);
    // 自动 goes straight to 2D (no three.js download).
    resetQualityForTests();
    expect(getQuality()).toMatchObject({ tier: "low", reason: "choice" });
    setQualityChoice("auto");
    resetQualityForTests();
    expect(getQuality()).toMatchObject({ tier: "2d", reason: "no-webgl" });
  });

  it("2 GB of memory starts at mid", () => {
    nav.deviceMemory = 2;
    expect(getQuality()).toMatchObject({ tier: "mid", reason: "memory" });
    nav.deviceMemory = 8;
  });
});
