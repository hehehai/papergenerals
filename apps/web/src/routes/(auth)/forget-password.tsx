import { createFileRoute } from "@tanstack/react-router";
import { ForgotPassword } from "@/components/features/app/auth/forgot-password";
import { createPageMeta } from "@/lib/seo";

const forgetPasswordMeta = createPageMeta({
  title: "忘记密码",
  description: "重置你的纸上谈兵账号密码。",
  url: "/forget-password",
  noIndex: true,
});

export const Route = createFileRoute("/(auth)/forget-password")({
  component: ForgotPassword,
  head: () => ({
    meta: forgetPasswordMeta.meta,
    links: forgetPasswordMeta.links,
  }),
});
