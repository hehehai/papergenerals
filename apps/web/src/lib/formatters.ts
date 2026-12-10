import { format } from "date-fns";
import { ja, zhCN } from "date-fns/locale";

interface InitialsOptions {
  maxLength?: number;
  fallback?: string;
}

const initialsSplitRegex = /\s+/;

export function getInitials(
  name?: string | null,
  { maxLength = 2, fallback = "?" }: InitialsOptions = {}
): string {
  const trimmed = name?.trim();
  if (!trimmed) return fallback;

  const initials = trimmed
    .split(initialsSplitRegex)
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, maxLength)
    .toUpperCase();

  return initials || fallback;
}

type DateInput = string | number | Date | null | undefined;

function toValidDate(value: DateInput): Date | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

// Chinese date patterns (the English ones are inline below).
const ZH_DATE = "yyyy年M月d日"; // i18n-keep: date-fns pattern for Chinese pages
const ZH_DATE_TIME = `${ZH_DATE} HH:mm`;

/** e.g. 2026年10月17日 14:05 (en: Oct 17, 2026, 14:05) */
export function formatDateTime(
  value?: DateInput,
  fallback = "",
  locale: string = "zh"
): string {
  const date = toValidDate(value);
  if (!date) return fallback;
  if (locale === "en") return format(date, "MMM d, yyyy, HH:mm");
  return format(date, ZH_DATE_TIME, { locale: locale === "ja" ? ja : zhCN });
}

/** e.g. 2026年10月17日 (en: Oct 17, 2026) */
export function formatDate(
  value?: DateInput,
  fallback = "",
  locale: string = "zh"
): string {
  const date = toValidDate(value);
  if (!date) return fallback;
  if (locale === "en") return format(date, "MMM d, yyyy");
  return format(date, ZH_DATE, { locale: locale === "ja" ? ja : zhCN });
}
