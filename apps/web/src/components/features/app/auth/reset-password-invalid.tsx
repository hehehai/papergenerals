import { useIntlayer } from "react-intlayer";
import { DoodleButton } from "@/components/doodle";
import { useLocalizedNavigate } from "@/hooks/use-localized-navigate";
import { AuthCard, AuthLink, GuestLink } from "./auth-card";

export const ResetPasswordInvalid = () => {
  const c = useIntlayer("auth");
  const navigate = useLocalizedNavigate();

  return (
    <AuthCard
      description={c.reset.invalidDescription}
      footer={
        <p>
          {c.rememberedIt}
          <AuthLink to="/signin">{c.toSignIn}</AuthLink>
        </p>
      }
      title={c.reset.invalidTitle}
    >
      <DoodleButton
        block
        onClick={() => navigate({ to: "/forget-password" })}
        tone="red"
      >
        {c.reset.again}
      </DoodleButton>
      <GuestLink className="mt-6" />
    </AuthCard>
  );
};
