import { site } from "@papergenerals/common";
import { useLocale } from "react-intlayer";
import Logo from "@/components/shared/logo";

/**
 * Hand-written wordmark: 兵 piece + 纸上谈兵 in brush script (English pages:
 * "Paper Generals" in the English brush font).
 */
export function SiteWordmark({ className }: { className?: string }) {
  const { locale } = useLocale();
  return (
    <span className={className}>
      <Logo
        title={locale === "zh" ? site.nameZh : site.name}
        className="size-9 shrink-0 -rotate-6 transition-transform group-hover:rotate-6 motion-reduce:transition-none"
      />
      {locale !== "zh" ? (
        <span
          className="whitespace-nowrap font-brush text-[1.25rem] leading-none sm:text-[1.625rem]"
          style={{ fontFamily: '"Caveat Brush", var(--dd-font-brush)' }}
        >
          Paper <span className="text-crayon-red">G</span>enerals
        </span>
      ) : (
        <span className="whitespace-nowrap font-brush text-[1.75rem] leading-none tracking-wide">
          纸上<span className="text-crayon-red">谈</span>兵
        </span>
      )}
    </span>
  );
}
