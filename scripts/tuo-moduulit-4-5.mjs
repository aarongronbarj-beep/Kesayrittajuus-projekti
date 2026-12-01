/**
 * Vie moduulien 4 ja 5 sisällön Sanityyn ja liittää ladattavat pohjat
 * moduulien 2 ja 3 latauslohkoihin.
 *
 * Vaatii kirjoitusoikeudellisen tokenin (Sanity → API → Tokens → Editor):
 *   SANITY_API_WRITE_TOKEN=... tiedostoon .env.local
 *
 * Ajo:
 *   node --env-file=.env.local scripts/tuo-moduulit-4-5.mjs           (esikatselu, ei muutoksia)
 *   node --env-file=.env.local scripts/tuo-moduulit-4-5.mjs --commit  (kirjoittaa Sanityyn)
 *
 * Sisällön lähde: scripts/sisalto/moduulit-4-5.txt → build_mutations.py → moduulit-4-5.json
 */
import { readFile } from "node:fs/promises";
import { createClient } from "@sanity/client";

// sanity exec ei välitä omia argumentteja luotettavasti, joten myös env-muuttuja käy.
const commit = process.argv.includes("--commit") || process.env.COMMIT === "1";
const token = process.env.SANITY_API_WRITE_TOKEN;

// 1) Kirjoitustoken .env.localista, tai
// 2) oma Sanity-kirjautuminen: ajetaan `sanity exec … --with-user-token` (ks. scripts/sanity.cli.js)
const client = token
  ? createClient({
      projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
      dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
      apiVersion: "2025-01-01",
      token,
      useCdn: false,
    })
  : await import("sanity/cli")
      .then(({ getCliClient }) => getCliClient({ apiVersion: "2025-01-01" }))
      .catch(() => {
        console.error(
          "Ei kirjoitusoikeutta: lisää SANITY_API_WRITE_TOKEN tai aja `sanity exec … --with-user-token`.",
        );
        process.exit(1);
      });

const dir = new URL("./sisalto/", import.meta.url);
const { mutations } = JSON.parse(
  await readFile(new URL("moduulit-4-5.json", dir), "utf8"),
);

// Ladattavat pohjat → olemassa olevat latauslohkot (moduuli, lohkon _key, tiedosto)
const downloads = [
  { id: "module-2", key: "d1", file: "kesayrittajat-liiketoimintasuunnitelma.docx" },
  { id: "module-3", key: "d1", file: "kesayrittajat-laskelmapohja.xlsx" },
];

// Varmistetaan, että kohdelohkot ovat olemassa ennen kirjoitusta.
for (const d of downloads) {
  const exists = await client.fetch(
    `count(*[_id == $id].content[_key == $key && _type == "downloadBlock"])`,
    { id: d.id, key: d.key },
  );
  if (!exists) throw new Error(`Latauslohkoa ${d.id}/${d.key} ei löydy`);
}

console.log(commit ? "Kirjoitetaan Sanityyn…" : "ESIKATSELU (lisää --commit kirjoittaaksesi)");

const tx = client.transaction();
for (const m of mutations) {
  const set = m.patch.set;
  console.log(
    `  ${m.patch.id}: ${set.content.length} lohkoa, ${set.quiz.questions.length} kysymystä` +
      (set.outroContent ? `, ${set.outroContent.length} loppulohkoa` : ""),
  );
  tx.patch(m.patch.id, (p) => p.set(set));
}

for (const d of downloads) {
  console.log(`  ${d.id}: liitetään ${d.file}`);
  if (!commit) continue;
  const asset = await client.assets.upload(
    "file",
    await readFile(new URL(`liitteet/${d.file}`, dir)),
    { filename: d.file },
  );
  tx.patch(d.id, (p) =>
    p.set({
      [`content[_key=="${d.key}"].file`]: {
        _type: "file",
        asset: { _type: "reference", _ref: asset._id },
      },
    }),
  );
}

if (commit) {
  const res = await tx.commit();
  console.log(`Valmis. Transaktio ${res.transactionId}`);
} else {
  const res = await client.mutate(tx.serialize(), { dryRun: true }).catch((e) => e);
  console.log(res instanceof Error ? `Dry run epäonnistui: ${res.message}` : "Dry run OK.");
}
