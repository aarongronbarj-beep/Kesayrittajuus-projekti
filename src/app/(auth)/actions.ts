"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { FetchError } from "@nhost/nhost-js/fetch";
import type { ErrorResponse } from "@nhost/nhost-js/auth";
import { createNhostClient } from "@/lib/nhost/server";

function sanitizeNext(value: FormDataEntryValue | null): string {
  const next = typeof value === "string" ? value : "";
  // Sallitaan vain sovelluksen sisäiset polut
  return next.startsWith("/") && !next.startsWith("//") ? next : "/kurssi";
}

function authErrorCode(err: unknown): string | null {
  if (err instanceof FetchError) {
    if (err.status === 429) return "too-many-requests";
    return (err.body as ErrorResponse)?.error ?? null;
  }
  return null;
}

export async function login(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = sanitizeNext(formData.get("seuraava"));

  if (!email || !password) {
    redirect(`/kirjaudu?virhe=puuttuu&seuraava=${encodeURIComponent(next)}`);
  }

  const nhost = await createNhostClient();
  try {
    await nhost.auth.signInEmailPassword({ email, password });
  } catch (err) {
    const code = authErrorCode(err);
    // Väärä salasana on odotettu tilanne; muut (esim. yhteysvirhe) lokiin.
    if (code !== "invalid-email-password") console.error("Kirjautuminen epäonnistui:", code ?? err);
    // unverified-user -> ohjaa vahvistussivulle, muuten kirjautumisvirhe
    if (code === "unverified-user") {
      redirect(`/vahvista?email=${encodeURIComponent(email)}`);
    }
    const virhe = code === "too-many-requests" ? "liikaa" : "kirjautuminen";
    redirect(`/kirjaudu?virhe=${virhe}&seuraava=${encodeURIComponent(next)}`);
  }

  revalidatePath("/", "layout");
  redirect(next);
}

export async function register(formData: FormData) {
  const firstName = String(formData.get("firstName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!firstName || !email || !password) {
    redirect("/rekisteroidy?virhe=puuttuu");
  }
  if (password.length < 10) {
    redirect("/rekisteroidy?virhe=salasana");
  }

  const nhost = await createNhostClient();
  let hasSession = false;
  try {
    const { body } = await nhost.auth.signUpEmailPassword({
      email,
      password,
      options: {
        displayName: firstName,
        metadata: { first_name: firstName },
      },
    });
    hasSession = Boolean(body.session);
  } catch (err) {
    const errCode = authErrorCode(err);
    const virhe =
      errCode === "email-already-in-use"
        ? "olemassa"
        : errCode === "too-many-requests"
          ? "liikaa"
          : errCode === "password-too-short"
            ? "salasana"
            : "rekisterointi";
    redirect(`/rekisteroidy?virhe=${virhe}`);
  }

  // Jos sähköpostivahvistus on päällä, sessiota ei vielä ole
  if (!hasSession) {
    redirect(`/vahvista?email=${encodeURIComponent(email)}`);
  }

  revalidatePath("/", "layout");
  redirect("/kurssi");
}

/** Sovelluksen julkinen osoite palautuslinkkiä varten (toimii myös muilla porteilla). */
async function appOrigin(): Promise<string> {
  // Vercelissä käytetään aina tuotantodomainia: deploykohtaiset osoitteet
  // (projekti-xxxx.vercel.app) eivät ole Nhostin sallittujen listalla.
  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (process.env.VERCEL && prod) return `https://${prod}`;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto =
    h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function requestPasswordReset(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) redirect("/unohtunut-salasana?virhe=puuttuu");

  const nhost = await createNhostClient();
  try {
    await nhost.auth.sendPasswordResetEmail({
      email,
      options: { redirectTo: `${await appOrigin()}/uusi-salasana` },
    });
  } catch (err) {
    // Rajoitusvirhe kerrotaan. Muut virheet (esim. tuntematon sähköposti)
    // niellään, jotta lomakkeella ei voi selvittää, onko tili olemassa.
    const code = authErrorCode(err);
    if (code === "too-many-requests") {
      redirect("/unohtunut-salasana?virhe=liikaa");
    }
    // Esim. redirectTo-not-allowed = osoite puuttuu nhost.toml:n allowedUrls-listalta.
    if (code !== "user-not-found") console.error("Salasanan palautus epäonnistui:", code ?? err);
  }
  redirect(`/unohtunut-salasana?lahetetty=1&email=${encodeURIComponent(email)}`);
}

export async function resetPassword(formData: FormData) {
  const refreshToken = String(formData.get("refreshToken") ?? "");
  const password = String(formData.get("password") ?? "");
  const back = `/uusi-salasana?refreshToken=${encodeURIComponent(refreshToken)}`;

  if (!refreshToken) redirect("/unohtunut-salasana?virhe=linkki");
  if (password.length < 10) redirect(`${back}&virhe=salasana`);

  const nhost = await createNhostClient();
  try {
    // Linkin refresh token vaihdetaan sessioon (tallentuu evästeeseen),
    // jonka jälkeen salasanan vaihto tehdään kirjautuneena.
    await nhost.auth.refreshToken({ refreshToken });
  } catch {
    redirect("/unohtunut-salasana?virhe=linkki");
  }
  try {
    await nhost.auth.changeUserPassword({ newPassword: password });
  } catch (err) {
    const code = authErrorCode(err);
    redirect(`${back}&virhe=${code === "password-too-short" ? "salasana" : "vaihto"}`);
  }

  revalidatePath("/", "layout");
  redirect("/kurssi?salasana=vaihdettu");
}

export async function logout() {
  const nhost = await createNhostClient();
  const session = nhost.getUserSession();
  try {
    await nhost.auth.signOut({ refreshToken: session?.refreshToken });
  } catch {
    // Sivuutetaan – tyhjennetään sessio joka tapauksessa
  }
  nhost.clearSession();
  revalidatePath("/", "layout");
  redirect("/kirjaudu");
}
