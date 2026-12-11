import { site } from "@papergenerals/common";
import { useLocale } from "react-intlayer";
import Logo from "@/components/shared/logo";

/**
 * Hand-written wordmark: 兵 piece + 纸上谈兵 / 紙の上の将軍 / Paper Generals
 * in each language's brush font.
 */
export function SiteWordmark({ className }: { className?: string }) {
  const { locale } = useLocale();
  const title =
    locale === "zh" ? site.nameZh : locale === "ja" ? site.nameJa : site.name;
  return (
    <span className={className}>
      <Logo
        title={title}
        className="size-9 shrink-0 -rotate-6 transition-transform group-hover:rotate-6 motion-reduce:transition-none"
      />
      {locale === "zh" ? (
        <span className="whitespace-nowrap font-brush text-[1.75rem] leading-none tracking-wide">
          纸上<span className="text-crayon-red">谈</span>兵
        </span>
      ) : locale === "ja" ? (
        <span className="whitespace-nowrap font-brush text-[1.15rem] leading-none tracking-[0.02em] sm:text-[1.35rem]">
          {site.nameJa.slice(0, 4)}
          <span className="text-crayon-red">{site.nameJa.slice(4, 5)}</span>
          {site.nameJa.slice(5)}
        </span>
      ) : (
        <span
          className="whitespace-nowrap font-brush text-[1.25rem] leading-none sm:text-[1.625rem]"
          style={{ fontFamily: '"Caveat Brush", var(--dd-font-brush)' }}
        >
          Paper <span className="text-crayon-red">G</span>enerals
        </span>
      )}
    </span>
  );
}
