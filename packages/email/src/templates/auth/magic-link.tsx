import { site } from "@papergenerals/common";
import { Button, Heading, Link, Section, Text } from "react-email";
import { BaseLayout } from "./base-layout";

interface MagicLinkEmailProps {
  name: string;
  verifyUrl: string;
  baseUrl: string;
}

export const MagicLinkEmail = ({
  name,
  verifyUrl,
  baseUrl,
}: MagicLinkEmailProps) => (
  <BaseLayout
    baseUrl={baseUrl}
    footerText="如果你没有尝试登录却收到了这封邮件，请直接忽略。如担心账号安全，请访问我们的"
    previewText={`登录${site.nameZh}`}
  >
    <Heading className="mx-0 my-7.5 p-0 text-center font-medium text-[24px]">
      登录{site.nameZh}
    </Heading>
    <Text className="mt-12 leading-5">
      <strong>{name}</strong>，你好：
    </Text>
    <Text className="leading-5">
      点击下方按钮即可登录你的账号，链接 10 分钟内有效。
    </Text>
    <Section className="mt-8 mb-8 text-center">
      <Button
        className="rounded-lg bg-[#D9432B] px-10 py-3.5 text-center font-medium text-[15px] text-white tracking-widest no-underline"
        href={verifyUrl}
      >
        登录
      </Button>
    </Section>
    <Text className="leading-6">或者将下面的链接复制到浏览器中打开：</Text>
    <Link className="text-blue-600 no-underline" href={verifyUrl}>
      {verifyUrl}
    </Link>
  </BaseLayout>
);

MagicLinkEmail.PreviewProps = {
  name: "棋友",
  verifyUrl: "http://localhost:3020/api/auth/magic-link/verify?token=xxx",
  baseUrl: "http://localhost:3020",
} as MagicLinkEmailProps;

export default MagicLinkEmail;
