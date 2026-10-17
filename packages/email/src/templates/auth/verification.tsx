import { site } from "@papergenerals/common";
import { Button, Heading, Link, Section, Text } from "react-email";
import { BaseLayout } from "./base-layout";

interface VerificationEmailProps {
  name: string;
  verifyCode: string;
  verifyUrl: string;
  baseUrl: string;
}

export const VerificationEmail = ({
  name,
  verifyCode,
  verifyUrl,
  baseUrl,
}: VerificationEmailProps) => (
  <BaseLayout
    baseUrl={baseUrl}
    footerText="如果你没有尝试登录或注册却收到了这封邮件，请直接忽略。如担心账号安全，请访问我们的"
    previewText={`验证邮箱，登录${site.nameZh}`}
  >
    <Heading className="mx-0 my-7.5 p-0 text-center font-medium text-[24px]">
      验证邮箱，登录{site.nameZh}
    </Heading>
    <Text className="mt-12 leading-5">
      <strong>{name}</strong>，你好：
    </Text>
    <Text className="leading-5">我们收到了你的邮箱验证请求，验证码为：</Text>
    <Section className="my-6 rounded-lg bg-[#F9F9F9] p-3.5 text-center">
      <Text className="m-0 text-3xl tracking-widest">{verifyCode}</Text>
    </Section>
    <Text className="leading-6">
      复制验证码回到页面即可完成验证，验证码 10 分钟内有效。
    </Text>
    <Text className="leading-6">也可以直接点击下方按钮完成验证。</Text>
    <Section className="mt-8 mb-8 text-center">
      <Button
        className="rounded-lg bg-[#D9432B] px-10 py-3.5 text-center font-medium text-[15px] text-white tracking-widest no-underline"
        href={verifyUrl}
      >
        验证邮箱
      </Button>
    </Section>
    <Text className="leading-6">或者将下面的链接复制到浏览器中打开：</Text>
    <Link className="text-blue-600 no-underline" href={verifyUrl}>
      {verifyUrl}
    </Link>
  </BaseLayout>
);

VerificationEmail.PreviewProps = {
  name: "棋友",
  verifyCode: "123456",
  verifyUrl: "http://localhost:3020/api/auth/123utf091",
  baseUrl: "http://localhost:3020",
} as VerificationEmailProps;

export default VerificationEmail;
