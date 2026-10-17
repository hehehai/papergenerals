import { format } from "date-fns";
import { zhCN } from "date-fns/locale";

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

/** e.g. 2026年10月17日 14:05 */
export function formatDateTime(value?: DateInput, fallback = ""): string {
  const date = toValidDate(value);
  if (!date) return fallback;
  return format(date, "yyyy年M月d日 HH:mm", { locale: zhCN });
}

/** e.g. 2026年10月17日 */
export function formatDate(value?: DateInput, fallback = ""): string {
  const date = toValidDate(value);
  if (!date) return fallback;
  return format(date, "yyyy年M月d日", { locale: zhCN });
}
