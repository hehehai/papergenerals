import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export function NotFoundPage() {
  return (
    <div className="flex min-h-[70svh] w-full flex-col items-center justify-center px-4 py-16 text-center">
      <img
        alt="纸上谈兵"
        className="mb-5 size-12"
        height={48}
        src="/images/logo.svg"
        width={48}
      />
      <p className="font-medium text-brand text-sm tabular-nums tracking-[0.2em]">
        404
      </p>
      <h1 className="mt-2 text-balance font-medium text-3xl tracking-tight">
        这步棋走丢了
      </h1>
      <p className="mt-3 max-w-sm text-pretty text-muted-foreground text-sm">
        你要找的页面不存在，可能已被移走，或者链接写错了。
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button
          className="rounded-full"
          nativeButton={false}
          render={<Link to="/" />}
        >
          回到首页
        </Button>
        <Button
          className="rounded-full"
          nativeButton={false}
          render={<Link to="/leaderboard" />}
          variant="outline"
        >
          看看排行榜
        </Button>
      </div>
    </div>
  );
}
