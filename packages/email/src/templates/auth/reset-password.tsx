import { BaseLayout } from "./base-layout";
import { CodeSlips, DoodleButton, Greeting, LinkFallback, Note } from "./parts";
import { EMAIL_TEXT, type EmailLocale } from "./strings";

interface ResetPasswordEmailProps {
  name: string;
  verifyCode: string;
  verifyUrl: string;
  baseUrl: string;
  /** Language of the page that asked for the email. */
  locale?: EmailLocale;
}

/** Reset password: the code on paper slips plus a button (horse sticker). */
export const ResetPasswordEmail = ({
  name,
  verifyCode,
  verifyUrl,
  baseUrl,
  locale = "zh",
}: ResetPasswordEmailProps) => {
  const t = EMAIL_TEXT[locale].reset;
  return (
    <BaseLayout
      baseUrl={baseUrl}
      footerText={t.footer}
      locale={locale}
      previewText={t.preview}
      sticker="horse"
      title={t.title}
    >
      <Greeting lines={[t.intro]} locale={locale} name={name} />
      <CodeSlips
        code={verifyCode}
        hint={t.codeHint}
        label={t.codeLabel}
        locale={locale}
      />
      <Note>{t.buttonHint}</Note>
      <DoodleButton baseUrl={baseUrl} href={verifyUrl} locale={locale}>
        {t.button}
      </DoodleButton>
      <LinkFallback locale={locale} url={verifyUrl} />
    </BaseLayout>
  );
};

ResetPasswordEmail.PreviewProps = {
  name: EMAIL_TEXT.zh.previewName,
  verifyCode: "123456",
  verifyUrl: "http://localhost:3020/reset-password?email=a%40b.c&token=123456",
  baseUrl: "http://localhost:3020",
} as ResetPasswordEmailProps;

export default ResetPasswordEmail;
