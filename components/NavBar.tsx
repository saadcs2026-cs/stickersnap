import Link from "next/link";

export default function NavBar() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex justify-center px-4 pb-4">
      <div className="flex items-center gap-2 rounded-full border-[3px] border-ink bg-white px-3 py-2 shadow-sticker">
        <Link
          href="/"
          className="rounded-full px-4 py-2 font-display text-sm font-semibold text-ink transition hover:bg-cream"
        >
          📸 Snap
        </Link>
        <Link
          href="/gallery"
          className="rounded-full px-4 py-2 font-display text-sm font-semibold text-ink transition hover:bg-cream"
        >
          🗂️ Gallery
        </Link>
      </div>
    </nav>
  );
}
