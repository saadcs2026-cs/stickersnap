import type { Env } from "./cf";

/**
 * Sends an image to the self-hosted rembg FastAPI service and gets back
 * a transparent-background PNG with a white sticker border already applied.
 * (Border compositing is done in the Python service — see /rembg-service/main.py —
 * because Workers' edge runtime has no image-manipulation library available.)
 */
export async function stickerize(env: Env, imageBytes: ArrayBuffer, contentType: string): Promise<ArrayBuffer> {
  const form = new FormData();
  form.append("file", new Blob([imageBytes], { type: contentType }), "upload.png");
  form.append("border_width", "14"); // px, tweak for thicker/thinner sticker edge

  const res = await fetch(`${env.REMBG_SERVICE_URL}/stickerize`, {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`rembg service failed (${res.status}): ${text}`);
  }

  return res.arrayBuffer();
}
