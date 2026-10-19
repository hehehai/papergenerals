import { useIntlayer } from "react-intlayer";
import { Flower, Grass, Heart, Star, Sun, Whale } from "@/components/doodle";
import { LocaleSwitcher } from "@/components/i18n/locale-switcher";
import { LocalizedLink } from "@/components/i18n/localized-link";

/**
 * Auth pages: a taped paper card in the middle of the notebook page with a
 * few doodles around it (sun top-right, whale bottom-left).
 */
export const AuthLayout = ({ children }: React.PropsWithChildren) => {
  const c = useIntlayer("auth");
  return (
    <div className="relative isolate min-h-dvh w-full overflow-hidden">
      <Decorations />
      <main className="flex min-h-dvh w-full flex-col px-4 py-4">
        <header className="flex shrink-0 items-center justify-between gap-4">
          <LocalizedLink
            className="dd-focus inline-flex items-center gap-1.5 px-2 py-1 font-cute text-pencil text-xl transition-colors hover:text-ink"
            to="/"
          >
            <span aria-hidden="true">←</span> {c.back}
          </LocalizedLink>
          {/* Sits left of the sun doodle on phones. */}
          <LocaleSwitcher className="mr-16 sm:mr-[calc(8%+7.5rem)]" />
        </header>
        <div className="flex grow items-start justify-center pt-6 pb-24 sm:items-center sm:pt-4 sm:pb-16">
          {children}
        </div>
      </main>
    </div>
  );
};

function Decorations() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10"
    >
      <Sun
        animate="spin"
        className="absolute top-3 right-3 w-16 sm:top-10 sm:right-[8%] sm:w-28"
      />
      <Star
        className="absolute top-[22%] left-[12%] hidden w-7 -rotate-12 md:block"
        color="blue"
      />
      <Heart className="absolute top-[30%] right-[14%] hidden w-7 rotate-12 md:block" />
      <Whale
        animate="bob"
        className="absolute bottom-4 left-2 w-28 sm:bottom-10 sm:left-[7%] sm:w-44"
      />
      <Grass className="absolute right-[10%] bottom-6 hidden w-12 sm:block" />
      <Flower
        className="absolute right-[7%] bottom-8 hidden w-9 sm:block"
        color="blue"
      />
    </div>
  );
}
