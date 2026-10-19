import { useIntlayer } from "react-intlayer";
import { DoodleButton } from "@/components/doodle";
import { useLocalizedNavigate } from "@/hooks/use-localized-navigate";
import { AuthCard, DoneNote } from "./auth-card";

export const VerifyEmailSuccess = () => {
  const c = useIntlayer("auth");
  const navigate = useLocalizedNavigate();

  return (
    <AuthCard
      description={c.verify.successDescription}
      title={c.verify.successTitle}
    >
      <DoneNote>{c.verify.successNote}</DoneNote>
      <DoodleButton
        block
        onClick={() => navigate({ to: "/signin" })}
        tone="green"
      >
        {c.toSignIn}
      </DoodleButton>
    </AuthCard>
  );
};
