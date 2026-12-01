import type { Metadata } from "next";
import Link from "next/link";
import { requestPasswordReset } from "../actions";

export const metadata: Metadata = { title: "Unohtunut salasana" };

const ERRORS: Record<string, string> = {
  puuttuu: "Kirjoita sähköpostiosoitteesi.",
  liikaa: "Liikaa yrityksiä lyhyessä ajassa. Odota hetki ja yritä uudelleen.",
  linkki:
    "Palautuslinkki on vanhentunut tai jo käytetty. Pyydä uusi linkki alta.",
};

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ virhe?: string; lahetetty?: string; email?: string }>;
}) {
  const { virhe, lahetetty, email } = await searchParams;
  const error = virhe ? (ERRORS[virhe] ?? null) : null;

  return (
    <div className="w-full max-w-md rounded-card bg-white p-6 sm:p-8 card-shadow">
      <h2 className="mb-1 text-xl font-bold text-ink">Unohtuiko salasana?</h2>

      {lahetetty ? (
        <>
          <div className="mt-4 rounded-card bg-mint px-4 py-4 text-sm text-ink-soft">
            <p className="font-semibold text-ink">Tarkista sähköpostisi 📬</p>
            <p className="mt-1">
              Jos osoitteella{email ? <strong className="text-ink"> {email}</strong> : null}{" "}
              on tunnus, lähetimme siihen linkin, jolla voit asettaa uuden
              salasanan. Katso myös roskapostikansio.
            </p>
          </div>
          <p className="mt-6 text-center text-sm text-ink-soft">
            <Link href="/kirjaudu" className="font-semibold text-brand hover:text-brand-dark">
              ← Takaisin kirjautumiseen
            </Link>
          </p>
        </>
      ) : (
        <>
          <p className="mb-6 text-sm text-ink-soft">
            Kirjoita sähköpostiosoite, jolla rekisteröidyit. Lähetämme sinulle
            linkin uuden salasanan asettamiseen.
          </p>

          {error ? (
            <p
              role="alert"
              className="mb-4 rounded-card bg-accent-soft px-4 py-3 text-sm font-medium text-accent-dark"
            >
              {error}
            </p>
          ) : null}

          <form action={requestPasswordReset} className="space-y-4">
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
                defaultValue={email}
                className="w-full rounded-card border border-ink/15 bg-white px-4 py-2.5 text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/25"
                placeholder="etunimi@esimerkki.fi"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-pill bg-brand px-6 py-3 font-bold text-white transition hover:bg-brand-dark cursor-pointer"
            >
              Lähetä palautuslinkki
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-soft">
            Muistitko sittenkin?{" "}
            <Link href="/kirjaudu" className="font-semibold text-brand hover:text-brand-dark">
              Kirjaudu sisään
            </Link>
          </p>
        </>
      )}
    </div>
  );
}
