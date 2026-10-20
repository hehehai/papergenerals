import { useIntlayer } from "react-intlayer";
import { DoodleButton, StickyNote } from "@/components/doodle";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { appErrorData, isUploadQuotaError } from "@/lib/app-error";
import { getErrorMessage } from "@/lib/orpc";

/**
 * Why saving didn't work, when it's worth explaining: out of today's uploads
 * (UPLOAD_LIMITS) or uploading too fast. A sticky note under the save
 * button; guests get a way to sign in (accounts get more each day).
 */
export function WorkshopSaveNote({ error }: { error: unknown }) {
  const c = useIntlayer("workshop").save;
  const code = appErrorData(error)?.code;
  const quota = isUploadQuotaError(error);
  if (!quota && code !== "upload_rate_limited") return null;
  return (
    <StickyNote
      tone="pink"
      rotate={-1.5}
      className="mt-2 ml-auto w-full max-w-md font-hand text-xl leading-snug"
      data-testid="save-note"
      role="status"
    >
      <p className="font-bold">{quota ? c.quotaTitle : c.tooFastTitle}</p>
      <p>{getErrorMessage(error)}</p>
      {quota && <p className="mt-1 text-lg text-ink-soft">{c.keptLocal}</p>}
      {code === "upload_quota_guest" && (
        <DoodleButton
          render={<LocalizedLink to="/signin" />}
          size="sm"
          tone="purple"
          className="mt-2"
          data-testid="save-note-login"
        >
          {c.quotaLogin}
        </DoodleButton>
      )}
    </StickyNote>
  );
}
