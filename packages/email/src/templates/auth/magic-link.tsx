import { Button, Heading, Link, Section, Text } from "react-email";
import { BaseLayout } from "./base-layout";
import { EMAIL_TEXT, type EmailLocale } from "./strings";

interface MagicLinkEmailProps {
  name: string;
  verifyUrl: string;
  baseUrl: string;
  /** Language of the page that asked for the email. */
  locale?: EmailLocale;
}

export const MagicLinkEmail = ({
  name,
  verifyUrl,
  baseUrl,
  locale = "zh",
}: MagicLinkEmailProps) => {
  const text = EMAIL_TEXT[locale];
  const t = text.magicLink;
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

MagicLinkEmail.PreviewProps = {
  name: EMAIL_TEXT.zh.previewName,
  verifyUrl: "http://localhost:3020/api/auth/magic-link/verify?token=xxx",
  baseUrl: "http://localhost:3020",
} as MagicLinkEmailProps;

export default MagicLinkEmail;
