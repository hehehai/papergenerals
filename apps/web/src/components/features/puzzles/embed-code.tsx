/**
 * 「把每日一题放到你的网站」: the iframe code of the 每日一题 widget
 * (lib/embed.ts) to copy, one block per game. On /puzzles and /press.
 */
import { useState } from "react";
import { useIntlayer, useLocale } from "react-intlayer";
import { embedCode, type EmbedVariant } from "@/lib/embed";
import { toLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { ISLAND_BUTTON } from "../content/board-island";
import { H4, PROSE_SM } from "../content/typography";

/** A block of text to copy (code, a link) with its 「复制」 button. */
export function CopyBlock({
  label,
  text,
  testId,
  prose = false,
}: {
  label: string;
  text: string;
  testId?: string;
  /** Words to copy (a description), not code: the reading face. */
  prose?: boolean;
}) {
  const c = useIntlayer("puzzles-page").embed;
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // no clipboard (http, old browser): the text can still be selected
    }
  };
  return (
    <div className="mt-4">
      <div className="flex items-center justify-between gap-3">
        <p className={H4}>{label}</p>
        <button
          className={cn(ISLAND_BUTTON, "h-9 text-[1rem]")}
          onClick={() => void copy()}
          type="button"
        >
          {copied ? `✓ ${c.copied.value}` : prose ? c.copyText : c.copy}
        </button>
      </div>
      {prose ? (
        <p
          className={cn(
            "mt-2 whitespace-pre-line rounded-sm border-[1.5px] border-[rgb(47_43_58/0.35)] border-dashed bg-white/80 px-4 py-3",
            PROSE_SM
          )}
          data-testid={testId}
        >
          {text}
        </p>
      ) : (
        <pre
          className="mt-2 overflow-x-auto whitespace-pre-wrap break-all rounded-sm border-[1.5px] border-[rgb(47_43_58/0.35)] border-dashed bg-white/80 px-4 py-3 font-mono text-[0.9rem] text-ink leading-relaxed"
          data-testid={testId}
        >
          <code>{text}</code>
        </pre>
      )}
    </div>
  );
}

/** The iframe code of both games' widgets, in the page's language. */
export function EmbedCode({
  variants = ["chess", "xiangqi"],
}: {
  variants?: readonly EmbedVariant[];
}) {
  const c = useIntlayer("puzzles-page").embed;
  const locale = toLocale(useLocale().locale);
  return (
    <>
      {variants.map((v) => (
        <CopyBlock
          key={v}
          label={c.code[v].value}
          testId={`embed-code-${v}`}
          text={embedCode(v, locale, c.iframeTitle[v].value, c.credit.value)}
        />
      ))}
    </>
  );
}
