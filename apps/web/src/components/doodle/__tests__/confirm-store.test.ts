import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";
import {
  answerChoice,
  answerConfirm,
  askChoice,
  askConfirm,
  confirmSnapshot,
  dismissConfirm,
  registerConfirmHost,
  subscribeConfirm,
} from "../confirm-store";

const tick = () => new Promise((r) => setTimeout(r, 0));

describe("askConfirm", () => {
  let unmount: () => void;
  beforeEach(() => {
    unmount = registerConfirmHost();
  });
  afterEach(() => {
    unmount();
    dismissConfirm();
  });

  it("opens a question and resolves with the answer", async () => {
    const yes = askConfirm({ title: "Resign?", tone: "danger" });
    expect(confirmSnapshot().request).toMatchObject({
      title: "Resign?",
      tone: "danger",
    });
    await answerConfirm(true);
    await expect(yes).resolves.toBe(true);
    expect(confirmSnapshot().request).toBeNull();

    const no = askConfirm({ title: "Again?" });
    await answerConfirm(false);
    await expect(no).resolves.toBe(false);
  });

  it("tells subscribers", async () => {
    const seen: (string | null)[] = [];
    const off = subscribeConfirm(() =>
      seen.push((confirmSnapshot().request?.title as string) ?? null)
    );
    const p = askConfirm({ title: "A" });
    await answerConfirm(false);
    await p;
    off();
    expect(seen).toEqual(["A", null]);
  });

  it("a newer question cancels the open one", async () => {
    const first = askConfirm({ title: "first" });
    const second = askConfirm({ title: "second" });
    await expect(first).resolves.toBe(false);
    expect(confirmSnapshot().request?.title).toBe("second");
    await answerConfirm(true);
    await expect(second).resolves.toBe(true);
  });

  it("dismiss (page changed) cancels", async () => {
    const p = askConfirm({ title: "x" });
    dismissConfirm();
    await expect(p).resolves.toBe(false);
    expect(confirmSnapshot().request).toBeNull();
  });

  it("waits for onConfirm, busy meanwhile; ignores answers while busy", async () => {
    let finish!: () => void;
    const work = new Promise<void>((r) => {
      finish = r;
    });
    const onConfirm = vi.fn(() => work);
    const p = askConfirm({ title: "Delete?", onConfirm });
    const answering = answerConfirm(true);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(confirmSnapshot().busy).toBe(true);
    // cancel / Esc / dismiss do nothing while it works
    await answerConfirm(false);
    dismissConfirm();
    expect(confirmSnapshot().request?.title).toBe("Delete?");
    finish();
    await answering;
    await expect(p).resolves.toBe(true);
    expect(confirmSnapshot()).toEqual({ request: null, busy: false });
  });

  it("stays open when onConfirm fails, then can be cancelled", async () => {
    const onConfirm = vi.fn(() => Promise.reject(new Error("offline")));
    const p = askConfirm({ title: "Delete?", onConfirm });
    await answerConfirm(true);
    expect(confirmSnapshot()).toMatchObject({
      busy: false,
      request: { title: "Delete?" },
    });
    let settled = false;
    void p.then(() => (settled = true));
    await tick();
    expect(settled).toBe(false);
    await answerConfirm(false);
    await expect(p).resolves.toBe(false);
  });

  it("onConfirm is not run when cancelled", async () => {
    const onConfirm = vi.fn();
    const p = askConfirm({ title: "x", onConfirm });
    await answerConfirm(false);
    await expect(p).resolves.toBe(false);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("the host going away cancels the open question", async () => {
    const p = askConfirm({ title: "x" });
    unmount();
    await expect(p).resolves.toBe(false);
    unmount = registerConfirmHost();
  });
});

describe("askConfirm without a host", () => {
  it("answers false (and warns) instead of hanging", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    await expect(askConfirm({ title: "x" })).resolves.toBe(false);
    expect(warn).toHaveBeenCalled();
    expect(confirmSnapshot().request).toBeNull();
    warn.mockRestore();
  });
});

describe("askChoice", () => {
  let unmount: () => void;
  beforeEach(() => {
    unmount = registerConfirmHost();
  });
  afterEach(() => {
    unmount();
    dismissConfirm();
  });

  const leave = () =>
    askChoice({
      title: "Leave the game?",
      choices: [
        { value: "stay", label: "Keep playing" },
        { value: "leave", label: "Leave for now" },
        { value: "resign", label: "Resign and leave", tone: "red" },
      ],
    });

  it("resolves with the picked value; unknown values are ignored", async () => {
    const p = leave();
    expect(confirmSnapshot().request?.choices).toHaveLength(3);
    answerChoice("nope");
    expect(confirmSnapshot().request).not.toBeNull();
    answerChoice("resign");
    await expect(p).resolves.toBe("resign");
    expect(confirmSnapshot().request).toBeNull();
  });

  it("Esc / outside / the page changing: null", async () => {
    const p = leave();
    await answerConfirm(false);
    await expect(p).resolves.toBeNull();
    const q = leave();
    dismissConfirm();
    await expect(q).resolves.toBeNull();
  });

  it("a newer question replaces it (null)", async () => {
    const p = leave();
    const yes = askConfirm({ title: "x" });
    await expect(p).resolves.toBeNull();
    await answerConfirm(true);
    await expect(yes).resolves.toBe(true);
  });
});
