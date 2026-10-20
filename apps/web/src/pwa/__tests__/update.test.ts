import { beforeEach, describe, expect, it } from "vite-plus/test";
import {
  dismissUpdate,
  holdUpdates,
  markPageStale,
  markUpdateWaiting,
  resetUpdateState,
  updatePromptVisible,
  updateStore,
} from "../update";

const visible = () => updatePromptVisible(updateStore.get());

describe("the 「有新版本啦」 prompt", () => {
  beforeEach(resetUpdateState);

  it("shows when a new version waits", () => {
    expect(visible()).toBe(false);
    markUpdateWaiting();
    expect(visible()).toBe(true);
  });

  it("waits while a game is in progress, shows after it ends", () => {
    const release = holdUpdates();
    markUpdateWaiting();
    expect(visible()).toBe(false);
    release();
    expect(visible()).toBe(true);
  });

  it("every game holds it; releasing twice is harmless", () => {
    const a = holdUpdates();
    const b = holdUpdates();
    markUpdateWaiting();
    a();
    a();
    expect(updateStore.get().holds).toBe(1);
    expect(visible()).toBe(false);
    b();
    expect(updateStore.get().holds).toBe(0);
    expect(visible()).toBe(true);
  });

  it("「等会儿」 hides it until the next version", () => {
    markUpdateWaiting();
    dismissUpdate();
    expect(visible()).toBe(false);
    markUpdateWaiting();
    expect(visible()).toBe(true);
  });

  it("a page left behind by another tab's update also asks for a refresh", () => {
    markPageStale();
    expect(visible()).toBe(true);
    const release = holdUpdates();
    expect(visible()).toBe(false);
    release();
    expect(visible()).toBe(true);
  });

  it("subscribers hear every change", () => {
    let n = 0;
    const off = updateStore.subscribe(() => n++);
    markUpdateWaiting();
    const release = holdUpdates();
    release();
    dismissUpdate();
    off();
    markUpdateWaiting();
    expect(n).toBe(4);
  });
});
