import type { ReactNode } from "react";
import { useIntlayer } from "react-intlayer";
import {
  DoodleCard,
  PaperPlane,
  StickyNote,
  Underline,
} from "@/components/doodle";
import {
  LocalizedLink,
  type LocalizedLinkProps,
} from "@/components/i18n/localized-link";
import { cn } from "@/lib/utils";
import { OfflineNotice } from "@/components/features/pwa/lazy";

/** Taped paper sheet used by every auth page (mockup 01 登录 / 注册 card). */
export function AuthCard({
  title,
  description,
  footer,
  className,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <DoodleCard
      className={cn("w-full max-w-[27rem] px-5 pt-8 pb-6 sm:px-8", className)}
      rotate={0.8}
      tape
      tone="white"
    >
      <header className="mb-6">
        <h1 className="font-hand text-[2.5rem] text-ink leading-tight sm:text-[2.75rem]">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 text-pretty font-read text-[0.95rem] text-pencil-muted leading-relaxed">
            {description}
          </p>
        )}
      </header>
      {/* Signing in / up needs the network: say so before the form fails. */}
      <OfflineNotice className="mb-5" what="signIn" />
      {children}
      {footer && (
        <footer className="mt-6 space-y-1.5 border-ink/15 border-t-2 border-dashed pt-4 font-cute text-[0.9375rem] text-pencil-muted">
          {footer}
        </footer>
      )}
    </DoodleCard>
  );
}

/** Inline text link inside auth cards (去注册 / 忘记密码？…). */
export function AuthLink({
  className,
  ...props
}: LocalizedLinkProps & { className?: string; children?: ReactNode }) {
  return (
    <LocalizedLink
      className={cn(
        "dd-focus text-ink underline decoration-2 decoration-crayon-blue/50 underline-offset-4 transition-colors hover:decoration-crayon-blue",
        className
      )}
      {...props}
    />
  );
}

/** 「先当游客玩一盘 →」 — back to the lobby without an account. */
export function GuestLink({ className }: { className?: string }) {
  const c = useIntlayer("auth");
  return (
    <p className={cn("text-center", className)}>
      <LocalizedLink
        className="dd-focus inline-block px-1 font-cute text-[1.3rem] text-crayon-blue-line transition-transform hover:-rotate-1"
        to="/"
      >
        <Underline color="#4357b8" single>
          {c.guest}
        </Underline>
      </LocalizedLink>
    </p>
  );
}

/** Little sticky note with a paper plane: 「去邮箱看看吧」. */
export function MailNote({ children }: { children?: ReactNode }) {
  const c = useIntlayer("auth");
  return (
    <div className="mb-6 flex justify-center">
      <StickyNote
        className="flex items-center gap-3 text-[1.6rem]"
        rotate={-3}
        tone="blue"
      >
        <PaperPlane className="w-12" />
        {children ?? c.checkMail}
      </StickyNote>
    </div>
  );
}

/** Green sticky note for finished flows (验证通过 / 改好啦). */
export function DoneNote({ children }: { children: ReactNode }) {
  return (
    <div className="mb-6 flex justify-center">
      <StickyNote className="text-[1.75rem]" rotate={-3} tone="green">
        {children}
      </StickyNote>
    </div>
  );
}
