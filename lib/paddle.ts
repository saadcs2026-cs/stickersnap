import type { Env } from "./cf";

/**
 * Creates a Paddle transaction for a one-time "Make it Anime" purchase.
 * Returns a checkout URL to redirect the user to (hosted checkout).
 * See: https://developer.paddle.com/api-reference/transactions/create-transaction
 */
export async function createPaddleCheckout(
  env: Env,
  params: { priceId: string; paymentId: string; userId: string; customerEmail: string }
): Promise<string> {
  const res = await fetch("https://api.paddle.com/transactions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.PADDLE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      items: [{ price_id: params.priceId, quantity: 1 }],
      customer: { email: params.customerEmail },
      custom_data: { payment_id: params.paymentId, user_id: params.userId },
      collection_mode: "automatic",
    }),
  });

  if (!res.ok) {
    throw new Error(`Paddle checkout creation failed: ${await res.text()}`);
  }

  const data = await res.json<{ data: { id: string; checkout: { url: string } } }>();
  return data.data.checkout.url;
}

/**
 * Verifies the `Paddle-Signature` header on incoming webhooks.
 * See: https://developer.paddle.com/webhooks/signature-verification
 */
export async function verifyPaddleSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string
): Promise<boolean> {
  if (!signatureHeader) return false;

  const parts = Object.fromEntries(
    signatureHeader.split(";").map((p) => p.split("=") as [string, string])
  );
  const ts = parts["ts"];
  const receivedSig = parts["h1"];
  if (!ts || !receivedSig) return false;

  const signedPayload = `${ts}:${rawBody}`;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sigBuffer = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(signedPayload));
  const computedSig = [...new Uint8Array(sigBuffer)].map((b) => b.toString(16).padStart(2, "0")).join("");

  return computedSig === receivedSig;
}
