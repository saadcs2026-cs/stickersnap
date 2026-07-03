import type { Env } from "./cf";

/**
 * Uploads a binary image to R2 and returns its public URL.
 * `key` should be something like `originals/<uuid>.png` or `stickers/<uuid>.png`.
 */
export async function uploadToR2(
  env: Env,
  key: string,
  data: ArrayBuffer | Uint8Array,
  contentType: string
): Promise<string> {
  await env.STICKER_BUCKET.put(key, data, {
    httpMetadata: { contentType },
  });
  return `${env.PUBLIC_R2_URL}/${key}`;
}

export async function fetchFromR2(env: Env, key: string): Promise<R2ObjectBody | null> {
  return env.STICKER_BUCKET.get(key);
}

export function r2KeyFromUrl(env: Env, url: string): string {
  return url.replace(`${env.PUBLIC_R2_URL}/`, "");
}
