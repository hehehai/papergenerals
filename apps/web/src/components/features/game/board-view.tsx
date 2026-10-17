import type { Side, Square } from "@papergenerals/game";
import { useEffect, useRef, useState } from "react";
import type { BoardScene } from "@/game/board-scene";
import { loadGameFonts } from "@/game/art";
import { cn } from "@/lib/utils";

interface BoardViewProps {
  orientation: Side;
  onReady: (scene: BoardScene) => void;
  onSquareClick: (square: Square) => void;
  className?: string;
}

/** Mounts the Three.js board (client only, lazy-loaded). */
export function BoardView({
  orientation,
  onReady,
  onSquareClick,
  className,
}: BoardViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<BoardScene | null>(null);
  const clickRef = useRef(onSquareClick);
  clickRef.current = onSquareClick;
  const readyRef = useRef(onReady);
  readyRef.current = onReady;
  // The scene loads asynchronously: use the orientation current at that time.
  const orientationRef = useRef(orientation);
  orientationRef.current = orientation;
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await loadGameFonts();
        const { BoardScene } = await import("@/game/board-scene");
        if (cancelled || !containerRef.current) return;
        const scene = new BoardScene(containerRef.current, {
          orientation: orientationRef.current,
          onSquareClick: (sq) => clickRef.current(sq),
        });
        sceneRef.current = scene;
        setLoading(false);
        readyRef.current(scene);
      } catch (error) {
        console.error(error);
        setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
    // The scene is created once; orientation changes are applied below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    sceneRef.current?.setOrientation(orientation);
  }, [orientation]);

  return (
    <div className={cn("relative h-full w-full overflow-hidden", className)}>
      <div ref={containerRef} className="absolute inset-0" />
      {loading && !failed && (
        <div className="pg-hand absolute inset-0 grid place-items-center text-3xl text-[var(--pg-muted)]">
          正在削铅笔…
        </div>
      )}
      {failed && (
        <div className="pg-hand absolute inset-0 grid place-items-center p-6 text-center text-2xl">
          这台设备画不出 3D 棋盘（需要 WebGL）。
        </div>
      )}
    </div>
  );
}
