import type { CurrentGame, FinishedGame } from "@papergenerals/game";
import { describe, expect, it, vi } from "vite-plus/test";
import { gameInProgress, myGames } from "../my-game";

const game = { code: "ABCD", ply: 12 } as CurrentGame;
const last = { code: "WXYZ", outcome: "loss" } as FinishedGame;

describe("myGames (G1)", () => {
  it("no game: only the unseen result", async () => {
    const r = await myGames({
      current: async () => ({ playing: null, last }),
      clear: vi.fn(),
      gameFor: vi.fn(),
    });
    expect(r).toEqual({ playing: null, last });
  });

  it("a game on: its room's view", async () => {
    const r = await myGames({
      current: async () => ({ playing: "ABCD", last: null }),
      clear: vi.fn(),
      gameFor: async () => game,
    });
    expect(r).toEqual({ playing: game, last: null });
  });

  it("the room no longer has it: cleared on the way", async () => {
    const clear = vi.fn(async () => {});
    const r = await myGames({
      current: async () => ({ playing: "ABCD", last }),
      clear,
      gameFor: async () => null,
    });
    expect(clear).toHaveBeenCalledWith("ABCD");
    expect(r).toEqual({ playing: null, last });
  });

  it("errors: nothing to say (fails quiet)", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const r = await myGames({
      current: async () => {
        throw new Error("down");
      },
      clear: vi.fn(),
      gameFor: vi.fn(),
    });
    expect(r).toEqual({ playing: null, last: null });
    warn.mockRestore();
  });
});

describe("gameInProgress: createRoom refused while playing (G1)", () => {
  it("a game on: its room (the router answers game_in_progress)", async () => {
    expect(
      await gameInProgress(async () => ({ playing: "ABCD", last: null }))
    ).toBe("ABCD");
  });

  it("no game: null", async () => {
    expect(await gameInProgress(async () => ({ playing: null }))).toBeNull();
  });

  it("PlayerRooms unreachable: fails open", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(
      await gameInProgress(async () => {
        throw new Error("down");
      })
    ).toBeNull();
    warn.mockRestore();
  });
});
