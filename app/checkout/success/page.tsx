import Link from "next/link";

export default function CheckoutSuccessPage() {
  return (
    <main className="mx-auto flex max-w-md flex-col items-center px-5 pt-20 text-center">
      <p className="text-5xl">🎨✨</p>
      <h1 className="mt-4 font-display text-2xl font-bold text-ink">Payment received!</h1>
      <p className="mt-2 text-ink/70">
        Your anime sticker is being generated — this usually takes under a minute. It'll appear in your gallery as soon as it's ready.
      </p>
      <Link
        href="/gallery"
        className="mt-6 rounded-full bg-bubblegum px-6 py-3 font-display text-sm font-semibold text-white shadow-sticker"
      >
        Go to gallery
      </Link>
    </main>
  );
}
