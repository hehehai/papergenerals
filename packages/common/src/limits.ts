/**
 * Daily quotas and send limits (docs/部署指南.md「限额与限流」). Counted in
 * D1 (`usage_counters`, @papergenerals/db usage.ts); a "day" is a China
 * calendar day (UTC+8), like the AI polish quota. The per-minute burst
 * guards are Workers Rate Limiting bindings (apps/web/wrangler.toml).
 */

const MB = 1024 * 1024;

/** A daily allowance: files and bytes. */
export interface FileAllowance {
  files: number;
  bytes: number;
}

/**
 * Uploads to R2 (workshop renders and originals, feedback screenshots).
 * Only files that are new to the bucket count: re-saving a set whose
 * pictures are already stored (same sha256) is free.
 *
 * Sizes for reference: a set has 8 piece types × 2 sides = 16 renders
 * (840 px PNG, typically 50–600 KB) plus, for accounts, the original
 * photos of collages (≤ 1600 px, ≤ 4 MB). Saving again after editing one
 * piece adds 2 renders.
 */
export const UPLOAD_LIMITS = {
  /** A signed-in account per day (all kinds together). */
  user: { files: 400, bytes: 400 * MB },
  /** A guest (by its device id) per day. */
  guest: { files: 80, bytes: 80 * MB },
  /** All guests behind one IP per day (families and schools share one). */
  guestIp: { files: 200, bytes: 200 * MB },
  /** Everyone behind one IP per day, accounts included. */
  ip: { files: 1000, bytes: 1024 * MB },
  /** The whole site per day (against spreading over many IPs). */
  site: { files: 30_000, bytes: 10 * 1024 * MB },
  /** Feedback screenshots: an account per day (also counts as `user`). */
  feedback: { files: 20, bytes: 40 * MB },
} as const satisfies Record<string, FileAllowance>;

/** Emails sent by sign-in / sign-up / password reset / verification. */
export const EMAIL_LIMITS = {
  /** One email per address in this many seconds. */
  addressCooldownSec: 60,
  /** Emails per address per day. */
  addressDaily: 10,
  /** Emails asked for from one IP per hour. */
  ipHourly: 20,
  /** Emails per day for the whole site (logged as an alarm when hit). */
  siteDaily: 2000,
} as const;
