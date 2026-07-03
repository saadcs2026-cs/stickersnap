export const runtime = "edge";

import { NextRequest, NextResponse } from "next/server";
import { getEnv } from "@/lib/cf";
import { verifyPaddleSignature } from "@/lib/paddle";
import { generateAnimeSticker } from "@/lib/replicate";
import { getPaymentById, markPaymentPaid, getStickerById, createSticker, updateStickerStatus } from "@/lib/db";
import { uploadToR2 } from "@/lib/r2";

export async function POST(req: NextRequest) {
  const env = getEnv();
  const rawBody = await req.text();
  const signature = req.headers.get("paddle-signature");

  const valid = await verifyPaddleSignature(rawBody, signature, env.PADDLE_WEBHOOK_SECRET);
  if (!valid) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const event = JSON.parse(rawBody) as {
    event_type: string;
    data: {
      id: string; // paddle transaction id
      custom_data?: { payment_id?: string; user_id?: string };
    };
  };

  if (event.event_type !== "transaction.completed") {
    // Ignore everything else (transaction.created, etc.) — ack so Paddle stops retrying.
    return NextResponse.json({ received: true });
  }

  const paymentId = event.data.custom_data?.payment_id;
  if (!paymentId) {
    return NextResponse.json({ error: "Missing payment_id in custom_data" }, { status: 400 });
  }

  const payment = await getPaymentById(env.DB, paymentId);
  if (!payment) {
    return NextResponse.json({ error: "Unknown payment" }, { status: 404 });
  }

  await markPaymentPaid(env.DB, paymentId, event.data.id);

  const originalSticker = await getStickerById(env.DB, payment.sticker_id);
  if (!originalSticker) {
    return NextResponse.json({ error: "Original sticker not found" }, { status: 404 });
  }

  // Create a placeholder "processing" sticker row immediately so the UI can show progress,
  // then fill it in once Replicate finishes (this can take 10-60s).
  const animeId = crypto.randomUUID();
  await createSticker(env.DB, {
    id: animeId,
    user_id: originalSticker.user_id,
    original_image_url: originalSticker.original_image_url,
    sticker_image_url: originalSticker.sticker_image_url, // placeholder until real result is ready
    is_anime: 1,
    source_sticker_id: originalSticker.id,
    status: "processing",
  });

  try {
    const animeImageUrl = await generateAnimeSticker(env, originalSticker.sticker_image_url);

    // Pull the generated image down and store our own copy in R2 (don't depend on Replicate's URL long-term).
    const imgRes = await fetch(animeImageUrl);
    const imgBytes = await imgRes.arrayBuffer();
    const r2Url = await uploadToR2(env, `stickers/${animeId}.png`, imgBytes, "image/png");

    await updateStickerStatus(env.DB, animeId, "ready", r2Url);
  } catch (err) {
    console.error("Anime generation failed:", err);
    await updateStickerStatus(env.DB, animeId, "failed");
  }

  return NextResponse.json({ received: true });
}
