import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Vahvista sähköpostisi" };

export default async function ConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const { email } = await searchParams;

  return (
    <div className="w-full max-w-md rounded-card bg-white p-6 sm:p-8 text-center card-shadow">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-sky text-2xl">
        📬
      </div>
      <h2 className="mb-2 text-xl font-bold text-ink">Vahvista sähköpostisi</h2>
      <p className="text-sm leading-relaxed text-ink-soft">
        Lähetimme vahvistuslinkin osoitteeseen{" "}
        <strong className="text-ink">{email ?? "sähköpostiisi"}</strong>. Avaa
        viesti ja klikkaa linkkiä – sen jälkeen pääset aloittamaan kurssin.
      </p>
      <p className="mt-6 text-sm text-ink-soft">
        Vahvistitko jo?{" "}
        <Link href="/kirjaudu" className="font-semibold text-brand hover:text-brand-dark">
          Kirjaudu sisään
        </Link>
      </p>
    </div>
  );
}
