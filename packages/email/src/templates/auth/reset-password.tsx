import { Button, Heading, Link, Section, Text } from "react-email";
import { BaseLayout } from "./base-layout";
import { EMAIL_TEXT, type EmailLocale } from "./strings";

interface ResetPasswordEmailProps {
  name: string;
  verifyCode: string;
  verifyUrl: string;
  baseUrl: string;
  /** Language of the page that asked for the email. */
  locale?: EmailLocale;
}

export const ResetPasswordEmail = ({
  name,
  verifyCode,
  verifyUrl,
  baseUrl,
  locale = "zh",
}: ResetPasswordEmailProps) => {
  const text = EMAIL_TEXT[locale];
  const t = text.reset;
  return (
    <BaseLayout
      baseUrl={baseUrl}
      footerText={t.footer}
      locale={locale}
      previewText={t.title}
    >
      <Heading className="mx-0 my-7.5 p-0 text-center font-medium text-[24px]">
        {t.title}
      </Heading>
      <Text className="mt-12 leading-5">
        {text.helloBefore}
        <strong>{name}</strong>
        {text.helloAfter}
      </Text>
      <Text className="leading-5">{t.intro}</Text>
      <Section className="my-6 rounded-lg bg-[#F9F9F9] p-3.5 text-center">
        <Text className="m-0 text-3xl tracking-widest">{verifyCode}</Text>
      </Section>
      <Text className="leading-6">{t.codeHint}</Text>
      <Text className="leading-6">{t.buttonHint}</Text>
      <Section className="mt-8 mb-8 text-center">
        <Button
          className="rounded-lg bg-[#D9432B] px-10 py-3.5 text-center font-medium text-[15px] text-white tracking-widest no-underline"
          href={verifyUrl}
        >
          {t.button}
        </Button>
      </Section>
      <Text className="leading-6">{text.copyLink}</Text>
      <Link className="text-blue-600 no-underline" href={verifyUrl}>
        {verifyUrl}
      </Link>
    </BaseLayout>
  );
};

ResetPasswordEmail.PreviewProps = {
  name: EMAIL_TEXT.zh.previewName,
  verifyCode: "123456",
  verifyUrl:
    "http://localhost:3020/reset-password?email=test@example.com&token=123456",
  baseUrl: "http://localhost:3020",
} as ResetPasswordEmailProps;

export default ResetPasswordEmail;
