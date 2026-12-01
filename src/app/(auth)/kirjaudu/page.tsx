import type { Metadata } from "next";
import Link from "next/link";
import { login } from "../actions";

export const metadata: Metadata = { title: "Kirjaudu sisään" };

const ERRORS: Record<string, string> = {
  puuttuu: "Täytä sekä sähköposti että salasana.",
  kirjautuminen: "Kirjautuminen epäonnistui. Tarkista sähköposti ja salasana.",
  liikaa: "Liikaa yrityksiä lyhyessä ajassa. Odota hetki ja yritä uudelleen.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ virhe?: string; seuraava?: string }>;
}) {
  const { virhe, seuraava } = await searchParams;
  const error = virhe ? ERRORS[virhe] ?? ERRORS.kirjautuminen : null;

  return (
    <div className="w-full max-w-md rounded-card bg-white p-6 sm:p-8 card-shadow">
      <h2 className="mb-1 text-xl font-bold text-ink">Kirjaudu sisään</h2>
      <p className="mb-6 text-sm text-ink-soft">
        Jatka siitä, mihin jäit – edistymisesi on tallessa.
      </p>

      {error ? (
        <p
          role="alert"
          className="mb-4 rounded-card bg-accent-soft px-4 py-3 text-sm font-medium text-accent-dark"
        >
          {error}
        </p>
      ) : null}

      <form action={login} className="space-y-4">
        <input type="hidden" name="seuraava" value={seuraava ?? "/kurssi"} />
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-semibold text-ink">
            Sähköposti
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className="w-full rounded-card border border-ink/15 bg-white px-4 py-2.5 text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/25"
            placeholder="etunimi@esimerkki.fi"
          />
        </div>
        <div>
          <div className="mb-1 flex items-baseline justify-between gap-2">
            <label htmlFor="password" className="block text-sm font-semibold text-ink">
              Salasana
            </label>
            <Link
              href="/unohtunut-salasana"
              className="text-xs font-semibold text-brand hover:text-brand-dark"
            >
              Unohtuiko salasana?
            </Link>
          </div>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="w-full rounded-card border border-ink/15 bg-white px-4 py-2.5 text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/25"
            placeholder="••••••••"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-pill bg-brand px-6 py-3 font-bold text-white transition hover:bg-brand-dark cursor-pointer"
        >
          Kirjaudu sisään
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-soft">
        Eikö sinulla ole vielä tunnusta?{" "}
        <Link
          href="/rekisteroidy"
          className="font-semibold text-brand hover:text-brand-dark"
        >
          Aloita maksuton kurssi
        </Link>
      </p>
    </div>
  );
}
