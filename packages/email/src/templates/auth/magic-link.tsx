import { BaseLayout } from "./base-layout";
import { DoodleButton, Greeting, LinkFallback, Note } from "./parts";
import { EMAIL_TEXT, type EmailLocale } from "./strings";

interface MagicLinkEmailProps {
  name: string;
  verifyUrl: string;
  baseUrl: string;
  /** No account yet: opening the link creates one. */
  newUser?: boolean;
  /** Language of the page that asked for the email. */
  locale?: EmailLocale;
}

/** One-tap login link (queen sticker). */
export const MagicLinkEmail = ({
  name,
  verifyUrl,
  baseUrl,
  newUser = false,
  locale = "en",
}: MagicLinkEmailProps) => {
  const t = EMAIL_TEXT[locale].magicLink;
  return (
    <BaseLayout
      baseUrl={baseUrl}
      footerText={t.footer}
      locale={locale}
      previewText={t.preview}
      sticker="queen"
      title={t.title}
    >
      <Greeting
        lines={[t.intro, ...(newUser ? [t.introNew] : [])]}
        locale={locale}
        name={name}
      />
      <DoodleButton baseUrl={baseUrl} href={verifyUrl} locale={locale}>
        {t.button}
      </DoodleButton>
      <Note>{t.note}</Note>
      <LinkFallback locale={locale} url={verifyUrl} />
    </BaseLayout>
  );
};

MagicLinkEmail.PreviewProps = {
  name: EMAIL_TEXT.zh.previewName,
  verifyUrl: "http://localhost:3020/api/auth/magic-link/verify?token=xxx",
  baseUrl: "http://localhost:3020",
} as MagicLinkEmailProps;

export default MagicLinkEmail;
