import {
  type AvatarConfig,
  type EndReason,
  type MoveRecord,
  other,
  type PieceType,
  ROBOT_AVATAR,
  type Side,
  variantOf,
} from "@papergenerals/game";
import { useState } from "react";
import { useIntlayer } from "react-intlayer";
import { DoodleButton } from "@/components/doodle";
import { LocalizedLink } from "@/components/i18n/localized-link";
import type { AiGameState } from "@/game/ai-game";
import { thinkingTime } from "@/game/clock";
import { useGameWords } from "@/game/game-words";
import { hasGraduated } from "@/game/learn/progress";
import { useLocalizedPath } from "@/lib/i18n";
import {
  ResultPanel,
  type ResultPlayer,
  verdictFor,
} from "../hud/result-panel";
import { useLevelText } from "./level-text";

/** The result sheet of a game against the computer. */
export function AiResult({
  game,
  outcome,
  records,
  lastPiece,
  canUndo,
  onUndo,
  onAgain,
  onSetup,
  peek,
  onPeekChange,
  me,
}: {
  me: { name: string; avatar: AvatarConfig | null };
  game: AiGameState;
  outcome: { result: "r" | "b" | "draw"; reason: EndReason };
  records: readonly MoveRecord[];
  lastPiece: { type: PieceType; side: Side } | null;
  canUndo: boolean;
  onUndo: () => void;
  onAgain: () => void;
  onSetup: () => void;
  peek: boolean;
  onPeekChange: (peek: boolean) => void;
}) {
  const verdict = verdictFor(outcome.result, game.human);
  const { result: c, computer } = useIntlayer("ai-game");
  const words = useGameWords();
  const level = useLevelText()[game.level].label;
  const tc = words.tc(game.timeControl);
  const localizedPath = useLocalizedPath();
  const url = `${location.origin}${localizedPath("/ai")}`; // client-only route
  const extra: string[] = [];
  if (game.hintsUsed) extra.push(c.hints({ count: game.hintsUsed }).value);
  if (game.undosUsed) extra.push(c.undos({ count: game.undosUsed }).value);
  // Lost (or drawn) and not through the course of this game yet: the lessons.
  const variant = variantOf(game);
  const [offerLessons] = useState(
    () => variant !== "shogi" && verdict !== "win" && !hasGraduated(variant)
  );
  return (
    <ResultPanel
      durationMs={thinkingTime(
        game.timeControl,
        game.clocks,
        game.moves.length
      )}
      players={
        {
          [game.human]: { ...me, you: true },
          [other(game.human)]: { name: computer.value, avatar: ROBOT_AVATAR },
        } as Record<Side, ResultPlayer>
      }
      extra={
        <>
          {canUndo && (
            <DoodleButton onClick={onUndo} size="sm">
              {c.undoOne}
            </DoodleButton>
          )}
          <DoodleButton onClick={onSetup} size="sm">
            {c.changeSettings}
          </DoodleButton>
          {offerLessons && (
            <DoodleButton
              data-testid="ai-result-learn"
              render={
                <LocalizedLink params={{ variant }} to="/learn/$variant" />
              }
              size="sm"
              tone="yellow"
            >
              {c.learn}
            </DoodleButton>
          )}
        </>
      }
      lastPiece={lastPiece}
      modeText={
        (variant !== "xiangqi" ? `${words.variantName(variant)} · ` : "") +
        c.mode({ level, clock: tc }).value
      }
      onPeekChange={onPeekChange}
      peek={peek}
      primary={
        <DoodleButton onClick={onAgain} size="lg" tone="red">
          {c.again}
        </DoodleButton>
      }
      reason={outcome.reason}
      reasonText={words.reason(outcome.reason, verdict)}
      records={records}
      share={{
        title: c.shareTitle.value,
        text: (verdict === "win"
          ? c.shareWin
          : verdict === "draw"
            ? c.shareDraw
            : c.shareLose)({ level }).value,
        url,
      }}
      summaryExtra={extra}
      verdict={verdict}
      viewer={game.human}
      winner={outcome.result === "draw" ? null : outcome.result}
    />
  );
}
