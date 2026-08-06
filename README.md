# Kesäyrittäjyyskoulu – oppimisympäristö

Tarjouksen **Osa 2**: erillinen oppimisalusta, jossa maksuton Kesäyrittäjyyskoulu-verkkokurssi suoritetaan. Noudattaa Kesäyrittäjät.fi:n visuaalista ilmettä (Poppins, #556bff, #ff7034).

## Tekniikka

| Osa | Ratkaisu |
|---|---|
| Sovellus | Next.js 16 (App Router, TypeScript, Tailwind v4) |
| Sisältö (moduulit, materiaalit, tehtävät) | Sanity CMS – projekti `njbo5f9l`, dataset `production` |
| Autentikaatio + edistyminen | Nhost (EU-regioni `eu-central-1`) – sähköposti + salasana, Hasura GraphQL |
| Todistus | @react-pdf/renderer, generoidaan palvelimella |

## Ominaisuudet

- ✅ Rekisteröityminen (etunimi + sähköposti + salasana) ja kirjautuminen
- ✅ Käyttäjäkohtainen etenemisen seuranta, edistymispalkki, moduulikohtaiset suoritusmerkinnät
- ✅ 5 moduulia: liikeidea, asiakas & tuotteistus, hinnoittelu, yritysmuoto, myynti
- ✅ Tuki videoille (YouTube/Vimeo), teksteille, ladattaville materiaaleille ja tehtäville
- ✅ Kurssin etusivu: etenemisprosentti, suoritetut/jäljellä olevat moduulit, "Jatka opiskelua"
- ✅ Valmistumisnäkymä + ladattava PDF-todistus
- ✅ Mobiiliystävällinen, suomenkielinen käyttöliittymä
- ✅ Reittisuojaus (`src/proxy.ts`): kurssisivut vaativat kirjautumisen

## Käyttöönotto

### 1. Nhost (kertaluontoinen)

1. Luo projekti osoitteessa [app.nhost.io](https://app.nhost.io) – **regioniksi EU** (`eu-central-1`).
2. Vie tietokanta ja käyttöoikeudet pilveen `nhost/`-kansiosta: `nhost link` ja `nhost project up`
   (yksityiskohdat: [nhost/README.md](nhost/README.md)). Tämä luo `module_progress`-taulun ja
   Hasuran käyttöoikeudet (korvaa aiemman Supabasen RLS:n).
3. Kopioi projektin *Subdomain* ja *Region* tiedostoon `.env.local`:
   ```
   NHOST_SUBDOMAIN=xxxxxxxx
   NHOST_REGION=eu-central-1
   ```
4. (Valinnainen) Kytke sähköpostivahvistus päälle/pois `nhost/nhost.toml`:n
   `auth.method.emailPassword.emailVerificationRequired`-asetuksesta. Jos päällä, rekisteröinti
   ohjaa käyttäjän `/vahvista`-sivulle.

> Ennen kuin tunnukset ovat paikallaan, sovellus ohjaa kaikki pyynnöt `/setup`-ohjesivulle.

### 2. Kehityspalvelin

```bash
npm install
npm run dev
```

### 3. Sisällön muokkaus

Moduulien tekstit, videot, materiaalit ja tehtävät muokataan Sanityssä (dokumenttityypit `courseModule` ja `courseInfo`). Muutokset näkyvät sovelluksessa ilman koodimuutoksia (välimuisti 60 s).

## Rakenne

```
src/
  proxy.ts                  # reittisuojaus + setup-ohjaus (Next 16: proxy, ei middleware)
  lib/sanity.ts             # Sanity-client + GROQ-kyselyt
  lib/nhost/                # Nhost server/proxy -clientit + edistymisen GraphQL
  components/               # Header, ProgressBar, VideoEmbed, ModuleContent
  app/
    (auth)/                 # kirjaudu, rekisteroidy, vahvista + server actions
    kurssi/                 # kurssin etusivu + moduulisivut + suoritus-actions
    valmis/                 # valmistumisnäkymä
    api/todistus/           # PDF-todistuksen generointi
    setup/                  # ohjesivu, kun Nhost puuttuu
nhost/                      # backend config-as-code: migraatio + Hasura-oikeudet
```

## Integraatio Osa 1:een (markkinointisivu)

Markkinointisivun "Aloita maksuton kurssi" -lomake ohjaa käyttäjän tämän sovelluksen osoitteeseen `/rekisteroidy`. Ilmoittautumistiedot (etunimi + sähköposti) viedään sähköposti-/CRM-järjestelmään markkinointisivun lomakkeen kautta; tämä alusta hoitaa kurssitunnukset ja edistymisen.
