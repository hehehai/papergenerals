import type { PieceSetDesigns, SetPieceType } from "@papergenerals/game";
import { client } from "@/lib/orpc";
import { getGuestIdentity } from "./guest";
import { getImageBlob, putImageBlob, sourceBlob } from "./image-assets";
import { renderCollageArt } from "./image-layers";

/** Finish all renders and uploads before making a saved set available to rooms. */
export async function saveCollages(
  designs: PieceSetDesigns,
  signedIn: boolean
) {
  const result: PieceSetDesigns = { ...designs, pieces: { ...designs.pieces } };
  const sources = new Set<string>(),
    renders = new Set<string>();
  for (const [type, design] of Object.entries(designs.pieces)) {
    if (!design?.collage) continue;
    const art = await renderCollageArt(design, type as SetPieceType);
    result.pieces[type as SetPieceType] = { ...design, art, display: "paper" };
    for (const layer of design.collage.images) sources.add(layer.source);
    renders.add(art.url);
    renders.add(art.urlB);
  }
  if (signedIn)
    for (const id of sources) {
      const blob = await sourceBlob(id);
      const uploaded = await client.app.workshop.source({
        file: new File([blob], `${id}.png`, { type: "image/png" }),
      });
      if (uploaded.id !== id) throw new Error("Source upload mismatch");
    }
  // Guests' daily upload quota is counted per device id (and per IP).
  const guestId = signedIn ? undefined : getGuestIdentity().id;
  for (const url of renders) {
    const id = url.split("/").at(-1)!.slice(0, -4);
    const blob = await getImageBlob(id);
    if (!blob) throw new Error("Render missing");
    const uploaded = await client.app.workshop.publish({
      file: new File([blob], `${id}.png`, { type: "image/png" }),
      guestId,
    });
    if (uploaded.url !== url) throw new Error("Render upload mismatch");
    await putImageBlob(blob);
  }
  return result;
}
