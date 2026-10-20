import { BaseLayout } from "./base-layout";
import { CodeSlips, DoodleButton, Greeting, LinkFallback, Note } from "./parts";
import { EMAIL_TEXT, type EmailLocale } from "./strings";

interface VerificationEmailProps {
  name: string;
  /**
   * The 6-digit code (email-code sign-in / sign-up). Leave it out for the
   * link-only verification email (its token is a long string, not a code).
   */
  verifyCode?: string;
  verifyUrl: string;
  baseUrl: string;
  /** Language of the page that asked for the email. */
  locale?: EmailLocale;
}

/** Verify your email: a code on paper slips and/or a button (owl sticker). */
export const VerificationEmail = ({
  name,
  verifyCode,
  verifyUrl,
  baseUrl,
  locale = "zh",
}: VerificationEmailProps) => {
  const t = EMAIL_TEXT[locale].verification;
  return (
    <BaseLayout
      baseUrl={baseUrl}
      footerText={t.footer}
      locale={locale}
      previewText={t.preview}
      sticker="owl"
      title={t.title}
    >
      <Greeting
        lines={[t.intro, ...(verifyCode ? [] : [t.introLink])]}
        locale={locale}
        name={name}
      />
      {verifyCode && (
        <>
          <CodeSlips
            code={verifyCode}
            hint={t.codeHint}
            label={t.codeLabel}
            locale={locale}
          />
          <Note>{t.buttonHint}</Note>
        </>
      )}
      <DoodleButton baseUrl={baseUrl} href={verifyUrl} locale={locale}>
        {t.button}
      </DoodleButton>
      {!verifyCode && <Note>{t.linkNote}</Note>}
      <LinkFallback locale={locale} url={verifyUrl} />
    </BaseLayout>
  );
};

VerificationEmail.PreviewProps = {
  name: EMAIL_TEXT.zh.previewName,
  verifyCode: "123456",
  verifyUrl: "http://localhost:3020/verify-email?email=a%40b.c&token=123456",
  baseUrl: "http://localhost:3020",
} as VerificationEmailProps;

export default VerificationEmail;
