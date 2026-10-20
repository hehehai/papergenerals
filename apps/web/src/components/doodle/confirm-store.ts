import type { ReactNode } from "react";

/**
 * The hand-drawn confirm box's state (no React): `askConfirm()` opens it and
 * resolves with the answer; `ConfirmHost` (mounted once in the root layout
 * of every user page) shows it. Replaces the browser's `confirm()` /
 * `alert()` on user pages (they are banned there: scripts/arch.mjs and the
 * lint config). /panel keeps its shadcn `confirmDialog`.
 */

export type ConfirmTone = "default" | "danger";

export interface ConfirmOptions {
  title: ReactNode;
  description?: ReactNode;
  /** Label of the confirm button (default 「确认」 / OK). */
  confirmText?: ReactNode;
  /** Label of the cancel button (default 「取消」 / Cancel). */
  cancelText?: ReactNode;
  /** `danger` (delete, resign, overwrite): red confirm button, cancel focused first. */
  tone?: ConfirmTone;
  /**
   * Work to do once confirmed: the box stays open with a busy confirm button
   * until it settles. A rejection keeps the box open (the caller shows the
   * error, e.g. a toast) so the player can retry or cancel.
   */
  onConfirm?: () => unknown;
  /** Busy label while `onConfirm` runs (default 「处理中…」). */
  busyText?: ReactNode;
  /**
   * Just one button (「知道了」-style notes and guides, the replacement for
   * `alert()`): Esc / tapping outside still close it (answer `false`).
   */
  onlyConfirm?: boolean;
  /** Drawing beside the title (default: a pencil 「!」 / 「?」 in a circle). */
  icon?: ReactNode;
}

export interface ConfirmRequest extends ConfirmOptions {
  id: number;
}

export interface ConfirmState {
  request: ConfirmRequest | null;
  busy: boolean;
}

const IDLE: ConfirmState = { request: null, busy: false };

let state: ConfirmState = IDLE;
let resolveCurrent: ((ok: boolean) => void) | null = null;
let nextId = 1;
let hosts = 0;
const listeners = new Set<() => void>();

function set(next: ConfirmState) {
  state = next;
  for (const l of listeners) l();
}

function settle(ok: boolean) {
  const resolve = resolveCurrent;
  resolveCurrent = null;
  set(IDLE);
  resolve?.(ok);
}

/**
 * Ask the player: resolves `true` (confirmed, and `onConfirm` finished) or
 * `false` (cancelled, Esc, tapped outside, replaced by another question, the
 * page changed, or no host is mounted).
 */
export function askConfirm(options: ConfirmOptions): Promise<boolean> {
  if (hosts === 0) {
    console.warn("askConfirm: no <ConfirmHost /> mounted");
    return Promise.resolve(false);
  }
  // One question at a time: a newer one replaces (cancels) the open one.
  if (resolveCurrent) settle(false);
  return new Promise<boolean>((resolve) => {
    resolveCurrent = resolve;
    set({ request: { ...options, id: nextId++ }, busy: false });
  });
}

/** The player's answer to the open question (ignored while it is busy). */
export async function answerConfirm(ok: boolean): Promise<void> {
  const { request, busy } = state;
  if (!request || busy) return;
  if (!ok || !request.onConfirm) {
    settle(ok);
    return;
  }
  set({ request, busy: true });
  try {
    await request.onConfirm();
  } catch {
    // Still the same question: stay open so the player can retry / cancel.
    if (state.request?.id === request.id) set({ request, busy: false });
    return;
  }
  if (state.request?.id === request.id) settle(true);
}

/** Close the open question as cancelled (e.g. the page changed). Not while busy. */
export function dismissConfirm(): void {
  if (state.request && !state.busy) settle(false);
}

export function subscribeConfirm(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function confirmSnapshot(): ConfirmState {
  return state;
}

export function idleConfirmSnapshot(): ConfirmState {
  return IDLE;
}

/** A host mounts (returns its unmount). Without one, questions answer `false`. */
export function registerConfirmHost(): () => void {
  hosts += 1;
  return () => {
    hosts -= 1;
    if (hosts === 0 && resolveCurrent) settle(false);
  };
}
