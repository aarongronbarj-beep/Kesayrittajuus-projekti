# Kesäyrittäjyyskoulu – oppimisympäristö

Tarjouksen **Osa 2**: erillinen oppimisalusta, jossa maksuton Kesäyrittäjyyskoulu-verkkokurssi suoritetaan. Noudattaa Kesäyrittäjät.fi:n visuaalista ilmettä (Poppins, #556bff, #ff7034).

## Tekniikka

| Osa | Ratkaisu |
|---|---|
| Sovellus | Next.js 16 (App Router, TypeScript, Tailwind v4) |
| Sisältö (moduulit, materiaalit, tehtävät) | Sanity CMS – projekti `njbo5f9l`, dataset `production` |
| Autentikaatio + edistyminen | Supabase (EU-regioni) – sähköposti + salasana |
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

### 1. Supabase (kertaluontoinen)

1. Luo projekti osoitteessa [supabase.com/dashboard](https://supabase.com/dashboard) – **regioniksi EU** (esim. `eu-north-1`, Tukholma).
2. Avaa SQL Editor ja aja [supabase/migrations/0001_init.sql](supabase/migrations/0001_init.sql).
3. Kopioi *Project Settings → API* -sivulta URL ja `anon public` -avain tiedostoon `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   ```
4. (Valinnainen) *Authentication → Providers → Email*: kytke "Confirm email" pois, jos haluat, että käyttäjät pääsevät kurssille heti ilman vahvistusviestiä.

> Ennen kuin avaimet ovat paikallaan, sovellus ohjaa kaikki pyynnöt `/setup`-ohjesivulle.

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
  lib/supabase/             # Supabase SSR -clientit
  components/               # Header, ProgressBar, VideoEmbed, ModuleContent
  app/
    (auth)/                 # kirjaudu, rekisteroidy, vahvista + server actions
    kurssi/                 # kurssin etusivu + moduulisivut + suoritus-actions
    valmis/                 # valmistumisnäkymä
    api/todistus/           # PDF-todistuksen generointi
    setup/                  # ohjesivu, kun Supabase puuttuu
supabase/migrations/        # tietokantaskeema (profiilit, edistyminen, RLS)
```

## Integraatio Osa 1:een (markkinointisivu)

Markkinointisivun "Aloita maksuton kurssi" -lomake ohjaa käyttäjän tämän sovelluksen osoitteeseen `/rekisteroidy`. Ilmoittautumistiedot (etunimi + sähköposti) viedään sähköposti-/CRM-järjestelmään markkinointisivun lomakkeen kautta; tämä alusta hoitaa kurssitunnukset ja edistymisen.
