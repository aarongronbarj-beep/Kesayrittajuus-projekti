import Image from "next/image";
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
        <Link href="/kurssi" className="flex items-center gap-3">
          <Image
            src="/kesayrittajat-logo.png"
            alt="Kesäyrittäjät"
            width={302}
            height={176}
            priority
            className="h-10 w-auto"
          />
          <span className="hidden border-l border-ink/10 pl-3 font-bold leading-tight text-ink sm:block">
            Kesäyrittäjyysakatemia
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
