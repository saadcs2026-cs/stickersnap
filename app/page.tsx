import { auth } from "@clerk/nextjs/server";
import { SignInButton } from "@clerk/nextjs";
import SnapFlow from "@/components/SnapFlow";

export default function HomePage() {
  const { userId } = auth();

  return (
    <main className="mx-auto flex max-w-md flex-col items-center px-5 pt-10 text-center">
      <h1 className="font-display text-4xl font-bold leading-tight text-ink">
        Snap it.
        <br />
        <span className="text-bubblegum">Sticker</span> it.
      </h1>
      <p className="mt-3 text-ink/70">
        Point your camera at anything — a street cat, your coffee, your shoe — and peel out a sticker in seconds.
      </p>

      {userId ? (
        <SnapFlow />
      ) : (
        <div className="mt-10 w-full rounded-3xl border-[3px] border-ink bg-white p-6 shadow-sticker">
          <p className="font-display text-lg font-semibold">Sign in to start your collection</p>
          <p className="mt-1 text-sm text-ink/60">Your stickers are saved to your account so you never lose them.</p>
          <SignInButton mode="modal">
            <button className="mt-4 w-full rounded-full bg-bubblegum px-6 py-3 font-display font-semibold text-white shadow-sticker transition active:translate-y-1 active:shadow-none">
              Sign in / Sign up
            </button>
          </SignInButton>
        </div>
      )}
    </main>
  );
}
