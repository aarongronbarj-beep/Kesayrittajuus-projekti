"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getModules } from "@/lib/sanity";

export async function markModuleComplete(formData: FormData) {
  const moduleId = String(formData.get("moduleId") ?? "");
  if (!moduleId) redirect("/kurssi");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/kirjaudu");

  const { error } = await supabase
    .from("module_progress")
    .upsert(
      { user_id: user.id, module_id: moduleId },
      { onConflict: "user_id,module_id", ignoreDuplicates: true },
    );
  if (error) {
    console.error("Suoritusmerkinnän tallennus epäonnistui:", error.message);
    redirect("/kurssi");
  }

  revalidatePath("/kurssi", "layout");

  // Selvitä seuraava suorittamaton moduuli
  const [modules, { data: progress }] = await Promise.all([
    getModules(),
    supabase.from("module_progress").select("module_id").eq("user_id", user.id),
  ]);
  const done = new Set((progress ?? []).map((p) => p.module_id));
  const next = modules.find((m) => !done.has(m._id));

  if (!next) redirect("/valmis");
  redirect(`/kurssi/${next.slug}`);
}

export async function unmarkModuleComplete(formData: FormData) {
  const moduleId = String(formData.get("moduleId") ?? "");
  const slug = String(formData.get("slug") ?? "");
  if (!moduleId) redirect("/kurssi");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/kirjaudu");

  await supabase
    .from("module_progress")
    .delete()
    .eq("user_id", user.id)
    .eq("module_id", moduleId);

  revalidatePath("/kurssi", "layout");
  redirect(slug ? `/kurssi/${slug}` : "/kurssi");
}
