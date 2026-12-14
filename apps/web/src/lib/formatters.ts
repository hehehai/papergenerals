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

// Fixed, identical strings in SSR and the browser (no Intl data / locale
// differences). Articles need just these dates, not the date-fns locales.
const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

function calendarDate(date: Date, locale: string) {
  const y = date.getFullYear();
  const year = String(y > 0 ? y : 1 - y).padStart(4, "0"); // date-fns yyyy
  const month = date.getMonth();
  const day = date.getDate();
  if (locale === "en") return `${months[month]} ${day}, ${year}`;
  return `${year}年${month + 1}月${day}日`; // i18n-keep: zh and ja calendar date
}

/** e.g. 2026年10月17日 14:05 (en: Oct 17, 2026, 14:05) */
export function formatDateTime(
  value?: DateInput,
  fallback = "",
  locale: string = "zh"
): string {
  const date = toValidDate(value);
  if (!date) return fallback;
  const hour = String(date.getHours()).padStart(2, "0");
  const minute = String(date.getMinutes()).padStart(2, "0");
  return `${calendarDate(date, locale)}${locale === "en" ? ", " : " "}${hour}:${minute}`;
}

/** e.g. 2026年10月17日 (en: Oct 17, 2026) */
export function formatDate(
  value?: DateInput,
  fallback = "",
  locale: string = "zh"
): string {
  const date = toValidDate(value);
  return date ? calendarDate(date, locale) : fallback;
}
