/**
 * 偏好同步 (@papergenerals/common prefs.ts): a signed-in person's settings
 * follow them across devices. Pages read and write localStorage as always
 * (fast, offline); this module, started after the page is idle once the
 * session is known (components/features/common/prefs-sync.tsx), keeps the
 * device's copy and the account's (`app.user.getPrefs` / `putPrefs`) in
 * step:
 *
 * 1. On start: fetch the account's copy and merge it with the device's, item
 *    by item — an item only one side has is kept; when both have it, the one
 *    changed last wins (device change times: lib/storage.ts `prefsMeta`;
 *    values written before this existed count as oldest, so an account's
 *    settings win over a device's untimed ones). Newer items from the
 *    account are written here and pages are told (PREFS_APPLIED_EVENT);
 *    items the account lacks or has older go up.
 * 2. Then every change here is sent a little later (debounced, batched).
 *
 * A guest's settings are just the device's; signing in runs step 1, so
 * they join the account. Failures are silent (next start / change retries).
 */
import {
  changedPrefKeys,
  mergePrefItems,
  type PrefItems,
  SYNCED_PREF_KEYS,
  type SyncedPrefKey,
} from "@papergenerals/common/prefs";
import { client } from "./orpc";
import {
  onPrefWrite,
  PREFS_APPLIED_EVENT,
  readPrefsMeta,
  readString,
  writePrefsMeta,
  writeSyncedString,
} from "./storage";

/** Changes are sent this long after the last one (sliders, toggles in a row). */
const PUSH_DELAY_MS = 2500;

export interface PrefsApi {
  get: () => Promise<{ items: PrefItems }>;
  put: (input: { items: PrefItems }) => Promise<{ items: PrefItems }>;
}

const rpc: PrefsApi = {
  get: () => client.app.user.getPrefs(),
  put: (input) => client.app.user.putPrefs(input),
};

/** The device's synced settings with their change times. */
export function localPrefItems(): PrefItems {
  const { at } = readPrefsMeta();
  const items: PrefItems = {};
  for (const key of SYNCED_PREF_KEYS) {
    const value = readString(key);
    if (value !== null) items[key] = { value, at: at[key] ?? 0 };
  }
  return items;
}

/**
 * Write the items that differ from the device's copy; returns their keys
 * (and tells the pages).
 */
export function applyPrefItems(items: PrefItems): SyncedPrefKey[] {
  const local = localPrefItems();
  const changed = SYNCED_PREF_KEYS.filter((k) => {
    const x = items[k];
    return x && local[k]?.value !== x.value;
  });
  for (const k of changed) writeSyncedString(k, items[k]!.value, items[k]!.at);
  // Same value, newer time: just take the time.
  const meta = readPrefsMeta();
  for (const k of SYNCED_PREF_KEYS) {
    const x = items[k];
    if (x && local[k]?.value === x.value && (meta.at[k] ?? 0) < x.at)
      meta.at[k] = x.at;
  }
  writePrefsMeta(meta);
  if (changed.length && typeof window !== "undefined")
    window.dispatchEvent(
      new CustomEvent(PREFS_APPLIED_EVENT, { detail: changed })
    );
  return changed;
}

let running: { user: string; stop: () => void } | null = null;

/**
 * Keep this device's settings in step with `user`'s account (idempotent;
 * another user stops the previous sync). Returns a stop function.
 */
export function startPrefsSync(user: string, api: PrefsApi = rpc) {
  if (running?.user === user) return running.stop;
  running?.stop();
  let stopped = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const dirty = new Set<SyncedPrefKey>();

  const push = async () => {
    timer = undefined;
    if (stopped || !dirty.size) return;
    const local = localPrefItems();
    const items: PrefItems = {};
    for (const k of dirty) if (local[k]) items[k] = local[k];
    dirty.clear();
    try {
      const res = await api.put({ items });
      if (!stopped) applyPrefItems(res.items);
    } catch {
      // offline / limited: try again with the next change
      for (const k of Object.keys(items) as SyncedPrefKey[]) dirty.add(k);
    }
  };
  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(() => void push(), PUSH_DELAY_MS);
  };
  const offWrite = onPrefWrite((key) => {
    dirty.add(key as SyncedPrefKey);
    schedule();
  });

  void (async () => {
    try {
      const server = (await api.get()).items;
      if (stopped) return;
      const local = localPrefItems();
      // Ties: the account's copy (a fresh device has only untimed values).
      const merged = mergePrefItems(local, server);
      applyPrefItems(merged);
      for (const k of changedPrefKeys(merged, server)) dirty.add(k);
      const meta = readPrefsMeta();
      writePrefsMeta({ ...meta, user });
      if (dirty.size) await push();
    } catch {
      // not now: the next page load tries again
    }
  })();

  const stop = () => {
    stopped = true;
    clearTimeout(timer);
    offWrite();
    if (running?.user === user) running = null;
  };
  running = { user, stop };
  return stop;
}
