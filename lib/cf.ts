import { getRequestContext } from "@cloudflare/next-on-pages";

// Shape of the bindings declared in wrangler.toml.
export interface Env {
  DB: D1Database;
  STICKER_BUCKET: R2Bucket;
  PUBLIC_R2_URL: string;
  REMBG_SERVICE_URL: string;
  REPLICATE_API_TOKEN: string;
  PADDLE_API_KEY: string;
  PADDLE_WEBHOOK_SECRET: string;
  PADDLE_ANIME_PRICE_ID: string;
}

/**
 * Grabs the live Cloudflare bindings (D1, R2, env vars) inside any
 * app/api/*.ts route running on the edge runtime.
 */
export function getEnv(): Env {
  const ctx = getRequestContext();
  return ctx.env as unknown as Env;
}
