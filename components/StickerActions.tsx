"use client";

import { useState } from "react";
import Image from "next/image";
import type { Sticker } from "@/lib/db";

export default function StickerActions({ sticker }: { sticker: Sticker }) {
  const [loadingAnime, setLoadingAnime] = useState(false);

  async function handleShare() {
    try {
      const res = await fetch(sticker.sticker_image_url);
      const blob = await res.blob();
      const file = new File([blob], "sticker.png", { type: "image/png" });

      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "My StickerSnap sticker" });
      } else {
        // Fallback: just open the image so the user can save/share manually.
        window.open(sticker.sticker_image_url, "_blank");
      }
    } catch (err) {
      console.error("Share failed:", err);
    }
  }

  function handleDownload() {
    const a = document.createElement("a");
    a.href = sticker.sticker_image_url;
    a.download = "stickersnap.png";
    a.click();
  }

  async function handleMakeAnime() {
    setLoadingAnime(true);
    try {
      const res = await fetch("/api/anime/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stickerId: sticker.id }),
      });
      if (!res.ok) throw new Error(await res.text());
      const { checkoutUrl } = (await res.json()) as { checkoutUrl: string };
      window.location.href = checkoutUrl;
    } catch (err) {
      console.error(err);
      setLoadingAnime(false);
      alert("Couldn't start checkout. Please try again.");
    }
  }

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="sticker-card w-full p-8 shadow-sticker-lg">
        <div className="relative mx-auto h-56 w-56">
          <Image src={sticker.sticker_image_url} alt="Sticker" fill className="object-contain" unoptimized />
        </div>
      </div>

      <div className="flex w-full gap-3">
        <button
          onClick={handleShare}
          className="flex-1 rounded-full bg-grape px-4 py-3 font-display text-sm font-semibold text-white shadow-sticker active:translate-y-1 active:shadow-none"
        >
          Share
        </button>
        <button
          onClick={handleDownload}
          className="flex-1 rounded-full bg-mint px-4 py-3 font-display text-sm font-semibold text-ink shadow-sticker active:translate-y-1 active:shadow-none"
        >
          Download
        </button>
      </div>

      {sticker.is_anime === 0 && (
        <button
          onClick={handleMakeAnime}
          disabled={loadingAnime}
          className="w-full rounded-full bg-tangerine px-4 py-3 font-display text-sm font-semibold text-white shadow-sticker active:translate-y-1 active:shadow-none disabled:opacity-60"
        >
          {loadingAnime ? "Opening checkout..." : "Make it Anime ✨"}
        </button>
      )}
    </div>
  );
}
