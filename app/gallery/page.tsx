import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getEnv } from "@/lib/cf";
import { getStickersForUser } from "@/lib/db";

export const runtime = "edge";

export default async function GalleryPage() {
  const { userId } = auth();
  if (!userId) redirect("/");

  const env = getEnv();
  const stickers = await getStickersForUser(env.DB, userId);

  return (
    <main className="mx-auto max-w-md px-5 pt-10">
      <h1 className="font-display text-2xl font-bold text-ink">Your collection</h1>
      <p className="mt-1 text-sm text-ink/60">
        {stickers.length === 0 ? "Nothing here yet." : `${stickers.length} sticker${stickers.length === 1 ? "" : "s"} peeled so far.`}
      </p>

      {stickers.length === 0 ? (
        <div className="mt-8 rounded-3xl border-[3px] border-dashed border-ink/30 bg-white/60 px-6 py-14 text-center">
          <p className="text-4xl">🫙</p>
          <p className="mt-2 font-display font-semibold">Your jar is empty</p>
          <Link href="/" className="mt-4 inline-block rounded-full bg-bubblegum px-6 py-3 font-display text-sm font-semibold text-white shadow-sticker">
            Snap your first sticker
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4">
          {stickers.map((s) => (
            <Link
              key={s.id}
              href={`/sticker/${s.id}`}
              className="sticker-card flex flex-col items-center gap-2 p-3 shadow-sticker transition active:translate-y-1 active:shadow-none"
            >
              <div className="relative h-28 w-28">
                <Image src={s.sticker_image_url} alt="Sticker" fill className="object-contain" unoptimized />
              </div>
              {s.is_anime === 1 && (
                <span className="rounded-full bg-grape px-3 py-1 text-xs font-semibold text-white">Anime ✨</span>
              )}
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
