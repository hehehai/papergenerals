import { createFileRoute } from "@tanstack/react-router";
import { SignUp } from "@/components/features/app/auth/signup";
import { createPageMeta } from "@/lib/seo";

const signupMeta = createPageMeta({
  title: "Sign Up",
  description:
    "Create a Paper Generals account to play xiangqi with friends and draw your own pieces.",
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
