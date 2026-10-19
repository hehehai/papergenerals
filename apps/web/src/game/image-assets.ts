/** Original images and local renders are blobs, never base64 in localStorage. */
const previews = new Map<string, Blob>();
export async function putPreviewBlob(blob: Blob) {
  const id = await imageHash(blob);
  previews.delete(id);
  previews.set(id, blob);
  if (previews.size > 64) previews.delete(previews.keys().next().value!);
  return id;
}
let database: Promise<IDBDatabase> | undefined;
function db() {
  return (database ??= new Promise((resolve, reject) => {
    const request = indexedDB.open("pg-workshop-images", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("blobs");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      database = undefined;
      reject(request.error);
    };
  }));
}
export async function imageHash(blob: Blob) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    await blob.arrayBuffer()
  );
  return Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0")
  ).join("");
}
export async function putImageBlob(blob: Blob) {
  const id = await imageHash(blob);
  const database = await db();
  await new Promise<void>((resolve, reject) => {
    const tx = database.transaction("blobs", "readwrite");
    tx.objectStore("blobs").put(blob, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error("Image storage aborted"));
  });
  return id;
}
export async function getImageBlob(id: string): Promise<Blob | undefined> {
  const preview = previews.get(id);
  if (preview) return preview;
  const database = await db();
  return new Promise((resolve, reject) => {
    const request = database.transaction("blobs").objectStore("blobs").get(id);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
export async function sourceBlob(id: string) {
  const local = await getImageBlob(id);
  if (local) return local;
  const response = await fetch(`/media/workshop-source/${id}.png`);
  if (!response.ok) throw new Error("Image source unavailable");
  const blob = await response.blob();
  if ((await putImageBlob(blob)) !== id) throw new Error("Image hash mismatch");
  return blob;
}
export function decodeImage(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Cannot decode image"));
    };
    img.src = url;
  });
}
export async function loadCustomImage(url: string) {
  const id = /^\/media\/custom\/([a-f0-9]{64})\.png$/.exec(url)?.[1];
  if (!id) throw new Error("Invalid custom image URL");
  const local = await getImageBlob(id);
  if (local) return decodeImage(local);
  const response = await fetch(url);
  if (!response.ok) throw new Error("Custom image unavailable");
  return decodeImage(await response.blob());
}
export function canvasBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("Cannot encode image")),
      "image/png"
    )
  );
}

/** Drop stale local source and render blobs after a successful set save. */
export async function pruneImageBlobs(keep: Set<string>) {
  const database = await db();
  await new Promise<void>((resolve, reject) => {
    const tx = database.transaction("blobs", "readwrite");
    const store = tx.objectStore("blobs");
    const request = store.getAllKeys();
    request.onsuccess = () => {
      for (const key of request.result)
        if (typeof key === "string" && !keep.has(key)) store.delete(key);
    };
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error("Image cleanup aborted"));
  });
  for (const id of previews.keys()) if (!keep.has(id)) previews.delete(id);
}
