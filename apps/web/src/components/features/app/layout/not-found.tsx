import { Link } from "@tanstack/react-router";
import {
  Cloud,
  DoodleButton,
  Grass,
  Mushroom,
  StickyNote,
} from "@/components/doodle";
import { PieceCharacter } from "@/components/features/game/piece-character";

/** 404: a lost mushroom soldier on notebook paper. */
export function NotFoundPage() {
  return (
    <div className="relative flex min-h-[70svh] w-full flex-col items-center justify-center overflow-hidden px-4 py-16 text-center">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Cloud className="absolute top-10 left-[8%] w-24 sm:w-32" />
        <Cloud className="absolute top-24 right-[10%] hidden w-20 sm:block" />
      </div>

      <div className="relative">
        <p className="font-cute text-[clamp(5rem,24vw,8rem)] text-crayon-red leading-none tracking-[0.12em]">
          4<span className="text-faint">0</span>4
        </p>
        <div className="relative mx-auto -mt-4 flex w-fit items-end">
          <span
            aria-hidden="true"
            className="dd-anim-bob absolute -top-4 -left-8 font-hand text-5xl text-pencil"
          >
            ?
          </span>
          <span
            aria-hidden="true"
            className="dd-anim-bob absolute -top-10 -right-6 rotate-12 font-hand text-4xl text-faint"
            style={{ animationDelay: "-1.2s" }}
          >
            ?
          </span>
          <PieceCharacter
            className="-rotate-6"
            label="迷路的小兵"
            side="r"
            size={150}
            type="P"
          />
          <StickyNote
            aria-hidden="true"
            className="absolute -right-24 bottom-6 px-3 py-1 text-lg sm:-right-28"
            rotate={6}
            tape={false}
            tone="blue"
          >
            这是哪儿…
          </StickyNote>
        </div>
        <div aria-hidden="true" className="-mt-3 flex justify-center gap-1">
          <Grass className="w-10" />
          <Mushroom className="w-8" />
          <Grass className="w-8" />
        </div>
      </div>

      <h1 className="mt-6 text-balance font-brush text-5xl">这步棋走丢了</h1>
      <p className="mt-3 max-w-sm text-pretty font-hand text-2xl text-pencil">
        小兵过了河就回不了头——你要找的页面也不在这儿，可能被移走了，或者链接写错了。
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <DoodleButton render={<Link to="/" />} size="lg" tone="red">
          回首页
        </DoodleButton>
        <DoodleButton render={<Link to="/ai" />} size="lg">
          和电脑下一盘
        </DoodleButton>
      </div>
    </div>
  );
}
