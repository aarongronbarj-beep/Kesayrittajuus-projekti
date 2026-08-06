import type { Metadata } from "next";
import Link from "next/link";
import { register } from "../actions";

export const metadata: Metadata = { title: "Aloita maksuton kurssi" };

const ERRORS: Record<string, string> = {
  puuttuu: "Täytä kaikki kentät.",
  salasana: "Salasana on liian lyhyt. Kokeile pidempää salasanaa (esim. 10+ merkkiä).",
  olemassa: "Tällä sähköpostilla on jo tunnus. Kirjaudu sisään.",
  liikaa: "Liikaa yrityksiä lyhyessä ajassa. Odota hetki ja yritä uudelleen.",
  rekisterointi: "Rekisteröityminen epäonnistui. Yritä hetken päästä uudelleen.",
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ virhe?: string }>;
}) {
  const { virhe } = await searchParams;
  const error = virhe ? ERRORS[virhe] ?? ERRORS.rekisterointi : null;

  return (
    <div className="w-full max-w-md rounded-card bg-white p-6 sm:p-8 card-shadow">
      <h2 className="mb-1 text-xl font-bold text-ink">Aloita maksuton kurssi</h2>
      <p className="mb-6 text-sm text-ink-soft">
        Luo tunnus, niin edistymisesi tallentuu ja saat lopuksi todistuksen.
      </p>

      {error ? (
        <p
          role="alert"
          className="mb-4 rounded-card bg-accent-soft px-4 py-3 text-sm font-medium text-accent-dark"
        >
          {error}
        </p>
      ) : null}

      <form action={register} className="space-y-4">
        <div>
          <label htmlFor="firstName" className="mb-1 block text-sm font-semibold text-ink">
            Etunimi
          </label>
          <input
            id="firstName"
            name="firstName"
            type="text"
            required
            autoComplete="given-name"
            className="w-full rounded-card border border-ink/15 bg-white px-4 py-2.5 text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/25"
            placeholder="Etunimesi"
          />
        </div>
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
          <label htmlFor="password" className="mb-1 block text-sm font-semibold text-ink">
            Salasana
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
          className="w-full rounded-pill bg-accent px-6 py-3 font-bold text-white transition hover:bg-accent-dark cursor-pointer"
        >
          Luo tunnus ja aloita 🚀
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-soft">
        Onko sinulla jo tunnus?{" "}
        <Link href="/kirjaudu" className="font-semibold text-brand hover:text-brand-dark">
          Kirjaudu sisään
        </Link>
      </p>
    </div>
  );
}
