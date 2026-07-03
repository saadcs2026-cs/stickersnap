export const runtime = "edge";

import { NextRequest, NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { getEnv } from "@/lib/cf";
import { getStickerById, createPayment } from "@/lib/db";
import { createPaddleCheckout } from "@/lib/paddle";

export async function POST(req: NextRequest) {
  const { userId } = auth();
  if (!userId) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const { stickerId } = (await req.json()) as { stickerId: string };
  const env = getEnv();

  const sticker = await getStickerById(env.DB, stickerId);
  if (!sticker || sticker.user_id !== userId) {
    return NextResponse.json({ error: "Sticker not found" }, { status: 404 });
  }

  const user = await currentUser();
  const email = user?.emailAddresses?.[0]?.emailAddress ?? "";

  const paymentId = crypto.randomUUID();
  await createPayment(env.DB, {
    id: paymentId,
    user_id: userId,
    sticker_id: stickerId,
    amount: "1.99",
  });

  try {
    const checkoutUrl = await createPaddleCheckout(env, {
      priceId: env.PADDLE_ANIME_PRICE_ID,
      paymentId,
      userId,
      customerEmail: email,
    });
    return NextResponse.json({ checkoutUrl });
  } catch (err) {
    console.error("Paddle checkout failed:", err);
    return NextResponse.json({ error: "Checkout failed" }, { status: 500 });
  }
}
