import { VARIANTS, type Variant } from "@papergenerals/game";
import { useEffect, useState } from "react";
import { useIntlayer } from "react-intlayer";
import { toast } from "sonner";
import {
  DoodleButton,
  DoodleCard,
  DoodleDivider,
  DoodleInput,
  DoodleLoader,
  PgAvatar,
  Underline,
} from "@/components/doodle";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { useMyAvatar } from "@/game/avatar/use-my-avatar";
import { useGameWords } from "@/game/game-words";
import { getGuestIdentity, setGuestName } from "@/game/guest";
import { authClient } from "@/lib/auth-client";
import { useAuthErrors } from "@/lib/auth-errors";
import { useLocalizedPath } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { VariantIcon } from "../common/variant-ui";

export interface MyStats {
  wins: number;
  losses: number;
  draws: number;
}

/** 战绩 per 棋种 (`app.game.me({ variant })`); undefined while loading. */
export type MyStatsByVariant = Record<Variant, MyStats | undefined>;

/** Bottom-left player card (mockup 01): avatar, name and 战绩. */
export function PlayerCard({
  name,
  stats,
  className,
}: {
  name: string;
  /** From `app.game.me({ variant })`, per variant. */
  stats: MyStatsByVariant;
  className?: string;
}) {
  const { player: c } = useIntlayer("home");
  const words = useGameWords();
  const loaded = VARIANTS.every((v) => stats[v]);
  const totalOf = (s: MyStats | undefined) =>
    s ? s.wins + s.losses + s.draws : 0;
  const total = VARIANTS.reduce((n, v) => n + totalOf(stats[v]), 0);
  const { avatar } = useMyAvatar();
  return (
    <DoodleCard
      className={cn("px-4 py-3.5", className)}
      data-testid="player-card"
      seed="home-player"
      strokeWidth={1.8}
      tone="white"
    >
      <div className="flex items-center gap-3.5">
        <LocalizedLink
          aria-label={c.changeAvatar.value}
          className="dd-focus shrink-0 rounded-full transition-transform hover:-rotate-3"
          title={c.changeAvatar.value}
          to="/account/avatar"
        >
          <PgAvatar config={avatar} size={66} />
        </LocalizedLink>
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-baseline gap-2">
            <span className="truncate text-2xl">{name}</span>
            <LocalizedLink
              className="shrink-0 font-hand text-base text-crayon-blue hover:underline"
              data-testid="change-avatar"
              to="/account/avatar"
            >
              {c.changeAvatarLink}
            </LocalizedLink>
          </div>
          {loaded ? (
            total > 0 ? (
              <div className="text-lg leading-snug" data-testid="player-stats">
                {VARIANTS.map((v) => {
                  const st = stats[v]!;
                  const n = totalOf(st);
                  return (
                    <div
                      className="flex flex-wrap items-baseline gap-x-1.5"
                      data-variant={v}
                      key={v}
                    >
                      <span className="inline-flex items-center gap-1 self-center font-hand text-base text-pencil">
                        <VariantIcon variant={v} />
                        {words.variantName(v)}
                      </span>
                      {n > 0 ? (
                        <>
                          <span>
                            <span className="text-crayon-red">{st.wins}</span>{" "}
                            {c.wins} ·{" "}
                            <span className="text-crayon-blue">
                              {st.losses}
                            </span>{" "}
                            {c.losses} · {st.draws} {c.draws}
                          </span>
                          <span className="font-hand text-base text-faint">
                            {c.total(n)}
                          </span>
                        </>
                      ) : (
                        <span className="font-hand text-base text-faint">
                          {c.none}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="font-hand text-lg text-pencil">{c.noGames}</div>
            )
          ) : (
            <DoodleLoader className="text-lg" label={c.loading.value} />
          )}
        </div>
      </div>
    </DoodleCard>
  );
}

/** Guest version: editable nickname + a nudge to sign in to keep 战绩. */
export function GuestCard({ className }: { className?: string }) {
  const { guest: c } = useIntlayer("home");
  const [name, setName] = useState("");
  const [blocked, setBlocked] = useState(false);
  const { avatar } = useMyAvatar();
  useEffect(() => {
    setName(getGuestIdentity().name);
  }, []);
  // 内容安全: a name with a listed word or contact details is not kept
  // (the built-in lists, loaded on the first edit; the room API checks too).
  const save = async () => {
    const clean = name.trim();
    if (!clean) return;
    const { builtinFilter } = await import("@papergenerals/common/moderation");
    const ok = builtinFilter().check(clean).clean;
    setBlocked(!ok);
    if (ok) setGuestName(clean);
  };
  return (
    <DoodleCard
      className={cn("px-4 py-3.5", className)}
      data-testid="player-card"
      seed="home-guest"
      strokeWidth={1.8}
      tone="white"
    >
      <div className="flex items-center gap-3.5">
        <PgAvatar config={avatar} size={66} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-lg">
            <span className="shrink-0">{c.label}</span>
            <DoodleInput
              aria-label={c.nickname.value}
              className="min-w-0"
              frameClassName="min-w-0 flex-1"
              maxLength={16}
              aria-invalid={blocked || undefined}
              onBlur={() => void save()}
              onChange={(e) => {
                setName(e.target.value);
                setBlocked(false);
              }}
              size="sm"
              value={name}
            />
          </div>
          {blocked ? (
            <p
              className="mt-1 font-hand text-base text-crayon-red leading-snug"
              data-testid="guest-name-blocked"
              role="alert"
            >
              {c.nameBlocked}
            </p>
          ) : (
            <p className="mt-1 font-hand text-base text-pencil leading-snug">
              {c.saveRecord}
            </p>
          )}
        </div>
        <DoodleButton
          render={<LocalizedLink to="/signin" />}
          seed="home-guest-login"
          size="sm"
          tone="red"
        >
          {c.signIn}
        </DoodleButton>
      </div>
    </DoodleCard>
  );
}

function MailIcon() {
  return (
    <svg fill="none" viewBox="0 0 40 40">
      <path
        d="M5 10.5 Q5 8 7.5 8 L32.5 8 Q35 8 35 10.5 L35 29.5 Q35 32 32.5 32 L7.5 32 Q5 32 5 29.5 Z"
        fill="#fde68f"
        stroke="#5a4a20"
        strokeLinejoin="round"
        strokeWidth="2"
      />
      <path
        d="M6 10 L20 21 L34 10"
        stroke="#5a4a20"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 256 262">
      <path
        d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622l38.755 30.023l2.685.268c24.659-22.774 38.875-56.282 38.875-96.027"
        fill="#4285F4"
      />
      <path
        d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055c-34.523 0-63.824-22.773-74.269-54.25l-1.531.13l-40.298 31.187l-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1"
        fill="#34A853"
      />
      <path
        d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82c0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602z"
        fill="#FBBC05"
      />
      <path
        d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0C79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251"
        fill="#EB4335"
      />
    </svg>
  );
}

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24">
      <path
        d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5c.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34c-.46-1.16-1.11-1.47-1.11-1.47c-.91-.62.07-.6.07-.6c1 .07 1.53 1.03 1.53 1.03c.87 1.52 2.34 1.07 2.91.83c.09-.65.35-1.09.63-1.34c-2.22-.25-4.55-1.11-4.55-4.92c0-1.11.38-2 1.03-2.71c-.1-.25-.45-1.29.1-2.64c0 0 .84-.27 2.75 1.02c.79-.22 1.65-.33 2.5-.33s1.71.11 2.5.33c1.91-1.29 2.75-1.02 2.75-1.02c.55 1.35.2 2.39.1 2.64c.65.71 1.03 1.6 1.03 2.71c0 3.82-2.34 4.66-4.57 4.91c.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2"
        fill="#2f2b3a"
      />
    </svg>
  );
}

/**
 * 登录 / 注册 card for guests (mockup 01, right). Uses the same sign-in
 * methods as /signin: email (link), Google and GitHub (better-auth social).
 */
export function LoginCard({
  onPlayAsGuest,
  className,
}: {
  onPlayAsGuest: () => void;
  className?: string;
}) {
  const { login: c } = useIntlayer("home");
  const { authError, thrownError } = useAuthErrors();
  const localizedPath = useLocalizedPath();
  const [pending, setPending] = useState<"google" | "github" | null>(null);

  const social = async (provider: "google" | "github") => {
    const label = provider === "google" ? "Google" : "GitHub";
    setPending(provider);
    try {
      const { error } = await authClient.signIn.social({
        provider,
        callbackURL: localizedPath("/"),
      });
      if (error) {
        toast.error(authError(error, c.failed({ provider: label }).value));
        setPending(null);
      }
      // On success the browser is redirected; keep the spinner.
    } catch (err) {
      toast.error(thrownError(err, c.failed({ provider: label }).value));
      setPending(null);
    }
  };

  return (
    <DoodleCard
      className={cn("px-7 pt-7 pb-6", className)}
      data-testid="login-card"
      rotate={1.4}
      seed="home-login"
      tape
      tone="white"
    >
      <h2 className="font-hand text-[2.6rem] leading-tight">{c.title}</h2>
      <p className="mt-1 mb-5 font-read text-[0.95rem] text-pencil leading-relaxed">
        {c.description}
      </p>
      <div className="flex flex-col gap-3.5">
        <DoodleButton
          align="start"
          block
          className="px-4 text-[1.05rem] sm:text-[1.12rem]"
          icon={<MailIcon />}
          render={<LocalizedLink to="/signin" />}
          seed="login-mail"
          size="lg"
          tone="yellow"
        >
          {c.email}
        </DoodleButton>
        <DoodleButton
          align="start"
          block
          disabled={pending !== null && pending !== "google"}
          icon={<GoogleIcon />}
          loading={pending === "google"}
          onClick={() => void social("google")}
          seed="login-google"
          size="lg"
          tone="plain"
        >
          {c.google}
        </DoodleButton>
        <DoodleButton
          align="start"
          block
          disabled={pending !== null && pending !== "github"}
          icon={<GithubIcon />}
          loading={pending === "github"}
          onClick={() => void social("github")}
          seed="login-github"
          size="lg"
          tone="green"
        >
          {c.github}
        </DoodleButton>
      </div>
      <DoodleDivider className="mt-5 mb-3" label={c.or} seed="login-or" />
      <div className="text-center">
        <button
          className="dd-focus text-xl"
          data-testid="play-as-guest"
          onClick={onPlayAsGuest}
          type="button"
        >
          <Underline color="#4357b8" seed="login-guest" single>
            {c.guest}
          </Underline>
        </button>
        <p className="mt-3 font-hand text-faint text-lg">
          {c.noAccount}
          <LocalizedLink className="text-crayon-blue underline" to="/signup">
            {c.signUp}
          </LocalizedLink>
        </p>
      </div>
    </DoodleCard>
  );
}
