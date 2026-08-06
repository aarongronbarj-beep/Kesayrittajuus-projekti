"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createNhostClient } from "@/lib/nhost/server";
import {
  getCompletedModuleIds,
  markComplete,
  unmarkComplete,
} from "@/lib/nhost/progress";
import { getModules } from "@/lib/sanity";

export async function markModuleComplete(formData: FormData) {
  const moduleId = String(formData.get("moduleId") ?? "");
  if (!moduleId) redirect("/kurssi");

  const nhost = await createNhostClient();
  if (!nhost.getUserSession()) redirect("/kirjaudu");

  try {
    await markComplete(nhost, moduleId);
  } catch (err) {
    console.error("Suoritusmerkinnän tallennus epäonnistui:", err);
    redirect("/kurssi");
  }

  revalidatePath("/kurssi", "layout");

  // Selvitä seuraava suorittamaton moduuli
  const [modules, done] = await Promise.all([
    getModules(),
    getCompletedModuleIds(nhost),
  ]);
  const next = modules.find((m) => !done.has(m._id));

  if (!next) redirect("/valmis");
  redirect(`/kurssi/${next.slug}`);
}

export async function unmarkModuleComplete(formData: FormData) {
  const moduleId = String(formData.get("moduleId") ?? "");
  const slug = String(formData.get("slug") ?? "");
  if (!moduleId) redirect("/kurssi");

  const nhost = await createNhostClient();
  if (!nhost.getUserSession()) redirect("/kirjaudu");

  await unmarkComplete(nhost, moduleId);

  revalidatePath("/kurssi", "layout");
  redirect(slug ? `/kurssi/${slug}` : "/kurssi");
}
