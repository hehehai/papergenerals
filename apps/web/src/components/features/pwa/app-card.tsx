import { useIntlayer } from "react-intlayer";
import { askConfirm, DoodleCard } from "@/components/doodle";
import { clearCachesAndReload } from "@/pwa/register";
import { APP_VERSION } from "@/pwa/version";
import { cn } from "@/lib/utils";
import { InstallButton } from "./install-button";

/**
 * About page: install the app, what works offline, the build's version and
 * 「清除缓存并重新载入」 (when something looks stuck after an update).
 */
export function AppCard({ className }: { className?: string }) {
  const { about: c } = useIntlayer("pwa");
  return (
    <DoodleCard
      className={cn("px-6 py-6 sm:px-8", className)}
      data-testid="app-card"
      rotate={0.4}
      seed="about-app"
      tape="top-right"
      tone="white"
    >
      <h2 className="font-hand text-[2rem] leading-tight">{c.title}</h2>
      <AppInfo />
    </DoodleCard>
  );
}

/** The card's contents (account settings shows them in its own panel). */
export function AppInfo() {
  const { about: c } = useIntlayer("pwa");
  const clear = async () => {
    const ok = await askConfirm({
      title: c.clearTitle.value,
      description: c.clearText.value,
      confirmText: c.clearYes.value,
      tone: "danger",
    });
    if (ok) await clearCachesAndReload();
  };
  return (
    <>
      <p className="mt-2 font-read text-[1rem] text-ink-soft leading-relaxed">
        {c.offline}
      </p>
      <InstallButton className="mt-4" />
      <div className="mt-5 flex flex-wrap items-baseline gap-x-5 gap-y-1">
        <span
          className="font-hand text-[1.2rem] text-pencil"
          data-testid="app-version"
        >
          {c.version({ version: APP_VERSION })}
        </span>
        <button
          className="dd-focus font-hand text-[1.1rem] text-faint underline decoration-dashed underline-offset-4 hover:text-ink"
          data-testid="clear-cache"
          onClick={() => void clear()}
          type="button"
        >
          {c.clear}
        </button>
      </div>
    </>
  );
}
