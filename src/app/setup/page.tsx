import type { Metadata } from "next";

export const metadata: Metadata = { title: "Asennus kesken" };

const steps = [
  {
    title: "Luo Nhost-projekti",
    body: "Mene osoitteeseen app.nhost.io ja luo uusi projekti. Valitse regioniksi EU (eu-central-1) tietosuojavaatimusten täyttämiseksi.",
  },
  {
    title: "Vie tietokanta ja käyttöoikeudet",
    body: "Linkitä repo (nhost link) ja aja nhost project up. Se luo module_progress-taulun ja Hasuran käyttöoikeudet nhost/-kansion migraatioista ja metadatasta. Ohjeet: nhost/README.md.",
  },
  {
    title: "Kopioi tunnukset .env.local-tiedostoon",
    body: "Projektin asetuksista: kopioi Subdomain kohtaan NHOST_SUBDOMAIN ja Region kohtaan NHOST_REGION (eu-central-1).",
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
          Melkein valmista – Nhost puuttuu vielä
        </h1>
        <p className="mb-6 text-sm text-ink-soft">
          Sisältö (Sanity) on jo kytketty. Autentikaatio ja edistymisen seuranta
          tarvitsevat Nhost-projektin. Tee nämä neljä vaihetta:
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
