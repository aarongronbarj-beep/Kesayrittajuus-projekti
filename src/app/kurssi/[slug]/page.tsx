import Link from "next/link";
import { notFound } from "next/navigation";
import { createNhostClient } from "@/lib/nhost/server";
import { getCompletedModuleIds } from "@/lib/nhost/progress";
import { getModuleBySlug, getModules } from "@/lib/sanity";
import ModuleContent from "@/components/ModuleContent";
import Quiz from "@/components/Quiz";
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

  const nhost = await createNhostClient();

  const [courseModule, modules, done] = await Promise.all([
    getModuleBySlug(slug),
    getModules(),
    getCompletedModuleIds(nhost),
  ]);

  if (!courseModule) notFound();

  const isDone = done.has(courseModule._id);

  const index = modules.findIndex((m) => m._id === courseModule._id);
  const prev = index > 0 ? modules[index - 1] : null;
  const next =
    index >= 0 && index < modules.length - 1 ? modules[index + 1] : null;

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      {/* Murupolku */}
      <nav className="text-sm font-medium text-ink-muted">
        <Link href="/kurssi" className="hover:text-brand">
          ← Kurssin etusivu
        </Link>
      </nav>

      {/* Moduulin otsikko ja johdanto */}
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
        {courseModule.intro ? (
          <p className="mt-4 leading-relaxed text-ink-soft">
            {courseModule.intro}
          </p>
        ) : null}
      </header>

      {/* Sisältö: teksti, videot, kuvat, materiaalit, infolaatikot */}
      {courseModule.content?.length ? (
        <section className="rounded-card bg-white p-6 sm:p-8 card-shadow">
          <ModuleContent value={courseModule.content} />
        </section>
      ) : null}

      {/* Testaa osaamisesi */}
      {courseModule.quiz?.questions?.length ? (
        <Quiz quiz={courseModule.quiz} />
      ) : null}

      {/* Testin jälkeinen loppuosio (esim. kurssin päätös ja jatkopolku) */}
      {courseModule.outroContent?.length ? (
        <section className="rounded-card bg-white p-6 sm:p-8 card-shadow">
          <ModuleContent value={courseModule.outroContent} />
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
