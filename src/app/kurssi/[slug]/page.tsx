import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getModuleBySlug, getModules } from "@/lib/sanity";
import ModuleContent from "@/components/ModuleContent";
import VideoEmbed from "@/components/VideoEmbed";
import { markModuleComplete, unmarkModuleComplete } from "../actions";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const courseModule = await getModuleBySlug(slug);
  return { title: courseModule?.title ?? "Moduuli" };
}

export default async function ModulePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [courseModule, modules, { data: progress }] = await Promise.all([
    getModuleBySlug(slug),
    getModules(),
    supabase
      .from("module_progress")
      .select("module_id")
      .eq("user_id", user!.id),
  ]);

  if (!courseModule) notFound();

  const done = new Set((progress ?? []).map((p) => p.module_id));
  const isDone = done.has(courseModule._id);

  const index = modules.findIndex((m) => m._id === courseModule._id);
  const prev = index > 0 ? modules[index - 1] : null;
  const next = index >= 0 && index < modules.length - 1 ? modules[index + 1] : null;

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      {/* Murupolku */}
      <nav className="text-sm font-medium text-ink-muted">
        <Link href="/kurssi" className="hover:text-brand">
          ← Kurssin etusivu
        </Link>
      </nav>

      {/* Moduulin otsikko */}
      <header className="rounded-card bg-white p-6 sm:p-8 card-shadow">
        <p className="mb-1 text-sm font-bold uppercase tracking-wide text-brand">
          Moduuli {courseModule.order}/{modules.length}
        </p>
        <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">
          {courseModule.title}
        </h1>
        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm font-medium text-ink-muted">
          {courseModule.durationMinutes ? (
            <span>⏱ Noin {courseModule.durationMinutes} min</span>
          ) : null}
          {isDone ? (
            <span className="rounded-pill bg-mint px-3 py-0.5 text-xs font-bold text-green-700">
              ✓ Suoritettu
            </span>
          ) : null}
        </div>
      </header>

      {/* Video */}
      {courseModule.videoUrl ? (
        <VideoEmbed url={courseModule.videoUrl} title={courseModule.title} />
      ) : null}

      {/* Tekstisisältö */}
      {courseModule.content?.length ? (
        <section className="rounded-card bg-white p-6 sm:p-8 card-shadow">
          <ModuleContent value={courseModule.content} />
        </section>
      ) : null}

      {/* Ladattavat materiaalit */}
      {courseModule.materials?.length ? (
        <section className="rounded-card bg-sand p-6 sm:p-8">
          <h2 className="mb-4 text-lg font-bold text-ink">
            📎 Ladattavat materiaalit
          </h2>
          <ul className="space-y-2">
            {courseModule.materials.map((mat) => (
              <li key={mat._key}>
                <a
                  href={`${mat.url}?dl=`}
                  className="flex items-center gap-3 rounded-card border border-ink/10 bg-white p-3 transition hover:border-brand"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                    ⬇
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-ink">
                      {mat.title}
                    </span>
                    {mat.description ? (
                      <span className="block truncate text-xs text-ink-muted">
                        {mat.description}
                      </span>
                    ) : null}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Tehtävät */}
      {courseModule.tasks?.length ? (
        <section className="rounded-card bg-accent-soft p-6 sm:p-8">
          <h2 className="mb-4 text-lg font-bold text-ink">✏️ Tehtävät</h2>
          <ol className="space-y-3">
            {courseModule.tasks.map((task, i) => (
              <li
                key={task._key}
                className="rounded-card border border-accent/20 bg-white p-4"
              >
                <p className="font-semibold text-ink">
                  <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-accent text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  {task.title}
                </p>
                {task.instructions ? (
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                    {task.instructions}
                  </p>
                ) : null}
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {/* Suoritusmerkintä */}
      <section className="rounded-card bg-white p-6 text-center card-shadow sm:p-8">
        {isDone ? (
          <>
            <p className="mb-4 font-semibold text-ink">
              ✓ Olet suorittanut tämän moduulin. Hienoa työtä!
            </p>
            <form action={unmarkModuleComplete} className="inline">
              <input type="hidden" name="moduleId" value={courseModule._id} />
              <input type="hidden" name="slug" value={courseModule.slug} />
              <button
                type="submit"
                className="rounded-pill border border-ink/15 px-5 py-2 text-sm font-semibold text-ink-soft transition hover:border-accent hover:text-accent-dark cursor-pointer"
              >
                Poista suoritusmerkintä
              </button>
            </form>
          </>
        ) : (
          <>
            <p className="mb-4 text-sm text-ink-soft">
              Kun olet käynyt sisällön läpi ja tehnyt tehtävät, merkitse moduuli
              suoritetuksi.
            </p>
            <form action={markModuleComplete} className="inline">
              <input type="hidden" name="moduleId" value={courseModule._id} />
              <button
                type="submit"
                className="rounded-pill bg-brand px-8 py-3 font-bold text-white transition hover:bg-brand-dark cursor-pointer"
              >
                Merkitse suoritetuksi ✓
              </button>
            </form>
          </>
        )}
      </section>

      {/* Edellinen / seuraava */}
      <nav className="flex items-center justify-between gap-4 text-sm font-semibold">
        {prev ? (
          <Link
            href={`/kurssi/${prev.slug}`}
            className="rounded-pill border border-ink/10 bg-white px-4 py-2 text-ink-soft transition hover:border-brand hover:text-brand"
          >
            ← {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/kurssi/${next.slug}`}
            className="rounded-pill border border-ink/10 bg-white px-4 py-2 text-right text-ink-soft transition hover:border-brand hover:text-brand"
          >
            {next.title} →
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </article>
  );
}
