"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

function sanitizeNext(value: FormDataEntryValue | null): string {
  const next = typeof value === "string" ? value : "";
  // Sallitaan vain sovelluksen sisäiset polut
  return next.startsWith("/") && !next.startsWith("//") ? next : "/kurssi";
}

export async function login(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = sanitizeNext(formData.get("seuraava"));

  if (!email || !password) {
    redirect(`/kirjaudu?virhe=puuttuu&seuraava=${encodeURIComponent(next)}`);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    redirect(
      `/kirjaudu?virhe=kirjautuminen&seuraava=${encodeURIComponent(next)}`,
    );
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
  if (password.length < 8) {
    redirect("/rekisteroidy?virhe=salasana");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { first_name: firstName },
    },
  });

  if (error) {
    const code = error.code === "user_already_exists" ? "olemassa" : "rekisterointi";
    redirect(`/rekisteroidy?virhe=${code}`);
  }

  // Jos sähköpostivahvistus on päällä, sessiota ei vielä ole
  if (!data.session) {
    redirect(`/vahvista?email=${encodeURIComponent(email)}`);
  }

  revalidatePath("/", "layout");
  redirect("/kurssi");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/kirjaudu");
}
