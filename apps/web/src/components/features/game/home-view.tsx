import {
  rankFor,
  roomCodeSchema,
  type RoomSettings,
  DEFAULT_SET,
  TIME_CONTROLS,
} from "@papergenerals/game";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { DoodleButton, StickyNote } from "@/components/doodle";
import type { BoardScene } from "@/game/board-scene";
import { getGuestIdentity, setGuestName } from "@/game/guest";
import { client, orpc } from "@/lib/orpc";
import { BoardView } from "./board-view";
import { QuickMatchCard } from "./quick-match";

type TimeKey = keyof typeof TIME_CONTROLS | "none";

const DEMO: [[number, number], [number, number]][] = [
  [
    [7, 2],
    [4, 2],
  ],
  [
    [7, 9],
    [6, 7],
  ],
  [
    [7, 0],
    [6, 2],
  ],
  [
    [8, 9],
    [7, 9],
  ],
  [
    [8, 0],
    [7, 0],
  ],
  [
    [1, 9],
    [2, 7],
  ],
  [
    [4, 2],
    [4, 6],
  ],
  [
    [6, 9],
    [4, 7],
  ],
];

export function HomeView({
  signedIn,
  userName,
}: {
  signedIn: boolean;
  userName: string | null;
}) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<RoomSettings["mode"]>("friendly");
  const [time, setTime] = useState<TimeKey>("10+5");
  const [allowCustom, setAllowCustom] = useState(true);
  const [hostSide, setHostSide] = useState<RoomSettings["hostSide"]>("r");
  const [joinCode, setJoinCode] = useState("");
  const [guestName, setGuestNameState] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setGuestNameState(getGuestIdentity().name);
  }, []);

  const me = useQuery({
    ...orpc.app.game.me.queryOptions(),
    enabled: signedIn,
  });

  const create = useMutation({
    mutationFn: async () => {
      const guest = getGuestIdentity();
      return client.app.game.createRoom({
        settings: {
          mode,
          timeControl: time === "none" ? null : TIME_CONTROLS[time],
          allowCustomPieces: allowCustom,
          hostSide,
        },
        guestId: guest.id,
        guestName: guest.name,
      });
    },
    onSuccess: ({ code }) => navigate({ to: "/r/$code", params: { code } }),
    onError: (e) => setError(e.message),
  });

  const join = (e: React.FormEvent) => {
    e.preventDefault();
    const code = joinCode.trim().toUpperCase().replace(/^XQ-?/, "");
    if (!roomCodeSchema.safeParse(code).success)
      return setError(
        "房间号不对哦：4～8 位字母数字（没有 0、1、I、O），例如 7K3P"
      );
    navigate({ to: "/r/$code", params: { code } });
  };

  // Autoplaying demo board
  const demoScene = useRef<BoardScene | null>(null);
  const onReady = useCallback((scene: BoardScene) => {
    demoScene.current = scene;
    void (async () => {
      const { replay } = await import("@/game/replay");
      scene.setDesigns({ r: DEFAULT_SET, b: DEFAULT_SET });
      for (;;) {
        const { game, lost } = replay([]);
        scene.setPosition(game.board, lost);
        scene.clearTrails();
        for (const [from, to] of DEMO) {
          await new Promise((r) => setTimeout(r, 1300));
          if (demoScene.current !== scene) return;
          await scene.playMove(from, to);
        }
        await new Promise((r) => setTimeout(r, 2500));
        if (demoScene.current !== scene) return;
      }
    })();
  }, []);
  useEffect(
    () => () => {
      demoScene.current = null;
    },
    []
  );

  const rating = me.data?.rating;
  const rank = rating ? rankFor(rating) : null;

  return (
    <div className="pg-surface min-h-[calc(100dvh-4rem)]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 md:px-8 lg:grid-cols-[minmax(0,460px)_1fr] lg:py-12">
        <section>
          <h1 className="pg-brush text-7xl leading-tight md:text-8xl">
            纸上<span className="text-[var(--pg-red)]">谈</span>兵
          </h1>
          <p className="pg-hand mt-1 text-2xl text-[var(--pg-muted)] md:text-3xl">
            在笔记本上，和朋友杀一盘。
          </p>

          <QuickMatchCard signedIn={signedIn} />

          <div
            className="pg-card pg-tape mt-8 p-5"
            style={{ transform: "rotate(-0.6deg)" }}
          >
            <h2 className="pg-hand text-3xl">开一个房间</h2>
            <div className="pg-hand mt-3 space-y-3 text-xl">
              <Row label="对局">
                <Choice
                  active={mode === "friendly"}
                  onClick={() => setMode("friendly")}
                >
                  友谊赛
                </Choice>
                <Choice
                  active={mode === "ranked"}
                  disabled={!signedIn}
                  onClick={() => setMode("ranked")}
                >
                  积分赛{!signedIn && "（需登录）"}
                </Choice>
              </Row>
              <Row label="计时">
                {(["5+3", "10+5", "15+10", "none"] as const).map((k) => (
                  <Choice
                    key={k}
                    active={time === k}
                    onClick={() => setTime(k)}
                  >
                    {k === "none" ? "不限时" : k}
                  </Choice>
                ))}
              </Row>
              <Row label="执子">
                <Choice
                  active={hostSide === "r"}
                  onClick={() => setHostSide("r")}
                >
                  红方先手
                </Choice>
                <Choice
                  active={hostSide === "b"}
                  onClick={() => setHostSide("b")}
                >
                  黑方
                </Choice>
                <Choice
                  active={hostSide === "random"}
                  onClick={() => setHostSide("random")}
                >
                  随机
                </Choice>
              </Row>
              <Row label="棋子">
                <Choice
                  active={allowCustom}
                  onClick={() => setAllowCustom(true)}
                >
                  允许自绘棋子
                </Choice>
                <Choice
                  active={!allowCustom}
                  onClick={() => setAllowCustom(false)}
                >
                  只用经典
                </Choice>
              </Row>
            </div>
            <DoodleButton
              block
              className="mt-5"
              loading={create.isPending}
              onClick={() => create.mutate()}
              size="lg"
              tone="yellow"
            >
              {create.isPending ? "正在铺纸…" : "创建房间并邀请朋友"}
            </DoodleButton>
          </div>

          <form onSubmit={join} className="mt-6 flex items-center gap-2">
            <input
              className="pg-input min-w-0 flex-1 uppercase"
              placeholder="输入房间号，如 7K3P"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
            />
            <DoodleButton size="sm" tone="blue" type="submit">
              加入
            </DoodleButton>
          </form>
          {error && (
            <p className="pg-hand mt-2 text-lg text-[var(--pg-red)]">{error}</p>
          )}

          <div className="mt-6 grid grid-cols-3 gap-3">
            <DoodleButton render={<Link to="/ai" />} size="sm" tone="blue">
              ⚙ 人机对战
            </DoodleButton>
            <DoodleButton
              render={<Link to="/workshop" />}
              size="sm"
              tone="green"
            >
              ✎ 棋子工坊
            </DoodleButton>
            <DoodleButton render={<Link to="/leaderboard" />} size="sm">
              ★ 排行榜
            </DoodleButton>
          </div>

          <StickyNote
            className="mt-8"
            rotate={1.5}
            tape={false}
            tone={signedIn ? "yellow" : "blue"}
          >
            {signedIn ? (
              <div className="text-xl">
                <div className="text-2xl">{userName}</div>
                {me.data ? (
                  <div className="text-[var(--pg-muted)]">
                    积分{" "}
                    <span className="pg-cute text-[var(--pg-red)]">
                      {Math.round(me.data.rating)}
                    </span>{" "}
                    · 段位「{rank?.name}」 · {me.data.wins} 胜 {me.data.losses}{" "}
                    负 {me.data.draws} 和
                  </div>
                ) : (
                  <div className="text-[var(--pg-muted)]">读取战绩中…</div>
                )}
              </div>
            ) : (
              <div className="text-xl">
                <label className="flex items-center gap-2">
                  游客昵称
                  <input
                    className="pg-input w-36 text-lg"
                    value={guestName}
                    maxLength={16}
                    onChange={(e) => setGuestNameState(e.target.value)}
                    onBlur={() => guestName.trim() && setGuestName(guestName)}
                  />
                </label>
                <p className="mt-1 text-lg text-[var(--pg-muted)]">
                  <Link to="/login" className="underline">
                    登录
                  </Link>{" "}
                  后可以打积分赛、保存棋子套装。
                </p>
              </div>
            )}
          </StickyNote>
        </section>

        <section className="relative min-h-[420px] lg:min-h-[640px]">
          <div
            className="pg-card absolute inset-0 overflow-hidden"
            style={{ transform: "rotate(0.8deg)" }}
          >
            <BoardView
              orientation="r"
              onReady={onReady}
              onSquareClick={() => undefined}
            />
          </div>
          <StickyNote
            className="absolute -top-3 right-6 z-10 text-xl"
            rotate={4}
            tape={false}
            tone="pink"
          >
            棋子都是可以自己画的哦 →
          </StickyNote>
        </section>
      </div>
    </div>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-12 text-[var(--pg-muted)]">{label}</span>
      {children}
    </div>
  );
}

function Choice({
  active,
  disabled,
  onClick,
  children,
}: {
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      className="pg-btn"
      data-size="sm"
      data-tone={active ? "primary" : undefined}
      disabled={disabled}
      onClick={onClick}
    >
      {active ? "✓ " : ""}
      {children}
    </button>
  );
}
