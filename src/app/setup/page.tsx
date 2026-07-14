import type { Metadata } from "next";

export const metadata: Metadata = { title: "Asennus kesken" };

const steps = [
  {
    title: "Luo Supabase-projekti",
    body: "Mene osoitteeseen supabase.com/dashboard ja luo uusi projekti. Valitse regioniksi EU (esim. eu-north-1, Tukholma) tietosuojavaatimusten täyttämiseksi.",
  },
  {
    title: "Aja tietokantamigraatio",
    body: "Avaa projektin SQL Editor ja aja tiedoston supabase/migrations/0001_init.sql sisältö. Se luo profiilit, edistymistaulun ja tietoturvasäännöt (RLS).",
  },
  {
    title: "Kopioi avaimet .env.local-tiedostoon",
    body: "Project Settings → API: kopioi Project URL kohtaan NEXT_PUBLIC_SUPABASE_URL ja anon public -avain kohtaan NEXT_PUBLIC_SUPABASE_ANON_KEY.",
  },
  {
    title: "Käynnistä sovellus uudelleen",
    body: "Pysäytä dev-palvelin ja käynnistä se uudelleen (npm run dev), jotta uudet ympäristömuuttujat latautuvat.",
  },
];

export default function SetupPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10">
      <div className="w-full max-w-xl rounded-card bg-white p-6 sm:p-8 card-shadow">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-2xl">
          🛠️
        </div>
        <h1 className="mb-2 text-2xl font-extrabold text-ink">
          Melkein valmista – Supabase puuttuu vielä
        </h1>
        <p className="mb-6 text-sm text-ink-soft">
          Sisältö (Sanity) on jo kytketty. Autentikaatio ja edistymisen seuranta
          tarvitsevat Supabase-projektin. Tee nämä neljä vaihetta:
        </p>
        <ol className="space-y-4">
          {steps.map((step, i) => (
            <li key={step.title} className="flex gap-3">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
                {i + 1}
              </span>
              <div>
                <p className="font-semibold text-ink">{step.title}</p>
                <p className="text-sm text-ink-soft">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
