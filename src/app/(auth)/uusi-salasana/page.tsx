import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { resetPassword } from "../actions";

export const metadata: Metadata = { title: "Aseta uusi salasana" };

const ERRORS: Record<string, string> = {
  salasana: "Salasanan pitää olla vähintään 10 merkkiä pitkä.",
  vaihto: "Salasanan vaihto epäonnistui. Pyydä tarvittaessa uusi palautuslinkki.",
};

/**
 * Nhostin palautuslinkki ohjaa tänne muodossa
 * /uusi-salasana?refreshToken=...&type=passwordReset
 */
export default async function NewPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ refreshToken?: string; virhe?: string }>;
}) {
  const { refreshToken, virhe } = await searchParams;
  if (!refreshToken) redirect("/unohtunut-salasana?virhe=linkki");
  const error = virhe ? (ERRORS[virhe] ?? ERRORS.vaihto) : null;

  return (
    <div className="w-full max-w-md rounded-card bg-white p-6 sm:p-8 card-shadow">
      <h2 className="mb-1 text-xl font-bold text-ink">Aseta uusi salasana</h2>
      <p className="mb-6 text-sm text-ink-soft">
        Valitse uusi salasana. Pääset sen jälkeen suoraan jatkamaan kurssia.
      </p>

      {error ? (
        <p
          role="alert"
          className="mb-4 rounded-card bg-accent-soft px-4 py-3 text-sm font-medium text-accent-dark"
        >
          {error}
        </p>
      ) : null}

      <form action={resetPassword} className="space-y-4">
        <input type="hidden" name="refreshToken" value={refreshToken} />
        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-semibold text-ink">
            Uusi salasana
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={10}
            autoComplete="new-password"
            className="w-full rounded-card border border-ink/15 bg-white px-4 py-2.5 text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/25"
            placeholder="Vähintään 10 merkkiä"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-pill bg-brand px-6 py-3 font-bold text-white transition hover:bg-brand-dark cursor-pointer"
        >
          Tallenna uusi salasana
        </button>
      </form>
    </div>
  );
}
