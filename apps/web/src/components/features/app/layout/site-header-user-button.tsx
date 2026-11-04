import { type AvatarConfig, parseAvatar } from "@papergenerals/game";
import { useIntlayer } from "react-intlayer";
import { PgAvatar } from "@/components/doodle";

/**
 * The header's account button (avatar, name, chevron). `SiteHeaderUser`
 * (site-header-user.tsx) wraps it in the account menu; the menu's code —
 * Base UI's dropdown, the auth client — is lazy-loaded, and until it is
 * there `SiteHeaderUserPlaceholder` shows the same button.
 */
export const USER_BUTTON_CLASS =
  "dd-focus group/user flex max-w-48 items-center gap-2 py-1 font-cute text-[1.0625rem] text-ink";

export function UserButtonFace({
  avatar,
  name,
  seed,
}: {
  avatar: AvatarConfig | null | undefined;
  name: string;
  seed: string;
}) {
  return (
    <>
      <PgAvatar config={avatar} seed={seed} size={38} />
      <span className="hidden truncate sm:inline">{name}</span>
      <svg
        aria-hidden="true"
        className="hidden size-3.5 shrink-0 text-pencil transition-transform group-aria-expanded/user:rotate-180 sm:block"
        fill="none"
        viewBox="0 0 14 14"
      >
        <path
          d="M2.5 5c1.6 1.4 3 2.8 4.6 4.2C8.6 7.7 10 6.3 11.6 4.8"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="1.8"
        />
      </svg>
    </>
  );
}

/** The same button before the menu's code has loaded (not clickable yet). */
export function SiteHeaderUserPlaceholder({
  initialUser: user,
}: {
  initialUser: {
    id: string;
    name: string;
    avatar?: string | null;
  };
}) {
  const { userMenu: m } = useIntlayer("site-layout");
  return (
    <button
      aria-expanded={false}
      aria-haspopup="menu"
      aria-label={m.label({ name: user.name }).value}
      className={USER_BUTTON_CLASS}
      type="button"
    >
      <UserButtonFace
        avatar={parseAvatar(user.avatar)}
        name={user.name}
        seed={user.id}
      />
    </button>
  );
}
