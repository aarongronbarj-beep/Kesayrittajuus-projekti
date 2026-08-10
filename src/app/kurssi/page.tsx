import type { Metadata } from "next";
import Link from "next/link";
import { createNhostClient } from "@/lib/nhost/server";
import { getCompletedModuleIds } from "@/lib/nhost/progress";
import { getCourseInfo, getModules } from "@/lib/sanity";
import ProgressBar from "@/components/ProgressBar";
import VideoEmbed from "@/components/VideoEmbed";
import Placeholder from "@/components/Placeholder";

export const metadata: Metadata = { title: "Kurssin etusivu" };

export default async function CourseHomePage() {
  const nhost = await createNhostClient();

  const [info, modules, done] = await Promise.all([
    getCourseInfo(),
    getModules(),
    getCompletedModuleIds(nhost),
  ]);

  const completedCount = modules.filter((m) => done.has(m._id)).length;
  const total = modules.length;
  const percent = total > 0 ? (completedCount / total) * 100 : 0;
  const allDone = total > 0 && completedCount === total;
  const nextModule = modules.find((m) => !done.has(m._id));
  const started = completedCount > 0;

  return (
    <div className="space-y-8">
      {/* Yhteenveto ja edistyminen */}
      <section className="rounded-card bg-white p-6 sm:p-8 card-shadow">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-xl">
            <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">
              {info?.title ?? "Kesäyrittäjyysakatemia"}
            </h1>
            {info?.tagline ? (
              <p className="mt-1 font-semibold text-brand">{info.tagline}</p>
            ) : null}
            {info?.description ? (
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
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
              {started ? "Jatka opiskelua" : "Aloita ensimmäinen moduuli"} →
            </Link>
          ) : null}
        </div>
      </section>

      {/* Tervetulovideo – näytetään vain ennen aloitusta */}
      {!started && info?.welcomeVideo ? (
        <section className="rounded-card bg-white p-6 sm:p-8 card-shadow">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-ink">
            <span aria-hidden>🎥</span>
            {info.welcomeVideo.title ?? "Tervetulovideo"}
          </h2>
          {info.welcomeVideo.url ? (
            <VideoEmbed
              url={info.welcomeVideo.url}
              title={info.welcomeVideo.title ?? "Tervetulovideo"}
            />
          ) : (
            <Placeholder
              icon="🎬"
              label="Tervetulovideo tulossa"
              note="Tähän tulee kouluttajan tervetulovideo."
            />
          )}
        </section>
      ) : null}

      {/* Mitä opit */}
      {info?.learningOutcomes?.length ? (
        <section className="rounded-card bg-white p-6 sm:p-8 card-shadow">
          <h2 className="mb-4 text-lg font-bold text-ink">
            Mitä opit koulutuksen aikana?
          </h2>
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {info.learningOutcomes.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm">
                <span
                  className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-mint text-[11px] font-bold text-green-700"
                  aria-hidden
                >
                  ✓
                </span>
                <span className="text-ink-soft">{item}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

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
                  {/* Aihekohtainen ikoni; tila näkyy taustavärinä ja
                      suoritusmerkkinä. Ikoni puuttuu jos moduuleja on
                      lisätty yli viiden – silloin näytetään numero. */}
                  <span
                    className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold ${
                      isDone
                        ? "bg-mint"
                        : isNext
                          ? "bg-brand-soft ring-2 ring-brand/30"
                          : "bg-ink/5"
                    }`}
                    aria-hidden
                  >
                    {mod.order >= 1 && mod.order <= 5 ? (
                      // eslint-disable-next-line @next/next/no-img-element -- staattinen SVG-glyfi
                      <img
                        src={`/moduuli-ikonit/${mod.order}.svg`}
                        alt=""
                        width={22}
                        height={22}
                        className="h-[22px] w-[22px]"
                      />
                    ) : (
                      <span className="text-ink-soft">{mod.order}</span>
                    )}
                    {isDone ? (
                      <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-green-600 text-[9px] font-bold text-white ring-2 ring-white">
                        ✓
                      </span>
                    ) : null}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-ink">
                      {mod.title}
                    </span>
                    {mod.summary ? (
                      <span className="mt-0.5 block text-sm text-ink-muted line-clamp-2">
                        {mod.summary}
                      </span>
                    ) : null}
                    <span className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs font-medium text-ink-muted">
                      <span className="text-ink-soft">Moduuli {mod.order}</span>
                      {mod.durationMinutes ? (
                        <span>⏱ {mod.durationMinutes} min</span>
                      ) : null}
                      {mod.videoCount > 0 ? (
                        <span>
                          🎬 {mod.videoCount} video{mod.videoCount > 1 ? "ta" : ""}
                        </span>
                      ) : null}
                      {mod.questionCount > 0 ? (
                        <span>✅ {mod.questionCount} kysymystä</span>
                      ) : null}
                    </span>
                  </span>
                  <span
                    className={`shrink-0 rounded-pill px-3 py-1 text-xs font-bold ${
                      isDone ? "bg-mint text-green-700" : "bg-ink/5 text-ink-muted"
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

      {/* Miten opiskelet */}
      {info?.howToStudy?.length ? (
        <section className="rounded-card bg-white p-6 card-shadow sm:p-8">
          <h2 className="text-lg font-bold text-ink">Miten opiskelet?</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Jokainen moduuli sisältää nämä neljä osaa.
          </p>

          {/* Ohuet jakoviivat ruudukon sisällä: reunat piirretään soluihin,
              jotta viivat eivät jatku kortin ulkoreunoille. */}
          <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2">
            {info.howToStudy.map((item, i) => (
              <li
                key={item._key}
                className={`flex min-h-56 flex-col items-center justify-start gap-4 px-4 py-8 text-center border-ink/8 ${
                  i % 2 === 0 ? "sm:border-r" : ""
                } ${i < 2 ? "sm:border-b" : ""} ${
                  i > 0 ? "border-t sm:border-t-0" : ""
                }`}
              >
                {item.iconUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- SVG-ikoni, ei kuvamuunnoksia
                  <img
                    src={item.iconUrl}
                    alt=""
                    width={88}
                    height={88}
                    className="h-22 w-22 shrink-0"
                  />
                ) : (
                  <span
                    className="flex h-22 w-22 shrink-0 items-center justify-center rounded-full bg-sand text-2xl"
                    aria-hidden
                  >
                    ✦
                  </span>
                )}
                <span>
                  <span className="block font-bold text-ink">{item.title}</span>
                  {item.description ? (
                    <span className="mt-1 block text-sm leading-relaxed text-ink-muted">
                      {item.description}
                    </span>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>

          <p className="mt-6 rounded-card bg-sand px-5 py-4 text-center text-sm font-medium text-ink">
            Voit edetä täysin omaan tahtiisi ja palata materiaaleihin aina
            tarvittaessa.
          </p>
        </section>
      ) : null}
    </div>
  );
}
