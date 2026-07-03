import Link from "next/link";

export default function CheckoutCancelPage() {
  return (
    <main className="mx-auto flex max-w-md flex-col items-center px-5 pt-20 text-center">
      <p className="text-5xl">😅</p>
      <h1 className="mt-4 font-display text-2xl font-bold text-ink">Checkout cancelled</h1>
      <p className="mt-2 text-ink/70">No worries — your sticker is still saved. You can try the anime upgrade anytime.</p>
      <Link
        href="/gallery"
        className="mt-6 rounded-full bg-ink px-6 py-3 font-display text-sm font-semibold text-white shadow-sticker"
      >
        Back to gallery
      </Link>
    </main>
  );
}
