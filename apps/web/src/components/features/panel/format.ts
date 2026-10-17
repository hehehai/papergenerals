import { format, formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale";

type DateInput = string | number | Date | null | undefined;

function toDate(value: DateInput): Date | null {
  if (value === null || value === undefined || value === "") return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** 例：2026年10月17日 14:05 */
export function formatPanelDateTime(value: DateInput, fallback = "-"): string {
  const date = toDate(value);
  return date ? format(date, "yyyy年M月d日 HH:mm", { locale: zhCN }) : fallback;
}

/** 例：2026年10月17日 */
export function formatPanelDate(value: DateInput, fallback = "-"): string {
  const date = toDate(value);
  return date ? format(date, "yyyy年M月d日", { locale: zhCN }) : fallback;
}

/** 例：3 天前 / 2 个月后 */
export function formatPanelRelative(value: DateInput, fallback = "-"): string {
  const date = toDate(value);
  return date
    ? formatDistanceToNow(date, { addSuffix: true, locale: zhCN })
    : fallback;
}

export const USER_ROLE_LABELS: Record<string, string> = {
  ADMIN: "管理员",
  USER: "普通用户",
};

export function getUserRoleLabel(role: string | null | undefined): string {
  if (!role) return "-";
  return USER_ROLE_LABELS[role] ?? role;
}

export const FEEDBACK_STATUS_LABELS: Record<string, string> = {
  PENDING: "待处理",
  REPLIED: "已回复",
};

export function getFeedbackStatusLabel(status: string | null | undefined) {
  if (!status) return "-";
  return FEEDBACK_STATUS_LABELS[status] ?? status;
}

const PROVIDER_LABELS: Record<string, string> = {
  credential: "邮箱密码",
  github: "GitHub",
  google: "Google",
};

export function getProviderLabel(providerId: string): string {
  return PROVIDER_LABELS[providerId] ?? providerId;
}
