/** Validate bounded, non-animated PNG envelopes before storing user media. */
export function validateWorkshopPng(bytes: Uint8Array, maxSide: number) {
  if (bytes.length < 45 || bytes.length > 4 * 1024 * 1024) return false;
  const signature = [137, 80, 78, 71, 13, 10, 26, 10];
  if (!signature.every((b, i) => bytes[i] === b)) return false;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 8,
    header = false,
    data = false;
  while (offset + 12 <= bytes.length) {
    const length = view.getUint32(offset);
    if (offset + length + 12 > bytes.length) return false;
    const type = String.fromCharCode(...bytes.subarray(offset + 4, offset + 8));
    if (offset === 8 && type !== "IHDR") return false;
    if (type === "IHDR") {
      if (header || length !== 13) return false;
      const w = view.getUint32(offset + 8),
        h = view.getUint32(offset + 12);
      if (!w || !h || w > maxSide || h > maxSide) return false;
      header = true;
    }
    if (type === "acTL") return false;
    if (type === "IDAT") data = true;
    if (type === "IEND")
      return header && data && length === 0 && offset + 12 === bytes.length;
    offset += length + 12;
  }
  return false;
}
