import Link from "next/link";
import { logout } from "@/app/(auth)/actions";

export default function Header({
  firstName,
}: {
  firstName?: string | null;
}) {
  return (
    <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-ink/5">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link href="/kurssi" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-white font-bold">
            K
          </span>
          <span className="font-bold text-ink leading-tight">
            Kesäyrittäjyysakatemia
            <span className="block text-[11px] font-medium text-ink-muted -mt-0.5">
              Kesäyrittäjät.fi
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-3">
          {firstName ? (
            <span className="hidden sm:block text-sm text-ink-soft">
              Moikka, <strong className="text-ink">{firstName}</strong>! 👋
            </span>
          ) : null}
          <form action={logout}>
            <button
              type="submit"
              className="rounded-pill border border-ink/10 bg-white px-4 py-1.5 text-sm font-semibold text-ink-soft transition hover:border-brand hover:text-brand cursor-pointer"
            >
              Kirjaudu ulos
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
