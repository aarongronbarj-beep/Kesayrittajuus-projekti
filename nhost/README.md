# Nhost-backend

Tämä kansio dokumentoi Kesäyrittäjyyskoulun backendin (tietokanta + käyttöoikeudet)
versionhallinnassa. Se korvaa aiemman Supabase-setupin.

## Sisältö

- `nhost.toml` — projektin konfiguraatio (auth: sähköposti + salasana). **Ei
  tällä hetkellä deployattu onnistuneesti** — ks. "Tunnettu ongelma" alla.
- `migrations/default/…/up.sql` — SQL, joka luo `public.module_progress`
  -taulun (viitteenä; ajettu käytännössä käsin, ks. alla).
- `metadata/databases/default/tables/public_module_progress.yaml` — Hasuran
  taulun seuranta ja **käyttöoikeudet** (`user`-rooli näkee/muokkaa vain omia
  rivejään; korvaa Supabasen RLS-säännöt). Sama logiikka on toteutettu käsin
  Hasura Consolessa, ks. alla.

## Tunnettu ongelma: `nhost.toml`-deploy ei toimi tässä projektissa

GitHub-yhdistetty automaattinen deploy (Settings → Deployments) epäonnistuu
toistuvasti `{{ secrets.X }}`-templatoinnin kohdalla riippumatta siitä, mitä
salaisuuden nimeä `[hasura]`-lohkon `adminSecret`/`jwtSecrets`-kentät
käyttävät. Kokeiltu ja epäonnistunut:

- `HASURA_GRAPHQL_ADMIN_SECRET`, `HASURA_GRAPHQL_JWT_SECRET` — alkuperäiset
  nimet, eivät löydy.
- `NHOST_ADMIN_SECRET`, `NHOST_JWT_SECRET` — nämä näkyvät Settings →
  Environment Variables -sivulla (naamioituina), mutta eivät silti resolvoidu
  `secrets.X`-templatoinnissa. Todennäköisesti ne ovat vain-luku-viitearvoja
  eri järjestelmästä, ei config-templatoinnin lukemaa varastoa.
- `CUSTOM_JWT_SECRET` — luotiin **uutena** muuttujana Environment
  Variables -sivulle (nimet joissa etuliite `NHOST_`/`HASURA_`/`AUTH_`/
  `STORAGE_`/`POSTGRES_` ovat dashboardin lomakkeessa kiellettyjä), silti
  "variable not found".

Johtopäätös: `{{ secrets.X }}`-templatointi vaatii todennäköisesti Nhost
CLI:n (`nhost secret create NAME VALUE`), jota ei ole käytetty tässä
projektissa (se on luotu ja hallinnoitu pelkästään dashboardin kautta).

**Toimiva ratkaisu tähän mennessä:** taulu ja käyttöoikeudet luotiin käsin
Hasura Consolen kautta (sivupalkin ylätason "Hasura"-linkki):
1. Data → SQL → liitä `migrations/default/…/up.sql`:n sisältö, ruksi
   "Track this", aja.
2. `module_progress`-taulu → Permissions-välilehti → rooli `user`:
   - insert: "With custom check" `{"user_id":{"_eq":"X-HASURA-USER-ID"}}`,
     sarake `module_id`, column preset `user_id` = "from session variable",
     arvoksi **`User-Id`** (ks. sudenkuoppa alla).
   - select: sama custom check, sarakkeet `module_id` + `completed_at`.
   - delete: sama custom check, ei sarake-/presetvaatimuksia.
   - update: ei myönnetä (jätetään X:ksi).

**Sudenkuoppa – column presetin session-muuttuja:** kentän vasemmalla on
harmaa `X-Hasura-`-etuliitelaatikko, ja Hasura liittää sen automaattisesti
syötetyn arvon eteen. Kenttään kirjoitetaan siis vain **`User-Id`**, ei koko
nimeä `X-Hasura-User-Id` — muuten lopputulos on
`x-hasura-x-hasura-user-id` ja kaikki insertit kaatuvat virheeseen
`missing session variable`. Kentän vieressä oleva vihje "e.g.
X-Hasura-User-Id" on tältä osin harhaanjohtava. Huomaa, että select ja
delete käyttävät JSON-ehtoa, jossa koko nimi `X-HASURA-USER-ID`
kirjoitetaan normaalisti — vain preset-kenttä käyttäytyy näin.

Jos joskus halutaan yrittää config-as-code-reittiä uudelleen (esim. Nhost
CLI:llä `nhost link` + `nhost secret create` + `nhost project up`), tiedostot
tässä kansiossa ovat edelleen ajantasainen lähtökohta.

## Ympäristömuuttujat sovellukselle

Kopioi projektin **Subdomain** ja **Region** sovelluksen `.env.local`-tiedostoon:
```
NHOST_SUBDOMAIN=<subdomain>
NHOST_REGION=eu-central-1
```
Käynnistä sovellus uudelleen (`npm run dev`).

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
