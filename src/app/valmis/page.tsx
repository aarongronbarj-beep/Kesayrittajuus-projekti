import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCourseInfo, getModules } from "@/lib/sanity";

export const metadata: Metadata = { title: "Kurssi suoritettu!" };

export default async function DonePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [info, modules, { data: progress }] = await Promise.all([
    getCourseInfo(),
    getModules(),
    supabase
      .from("module_progress")
      .select("module_id")
      .eq("user_id", user!.id),
  ]);

  const done = new Set((progress ?? []).map((p) => p.module_id));
  const allDone =
    modules.length > 0 && modules.every((m) => done.has(m._id));

  // Todistus vain, kun kaikki moduulit on suoritettu
  if (!allDone) redirect("/kurssi");

  const firstName =
    (user?.user_metadata?.first_name as string | undefined) ?? "";

  return (
    <div className="mx-auto max-w-2xl">
      <section className="rounded-card bg-white p-8 text-center card-shadow sm:p-12">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-accent-soft text-4xl">
          🎉
        </div>
        <h1 className="text-3xl font-extrabold text-ink">
          Onneksi olkoon{firstName ? `, ${firstName}` : ""}!
        </h1>
        <p className="mx-auto mt-3 max-w-md leading-relaxed text-ink-soft">
          Olet suorittanut koko {info?.title ?? "Kesäyrittäjyyskoulun"} – kaikki{" "}
          {modules.length} moduulia on nyt tehty. Seuraava askel: laita
          suunnitelmasi käytäntöön ja aloita oma kesäyrityksesi! 🚀
        </p>

        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <a
            href="/api/todistus"
            className="rounded-pill bg-accent px-8 py-3 font-bold text-white transition hover:bg-accent-dark"
          >
            ⬇ Lataa todistus (PDF)
          </a>
          <Link
            href="/kurssi"
            className="rounded-pill border border-ink/15 bg-white px-6 py-3 font-semibold text-ink-soft transition hover:border-brand hover:text-brand"
          >
            Takaisin kurssille
          </Link>
        </div>

        <p className="mt-8 text-sm text-ink-muted">
          Vinkki: lisää ilmoituksesi{" "}
          <a
            href="https://www.kesayrittajat.fi"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-brand hover:text-brand-dark"
          >
            Kesäyrittäjät.fi
          </a>
          -palveluun ja hanki ensimmäiset asiakkaasi!
        </p>
      </section>
    </div>
  );
}
