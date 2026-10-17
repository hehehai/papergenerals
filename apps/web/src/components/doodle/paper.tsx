import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@/lib/utils";

export type PaperVariant = "grid" | "ruled" | "plain";

export interface PaperPageProps extends useRender.ComponentProps<"div"> {
  /** grid = 方格纸 (default site background), ruled = 横线笔记本 with red margin. */
  variant?: PaperVariant;
}

/**
 * A section painted as notebook paper. The whole site body already gets the
 * grid sheet (body.pg-paper-theme.paper-grid); use this for a page or block that
 * should be ruled instead, e.g. <PaperPage variant="ruled" className="min-h-dvh">.
 */
export function PaperPage({
  variant = "grid",
  render,
  className,
  ...rest
}: PaperPageProps) {
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(
      { className: cn(`paper-${variant}`, className) },
      rest
    ),
  });
}

/** Fixed paper grain + vignette overlay, rendered once by the root layout. */
export function PaperOverlay() {
  return (
    <>
      <div aria-hidden="true" className="paper-vignette" />
      <div aria-hidden="true" className="paper-grain" />
    </>
  );
}
