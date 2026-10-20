/**
 * What clients get instead of ids (观战 W1): a room's person keys.
 */
/**
 * A person's key in a room (`PlayerInfo.id`, `you.id`, AudienceMember.key,
 * the target of a kick): a 64-bit hash (two 32-bit FNV-1a passes, base 36)
 * of the room's secret salt and the person's id. Raw ids never leave the
 * room — a guest id is the guest's only credential, and account ids would
 * let anyone follow a person from room to room. With the salt, a key can't
 * be computed from a known id, nor matched across rooms.
 */
export function personKey(salt: string, id: string) {
  const text = `${salt}:${id}`;
  let a = 0x811c9dc5;
  let b = 0x01000193 ^ text.length;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193) >>> 0;
    b = Math.imul(b ^ c ^ (a >>> 7), 0x5bd1e995) >>> 0;
  }
  return a.toString(36) + b.toString(36);
}

/** A fresh room's key salt (random, 96 bits). */
export function newKeySalt() {
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(12));
  return Array.from(bytes, (x) => x.toString(16).padStart(2, "0")).join("");
}
