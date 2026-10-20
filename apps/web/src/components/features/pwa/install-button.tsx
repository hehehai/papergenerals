import { useIntlayer } from "react-intlayer";
import { toast } from "sonner";
import { askConfirm, DoodleButton } from "@/components/doodle";
import type { DoodleButtonSize } from "@/components/doodle";
import { promptInstall } from "@/pwa/install";
import { cn } from "@/lib/utils";
import { useInstallMode } from "./use-pwa";

/**
 * 「安装到桌面 / 添加到主屏幕」: the browser's install dialog (Chrome, Edge,
 * Android) or, on iPhone / iPad, a little guide to Safari's 「分享 → 添加到
 * 主屏幕」. Renders nothing when already installed or not possible.
 */
export function InstallButton({
  variant = "button",
  size = "md",
  className,
  withHint = false,
}: {
  /** button: a pencil button · link: a handwritten underlined line (home page). */
  variant?: "button" | "link";
  size?: DoodleButtonSize;
  className?: string;
  withHint?: boolean;
}) {
  const { install: c } = useIntlayer("pwa");
  const mode = useInstallMode();
  if (mode === "installed" || mode === "unsupported") return null;
  const label = mode === "ios" ? c.buttonPhone : c.button;
  const onClick = async () => {
    if (mode === "ios") {
      await askConfirm({
        title: c.ios.title.value,
        description: <IosSteps />,
        confirmText: c.ios.ok.value,
        onlyConfirm: true,
        icon: (
          <img
            alt=""
            className="mt-0.5 size-12 shrink-0 rounded-[12px] shadow-paper"
            height={48}
            src="/icons/apple-touch-icon.png"
            width={48}
          />
        ),
      });
      return;
    }
    const outcome = await promptInstall();
    if (outcome === "accepted") toast.success(c.done.value);
  };
  if (variant === "link")
    return (
      <button
        className={cn(
          "dd-focus group flex items-center gap-2 text-left font-hand text-[1.35rem] text-ink-soft hover:text-ink",
          className
        )}
        data-install={mode}
        data-testid="install-button"
        onClick={() => void onClick()}
        type="button"
      >
        <InstallMark className="size-7 shrink-0" />
        <span className="flex min-w-0 flex-col">
          <span className="underline decoration-crayon-blue decoration-dashed underline-offset-4">
            {label}
          </span>
          {withHint && (
            <span className="text-[1rem] text-faint leading-snug">
              {c.hint}
            </span>
          )}
        </span>
      </button>
    );
  return (
    <div className={cn("flex flex-col items-start gap-1", className)}>
      <DoodleButton
        data-install={mode}
        data-testid="install-button"
        icon={<InstallMark />}
        onClick={() => void onClick()}
        size={size}
        tone="blue"
      >
        {label}
      </DoodleButton>
      {withHint && (
        <p className="font-hand text-[1.1rem] text-pencil">{c.hint}</p>
      )}
    </div>
  );
}

function IosSteps() {
  const { install: c } = useIntlayer("pwa");
  return (
    <ol className="mt-1 grid gap-2.5" data-testid="ios-install-steps">
      <IosStep n={1} icon={<ShareMark />}>
        {c.ios.step1}
      </IosStep>
      <IosStep n={2} icon={<AddMark />}>
        {c.ios.step2}
      </IosStep>
      <IosStep
        n={3}
        icon={<span className="font-cute text-crayon-blue">✓</span>}
      >
        {c.ios.step3}
      </IosStep>
    </ol>
  );
}

function IosStep({
  n,
  icon,
  children,
}: {
  n: number;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-center gap-2.5">
      <span className="grid size-7 shrink-0 place-items-center rounded-full border-2 border-ink font-cute text-[0.95rem] text-ink">
        {n}
      </span>
      <span className="grid size-8 shrink-0 place-items-center rounded-[8px] border-[1.5px] border-[rgb(47_43_58/0.3)] bg-paper-white text-[1.2rem]">
        {icon}
      </span>
      <span className="min-w-0 flex-1">{children}</span>
    </li>
  );
}

/** Safari's share icon: a box with an arrow going up. */
function ShareMark() {
  return (
    <svg
      aria-hidden="true"
      className="size-5 text-crayon-blue"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <path d="M8 9.5H6.5a1.5 1.5 0 0 0-1.5 1.5v8a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-8a1.5 1.5 0 0 0-1.5-1.5H16" />
      <path d="M12 14.5V3.2M8.4 6.6 12 3l3.6 3.6" />
    </svg>
  );
}

/** 「添加到主屏幕」: a square with a plus. */
function AddMark() {
  return (
    <svg
      aria-hidden="true"
      className="size-5 text-crayon-blue"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <rect height="16" rx="3.5" width="16" x="4" y="4" />
      <path d="M12 8.5v7M8.5 12h7" />
    </svg>
  );
}

/** A phone with a paper disc on its screen and an arrow into it. */
function InstallMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 32 32"
    >
      <rect
        fill="#fffdf6"
        height="26"
        rx="4"
        stroke="#232b6e"
        strokeWidth="2.2"
        width="16"
        x="8"
        y="3"
      />
      <circle
        cx="16"
        cy="13"
        fill="#fde6d4"
        r="4.6"
        stroke="#d9432b"
        strokeWidth="1.8"
      />
      <path
        d="M16 19.5v5M13.6 22.4 16 24.8l2.4-2.4"
        stroke="#3c4fae"
        strokeWidth="2"
      />
    </svg>
  );
}
