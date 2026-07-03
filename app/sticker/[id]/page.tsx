import { auth } from "@clerk/nextjs/server";
import { redirect, notFound } from "next/navigation";
import { getEnv } from "@/lib/cf";
import { getStickerById } from "@/lib/db";
import StickerActions from "@/components/StickerActions";

export const runtime = "edge";

export default async function StickerDetailPage({ params }: { params: { id: string } }) {
  const { userId } = auth();
  if (!userId) redirect("/");

  const env = getEnv();
  const sticker = await getStickerById(env.DB, params.id);
  if (!sticker || sticker.user_id !== userId) notFound();

  return (
    <main className="mx-auto max-w-md px-5 pt-10">
      <StickerActions sticker={sticker} />
    </main>
  );
}
