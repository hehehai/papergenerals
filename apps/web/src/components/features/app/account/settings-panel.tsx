import type { ReactNode } from "react";
import { DoodleCard, Underline } from "@/components/doodle";
import { cn } from "@/lib/utils";

/** One section of the account area: a paper card with a handwritten title. */
export function SettingsPanel({
  children,
  title,
  description,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <DoodleCard
      className={cn("px-5 py-6 md:px-7 md:py-7", className)}
      render={<section />}
    >
      <header className="mb-5">
        <h2 className="font-hand text-[2rem] text-ink leading-tight">
          <Underline color="#4357b8" single>
            {title}
          </Underline>
        </h2>
        {description && (
          <p className="mt-1 font-read text-pencil-muted text-sm">
            {description}
          </p>
        )}
      </header>
      <div className="min-w-0">{children}</div>
    </DoodleCard>
  );
}

/** Page heading for account pages (eyebrow note, brush title, short intro). */
export function AccountPageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && (
          <p className="-rotate-1 font-hand text-crayon-red text-xl">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-1 text-balance font-brush text-[2.5rem] text-ink leading-tight md:text-5xl">
          {title}
        </h1>
        {description && (
          <p className="mt-2 font-read text-pencil-muted text-[0.95rem]">
            {description}
          </p>
        )}
      </div>
      {action}
    </header>
  );
}

/**
 * A row inside a panel (邮箱 / 密码 / 登录设备…): text on the left, actions
 * on the right, dashed pencil line between rows.
 */
export function PanelRow({
  title,
  description,
  media,
  actions,
}: {
  title: ReactNode;
  description?: ReactNode;
  media?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-ink/15 border-b-2 border-dashed py-3.5 first:pt-1 last:border-b-0 last:pb-1">
      {media}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 font-cute text-[1.0625rem] text-ink">
          {title}
        </div>
        {description && (
          <div className="mt-0.5 break-words font-read text-pencil-muted text-sm">
            {description}
          </div>
        )}
      </div>
      {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
    </div>
  );
}

/** Small handwritten sub-heading inside a panel. */
export function PanelHeading({
  children,
  description,
}: {
  children: ReactNode;
  description?: ReactNode;
}) {
  return (
    <div className="mb-3">
      <h3 className="font-cute text-ink text-xl">{children}</h3>
      {description && (
        <p className="mt-0.5 font-read text-pencil-muted text-sm">
          {description}
        </p>
      )}
    </div>
  );
}
