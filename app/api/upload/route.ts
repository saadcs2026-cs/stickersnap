export const runtime = "edge";

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { getEnv } from "@/lib/cf";
import { uploadToR2 } from "@/lib/r2";
import { stickerize } from "@/lib/stickerize";
import { createSticker, ensureUser } from "@/lib/db";
import { currentUser } from "@clerk/nextjs/server";

export async function POST(req: NextRequest) {
  const { userId } = auth();
  if (!userId) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const env = getEnv();
  const id = crypto.randomUUID();

  try {
    const user = await currentUser();
    await ensureUser(env.DB, userId, user?.emailAddresses?.[0]?.emailAddress ?? "");

    const originalBytes = await file.arrayBuffer();
    const contentType = file.type || "image/jpeg";

    // 1. Save the raw upload to R2 (kept so the anime conversion can reuse it later).
    const originalUrl = await uploadToR2(env, `originals/${id}.jpg`, originalBytes, contentType);

    // 2. Send to the self-hosted rembg service: bg removal + white sticker border.
    const stickerBytes = await stickerize(env, originalBytes, contentType);

    // 3. Save the processed sticker to R2.
    const stickerUrl = await uploadToR2(env, `stickers/${id}.png`, stickerBytes, "image/png");

    // 4. Record it in D1.
    await createSticker(env.DB, {
      id,
      user_id: userId,
      original_image_url: originalUrl,
      sticker_image_url: stickerUrl,
      status: "ready",
    });

    return NextResponse.json({ id, stickerUrl });
  } catch (err) {
    console.error("Upload/stickerize failed:", err);
    return NextResponse.json({ error: "Failed to create sticker" }, { status: 500 });
  }
}
