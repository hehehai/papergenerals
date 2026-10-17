import { createFileRoute } from "@tanstack/react-router";
import { SignUp } from "@/components/features/app/auth/signup";
import { createPageMeta } from "@/lib/seo";

const signupMeta = createPageMeta({
  title: "注册",
  description: "注册纸上谈兵账号，和朋友下象棋，画一套属于自己的棋子。",
  url: "/signup",
  noIndex: true,
});

export const Route = createFileRoute("/(auth)/signup")({
  component: SignUp,
  head: () => ({
    meta: signupMeta.meta,
    links: signupMeta.links,
  }),
});
