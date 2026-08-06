# Nhost-backend (config-as-code)

Tämä kansio sisältää Kesäyrittäjyyskoulun backendin (tietokanta + käyttöoikeudet)
versionhallinnassa. Se korvaa aiemman Supabase-setupin.

## Sisältö

- `nhost.toml` — projektin konfiguraatio (auth: sähköposti + salasana).
- `migrations/default/…/up.sql` — luo `public.module_progress` -taulun.
- `metadata/databases/default/tables/public_module_progress.yaml` — Hasuran
  taulun seuranta ja **käyttöoikeudet** (`user`-rooli näkee/muokkaa vain omia
  rivejään; korvaa Supabasen RLS-säännöt).

## Käyttöönotto (kertaluontoinen)

1. Asenna Nhost CLI: https://docs.nhost.io/cli
2. Luo projekti **Nhost Cloudiin**, EU-region `eu-central-1`
   (tietosuoja): https://app.nhost.io
3. Linkitä repo projektiin: `nhost link`
4. Vie migraatiot ja metadata pilveen:
   - `nhost project up` (tai dashboard/Hasura-konsolista `hasura migrate apply`
     + `hasura metadata apply`).
   - **Jos GitHub on yhdistetty dashboardista** (Settings → Deployments): deploy
     laukeaa automaattisesti aina kun `master`-haaraan pushataan. Jos
     dashboard näyttää "No deployments yet" vaikka repo on jo yhdistetty,
     GitHub-webhook ei ole vielä lauennut kertaakaan — riittää, että pushaat
     minkä tahansa uuden commitin `master`-haaraan, niin ensimmäinen deploy
     käynnistyy.
5. Kopioi projektin **Subdomain** ja **Region** sovelluksen `.env.local`-tiedostoon:
   ```
   NHOST_SUBDOMAIN=<subdomain>
   NHOST_REGION=eu-central-1
   ```
6. Käynnistä sovellus uudelleen (`npm run dev`).

## Paikallinen kehitys (valinnainen)

`nhost up` käynnistää koko backendin Dockerissa. Käytä silloin arvoja
`NHOST_SUBDOMAIN=local` ja `NHOST_REGION=local`.

## Huomioita

- **Versiot:** `nhost.toml`:n `version`-kentät (hasura/auth/postgres/storage)
  vanhenevat alustan mukana. Jos `nhost project up` valittaa versiosta, aja
  `nhost config validate` ja päivitä ehdotettuihin arvoihin.
- **Sähköpostivahvistus:** oletuksena pois päältä
  (`auth.method.emailPassword.emailVerificationRequired = false`). Jos laitat sen
  päälle, sovelluksen rekisteröinti ohjaa käyttäjän `/vahvista`-sivulle.
- **Etunimi** tallennetaan käyttäjän `displayName`- ja `metadata.first_name`
  -kenttiin rekisteröinnissä (ei erillistä profiles-taulua).
