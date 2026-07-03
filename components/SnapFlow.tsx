"use client";

import { useRef, useState } from "react";
import Image from "next/image";

type FlowState = "idle" | "processing" | "preview" | "error";

export default function SnapFlow() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<FlowState>("idle");
  const [stickerUrl, setStickerUrl] = useState<string | null>(null);
  const [stickerId, setStickerId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>("");

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setState("processing");
    setErrorMsg("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", { method: "POST", body: formData });
      if (!res.ok) throw new Error(await res.text());

      const data = (await res.json()) as { id: string; stickerUrl: string };
      setStickerId(data.id);
      setStickerUrl(data.stickerUrl);
      setState("preview");
    } catch (err) {
      console.error(err);
      setErrorMsg("Couldn't turn that into a sticker. Try a clearer photo, or try again.");
      setState("error");
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function reset() {
    setState("idle");
    setStickerUrl(null);
    setStickerId(null);
  }

  return (
    <div className="mt-8 w-full">
      {state === "idle" && (
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex w-full flex-col items-center gap-3 rounded-3xl border-[3px] border-dashed border-ink/40 bg-white/60 px-6 py-12 transition hover:border-bubblegum hover:bg-white"
        >
          <span className="text-5xl">📷</span>
          <span className="font-display text-lg font-semibold">Take or upload a photo</span>
          <span className="text-sm text-ink/50">Works with your camera or your gallery</span>
        </button>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />

      {state === "processing" && (
        <div className="flex flex-col items-center gap-4 rounded-3xl border-[3px] border-ink bg-white px-6 py-16 shadow-sticker">
          <div className="h-14 w-14 animate-wiggle rounded-2xl bg-goldenrod" />
          <p className="font-display font-semibold">Peeling your sticker...</p>
        </div>
      )}

      {state === "error" && (
        <div className="rounded-3xl border-[3px] border-ink bg-white px-6 py-8 text-center shadow-sticker">
          <p className="font-display font-semibold text-bubblegum">Oops!</p>
          <p className="mt-1 text-sm text-ink/70">{errorMsg}</p>
          <button
            onClick={reset}
            className="mt-4 rounded-full bg-ink px-6 py-2 font-display text-sm font-semibold text-white"
          >
            Try again
          </button>
        </div>
      )}

      {state === "preview" && stickerUrl && stickerId && (
        <div className="flex flex-col items-center gap-4 rounded-3xl border-[3px] border-ink bg-white px-6 py-8 shadow-sticker">
          <div className="animate-peel">
            <Image
              src={stickerUrl}
              alt="Your new sticker"
              width={220}
              height={220}
              className="drop-shadow-[0_6px_0_rgba(36,28,21,0.15)]"
              unoptimized
            />
          </div>
          <p className="font-display font-semibold">Added to your collection! 🎉</p>
          <div className="flex w-full gap-3">
            <a
              href={`/sticker/${stickerId}`}
              className="flex-1 rounded-full bg-grape px-4 py-3 text-center font-display text-sm font-semibold text-white shadow-sticker active:translate-y-1 active:shadow-none"
            >
              View sticker
            </a>
            <button
              onClick={reset}
              className="flex-1 rounded-full bg-mint px-4 py-3 font-display text-sm font-semibold text-ink shadow-sticker active:translate-y-1 active:shadow-none"
            >
              Snap another
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
