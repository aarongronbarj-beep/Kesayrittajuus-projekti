import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getCourseInfo, getModules } from "@/lib/sanity";
import ProgressBar from "@/components/ProgressBar";

export const metadata: Metadata = { title: "Kurssin etusivu" };

export default async function CourseHomePage() {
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
  const completedCount = modules.filter((m) => done.has(m._id)).length;
  const total = modules.length;
  const percent = total > 0 ? (completedCount / total) * 100 : 0;
  const allDone = total > 0 && completedCount === total;
  const nextModule = modules.find((m) => !done.has(m._id));

  return (
    <div className="space-y-8">
      {/* Yhteenveto ja edistyminen */}
      <section className="rounded-card bg-white p-6 sm:p-8 card-shadow">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">
              {info?.title ?? "Kesäyrittäjyyskoulu"}
            </h1>
            {info?.description ? (
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                {info.description}
              </p>
            ) : null}
          </div>
          <div className="shrink-0 rounded-card bg-brand-soft px-6 py-4 text-center">
            <p className="text-3xl font-extrabold text-brand">
              {Math.round(percent)}%
            </p>
            <p className="text-xs font-semibold text-ink-soft">
              {completedCount}/{total} moduulia suoritettu
            </p>
          </div>
        </div>

        <ProgressBar percent={percent} className="mt-6" />

        <div className="mt-6">
          {allDone ? (
            <Link
              href="/valmis"
              className="inline-block rounded-pill bg-accent px-6 py-3 font-bold text-white transition hover:bg-accent-dark"
            >
              🎉 Kurssi suoritettu – lataa todistuksesi
            </Link>
          ) : nextModule ? (
            <Link
              href={`/kurssi/${nextModule.slug}`}
              className="inline-block rounded-pill bg-brand px-6 py-3 font-bold text-white transition hover:bg-brand-dark"
            >
              {completedCount === 0 ? "Aloita opiskelu" : "Jatka opiskelua"} →
            </Link>
          ) : null}
        </div>
      </section>

      {/* Moduulilista */}
      <section>
        <h2 className="mb-4 text-lg font-bold text-ink">Kurssin moduulit</h2>
        <ol className="space-y-3">
          {modules.map((mod) => {
            const isDone = done.has(mod._id);
            const isNext = nextModule?._id === mod._id;
            return (
              <li key={mod._id}>
                <Link
                  href={`/kurssi/${mod.slug}`}
                  className={`flex items-center gap-4 rounded-card border bg-white p-4 transition hover:border-brand sm:p-5 ${
                    isNext ? "border-brand ring-2 ring-brand/15" : "border-ink/5"
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold ${
                      isDone
                        ? "bg-mint text-green-700"
                        : isNext
                          ? "bg-brand text-white"
                          : "bg-ink/5 text-ink-soft"
                    }`}
                    aria-hidden
                  >
                    {isDone ? "✓" : mod.order}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-ink">
                      {mod.title}
                    </span>
                    {mod.summary ? (
                      <span className="mt-0.5 block truncate text-sm text-ink-muted">
                        {mod.summary}
                      </span>
                    ) : null}
                    <span className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs font-medium text-ink-muted">
                      {mod.durationMinutes ? <span>⏱ {mod.durationMinutes} min</span> : null}
                      {mod.hasVideo ? <span>🎬 Video</span> : null}
                      {mod.taskCount > 0 ? (
                        <span>
                          ✏️ {mod.taskCount} tehtävä{mod.taskCount > 1 ? "ä" : ""}
                        </span>
                      ) : null}
                    </span>
                  </span>
                  <span
                    className={`shrink-0 rounded-pill px-3 py-1 text-xs font-bold ${
                      isDone
                        ? "bg-mint text-green-700"
                        : "bg-ink/5 text-ink-muted"
                    }`}
                  >
                    {isDone ? "Suoritettu" : "Kesken"}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
