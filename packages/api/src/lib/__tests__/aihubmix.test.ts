import { describe, expect, it } from "vite-plus/test";
import {
  AihubmixError,
  aihubmixImageToImage,
  bytesToBase64,
  findImageInResponse,
  loadFoundImage,
  sniffImageType,
} from "../aihubmix";

const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, ...Array(200).fill(7)]);
const PNG = new Uint8Array([
  0x89,
  0x50,
  0x4e,
  0x47,
  0x0d,
  0x0a,
  0x1a,
  0x0a,
  ...Array(200).fill(1),
]);
const JPEG_B64 = bytesToBase64(JPEG);

describe("findImageInResponse", () => {
  it("reads doubao's output[0].bytesBase64", () => {
    expect(
      findImageInResponse({ output: [{ bytesBase64: JPEG_B64 }] })
    ).toEqual({ kind: "base64", data: JPEG_B64 });
  });

  it("also understands b64_json, data URLs and https URLs", () => {
    expect(findImageInResponse({ data: [{ b64_json: JPEG_B64 }] })).toEqual({
      kind: "base64",
      data: JPEG_B64,
    });
    expect(
      findImageInResponse({ output: `data:image/jpeg;base64,${JPEG_B64}` })
    ).toEqual({ kind: "base64", data: JPEG_B64 });
    expect(
      findImageInResponse({ output: [{ url: "https://x.example/a.jpeg" }] })
    ).toEqual({ kind: "url", url: "https://x.example/a.jpeg" });
  });

  it("returns null when there is no image", () => {
    expect(findImageInResponse({ output: [] })).toBeNull();
    expect(findImageInResponse({ error: { message: "nope" } })).toBeNull();
    expect(findImageInResponse({ output: [{ url: "http://x/a" }] })).toBeNull();
    expect(findImageInResponse(null)).toBeNull();
  });
});

describe("loadFoundImage / sniffImageType", () => {
  it("accepts real image bytes", async () => {
    expect(sniffImageType(JPEG)).toBe("image/jpeg");
    expect(sniffImageType(PNG)).toBe("image/png");
    const img = await loadFoundImage({ kind: "base64", data: JPEG_B64 });
    expect(img.type).toBe("image/jpeg");
    expect(img.bytes).toEqual(JPEG);
  });

  it("rejects non-images", async () => {
    await expect(
      loadFoundImage({ kind: "base64", data: btoa("<html>error</html>") })
    ).rejects.toBeInstanceOf(AihubmixError);
    await expect(
      loadFoundImage({ kind: "base64", data: "%%%not base64" })
    ).rejects.toBeInstanceOf(AihubmixError);
  });
});

describe("aihubmixImageToImage", () => {
  const image = { bytes: PNG, type: "image/png" };

  it("posts the doubao predictions body and decodes the reply", async () => {
    let seen: { url: string; init: RequestInit } | null = null;
    const fetchImpl = (async (url: string, init: RequestInit) => {
      seen = { url, init };
      return Response.json({ output: [{ bytesBase64: JPEG_B64 }] });
    }) as unknown as typeof fetch;
    const out = await aihubmixImageToImage({
      apiKey: "sk-test",
      image,
      prompt: "draw",
      fetchImpl,
    });
    expect(out.type).toBe("image/jpeg");
    expect(seen!.url).toBe(
      "https://aihubmix.com/v1/models/doubao/doubao-seedream-5-0-flash/predictions"
    );
    const headers = seen!.init.headers as Record<string, string>;
    expect(headers.Authorization).toBe("Bearer sk-test");
    const body = JSON.parse(seen!.init.body as string);
    expect(body).toEqual({
      input: {
        image: `data:image/png;base64,${bytesToBase64(PNG)}`,
        prompt: "draw",
        size: "1K",
        stream: false,
        response_format: "b64_json",
        watermark: false,
      },
    });
  });

  it("errors carry only the status, never the key or body", async () => {
    const fetchImpl = (async () =>
      new Response("bad key sk-test echoed", {
        status: 401,
      })) as unknown as typeof fetch;
    const error = await aihubmixImageToImage({
      apiKey: "sk-test",
      image,
      prompt: "draw",
      fetchImpl,
    }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(AihubmixError);
    expect((error as Error).message).toBe("HTTP 401");
  });

  it("times out", async () => {
    const fetchImpl = ((_url: string, init: RequestInit) =>
      new Promise((_, reject) => {
        init.signal!.addEventListener("abort", () =>
          reject(init.signal!.reason)
        );
      })) as unknown as typeof fetch;
    const error = await aihubmixImageToImage({
      apiKey: "sk-test",
      image,
      prompt: "draw",
      fetchImpl,
      timeoutMs: 20,
    }).catch((e: unknown) => e);
    expect((error as Error).message).toBe("request timed out");
  });

  it("a reply without an image is an error", async () => {
    const fetchImpl = (async () =>
      Response.json({ output: [] })) as unknown as typeof fetch;
    await expect(
      aihubmixImageToImage({ apiKey: "k", image, prompt: "p", fetchImpl })
    ).rejects.toThrow("reply has no image");
  });
});
