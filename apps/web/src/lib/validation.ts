import {
  makeAuthSchemas,
  type ValidationMessages,
} from "@papergenerals/common";
import { useMemo } from "react";
import { useIntlayer } from "react-intlayer";

/** Form rule messages in the page's language (plain strings for zod). */
export function useValidationMessages(): ValidationMessages {
  const c = useIntlayer("validation");
  return useMemo(
    () => ({
      emailInvalid: c.emailInvalid.value,
      passwordMin: c.passwordMin.value,
      passwordLower: c.passwordLower.value,
      passwordUpper: c.passwordUpper.value,
      passwordDigit: c.passwordDigit.value,
      passwordRequired: c.passwordRequired.value,
      passwordConfirmRequired: c.passwordConfirmRequired.value,
      passwordMismatch: c.passwordMismatch.value,
      nameRequired: c.nameRequired.value,
      nameTooLong: c.nameTooLong.value,
    }),
    [c]
  );
}

/** Sign-in / sign-up / reset schemas with messages in the page's language. */
export function useAuthSchemas() {
  const m = useValidationMessages();
  return useMemo(() => makeAuthSchemas(m), [m]);
}
