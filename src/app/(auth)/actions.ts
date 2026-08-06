"use server";

import { redirect } from "next/navigation";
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
