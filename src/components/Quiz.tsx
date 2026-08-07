"use client";

import { useState } from "react";
import type { Quiz as QuizData } from "@/lib/sanity";

const LETTERS = ["A", "B", "C", "D", "E"];

export default function Quiz({ quiz }: { quiz: QuizData }) {
  const questions = quiz.questions ?? [];
  // Valittu vaihtoehto per kysymys; lukittuu ensimmäisen vastauksen jälkeen.
  const [answers, setAnswers] = useState<Record<string, string>>({});

  if (questions.length === 0) return null;

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.filter((q) => {
    const chosen = answers[q._key];
    return chosen && q.options.find((o) => o._key === chosen)?.correct;
  }).length;
  const allAnswered = answeredCount === questions.length;

  return (
    <section className="rounded-card bg-white p-6 card-shadow sm:p-8">
      <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
        <span aria-hidden>✅</span> Testaa osaamisesi
      </h2>
      {quiz.intro ? (
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">{quiz.intro}</p>
      ) : null}

      <ol className="mt-6 space-y-6">
        {questions.map((q, qi) => {
          const chosen = answers[q._key];
          const locked = Boolean(chosen);

          return (
            <li key={q._key}>
              <p className="mb-3 font-semibold text-ink">
                {qi + 1}. {q.question}
              </p>
              <div className="space-y-2">
                {q.options.map((opt, oi) => {
                  const isChosen = chosen === opt._key;
                  const revealCorrect = locked && opt.correct;
                  const revealWrong = locked && isChosen && !opt.correct;

                  return (
                    <button
                      key={opt._key}
                      type="button"
                      disabled={locked}
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [q._key]: opt._key }))
                      }
                      className={`flex w-full items-start gap-3 rounded-card border p-3 text-left text-sm transition ${
                        revealCorrect
                          ? "border-green-600/40 bg-mint"
                          : revealWrong
                            ? "border-accent/50 bg-accent-soft"
                            : locked
                              ? "border-ink/10 bg-white opacity-60"
                              : "border-ink/15 bg-white hover:border-brand hover:bg-brand-soft cursor-pointer"
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          revealCorrect
                            ? "bg-green-700 text-white"
                            : revealWrong
                              ? "bg-accent text-white"
                              : "bg-ink/5 text-ink-soft"
                        }`}
                        aria-hidden
                      >
                        {revealCorrect ? "✓" : revealWrong ? "✕" : LETTERS[oi]}
                      </span>
                      <span
                        className={
                          revealCorrect
                            ? "font-medium text-ink"
                            : "text-ink-soft"
                        }
                      >
                        {opt.text}
                      </span>
                    </button>
                  );
                })}
              </div>
            </li>
          );
        })}
      </ol>

      {allAnswered ? (
        <div className="mt-6 rounded-card bg-brand-soft p-5 text-center">
          <p className="text-2xl font-extrabold text-brand">
            {correctCount}/{questions.length} oikein
          </p>
          <p className="mt-1 text-sm text-ink-soft">
            {correctCount === questions.length
              ? "Täydellinen suoritus! Voit siirtyä eteenpäin. 🎉"
              : "Hyvä! Kertaa vielä väärin menneet kohdat ja jatka sitten eteenpäin."}
          </p>
          {quiz.outro ? (
            <p className="mt-3 text-sm text-ink-soft">{quiz.outro}</p>
          ) : null}
        </div>
      ) : (
        <p className="mt-6 text-center text-xs font-medium text-ink-muted">
          Vastattu {answeredCount}/{questions.length}
        </p>
      )}
    </section>
  );
}
