import Logo from "@/components/shared/logo";

/** Hand-written wordmark: 兵 piece + 纸上谈兵 in brush script. */
export function SiteWordmark({ className }: { className?: string }) {
  return (
    <span className={className}>
      <Logo className="size-9 shrink-0 -rotate-6 transition-transform group-hover:rotate-6 motion-reduce:transition-none" />
      <span className="whitespace-nowrap font-brush text-[1.75rem] leading-none tracking-wide">
        纸上<span className="text-crayon-red">谈</span>兵
      </span>
    </span>
  );
}
