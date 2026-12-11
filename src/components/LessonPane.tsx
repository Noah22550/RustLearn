import { useEffect, useRef } from "react";
import type { FlatLesson } from "../types";

interface LessonPaneProps {
  lesson: FlatLesson;
  isCompleted: boolean;
  unlockedHintsCount: number;
  hasPrev: boolean;
  hasNext: boolean;
  prevTitle?: string;
  nextTitle?: string;
  onUnlockHint: () => void;
  onOpenCompiler: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function LessonPane({
  lesson,
  isCompleted,
  unlockedHintsCount,
  hasPrev,
  hasNext,
  prevTitle,
  nextTitle,
  onUnlockHint,
  onOpenCompiler,
  onPrev,
  onNext
}: LessonPaneProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [lesson.id]);

  const primaryRef = lesson.refs[0];
  const secondaryRefs = lesson.refs.slice(1);
  const totalHints = lesson.hintsHtml.length;
  const visibleHints = lesson.hintsHtml.slice(0, unlockedHintsCount);
  const allHintsShown = unlockedHintsCount >= totalHints;

  return (
    <section
      aria-label="Cours et exercice"
      className="flex-1 min-w-0 flex flex-col min-h-0 bg-[var(--bg-paper)]"
    >
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-8 py-12 md:px-14 lg:px-20">
        <article className="max-w-[62ch] mx-auto">
          {/* Référence officielle sobre en tête */}
          <div className="flex items-baseline justify-between gap-4 mb-3">
            <a
              href={primaryRef.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[12.5px] text-[var(--ink-faint)] hover:text-[var(--rust)]"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              {primaryRef.source} · {primaryRef.chapter}
            </a>

            {isCompleted && (
              <span
                className="text-[11.5px] text-[var(--ok)] shrink-0"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                Validée
              </span>
            )}
          </div>

          <h1
            className="text-[30px] font-semibold leading-[1.22] tracking-[-0.02em] text-[var(--ink)] m-0 mb-8"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            {lesson.code} — {lesson.title}
          </h1>

          {/* Cours synthétique */}
          <div
            className="editorial-prose"
            dangerouslySetInnerHTML={{ __html: lesson.contentHtml }}
          />

          {/* Section Exercice pratique + passage direct au compilateur */}
          <section
            aria-labelledby="exercise-heading"
            className="editorial-exercise mt-12 pt-8 border-t border-[var(--rule)]"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-4 mb-4">
              <h2
                id="exercise-heading"
                className="text-[20px] font-semibold text-[var(--ink)] m-0"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                Exercice pratique
              </h2>

              <button
                type="button"
                onClick={onOpenCompiler}
                className="px-4 py-1.5 text-[13px] font-medium bg-[var(--rust)] hover:bg-[var(--rust-hover)] text-[#FAF9F5] rounded-[2px] border-0 cursor-pointer"
              >
                Coder dans le compilateur →
              </button>
            </div>

            <div
              className="text-[16px] leading-[1.72] text-[var(--ink-muted)] mb-4"
              style={{ fontFamily: "var(--font-serif)" }}
              dangerouslySetInnerHTML={{ __html: lesson.exercisePromptHtml }}
            />

            <ol
              className="pl-5 mb-7 space-y-2.5 text-[15.5px] leading-[1.68] text-[var(--ink)]"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              {lesson.goalsHtml.map((goal, idx) => (
                <li key={idx} dangerouslySetInnerHTML={{ __html: goal }} />
              ))}
            </ol>

            {/* Indices progressifs */}
            <div>
              <button
                type="button"
                onClick={onUnlockHint}
                disabled={allHintsShown}
                className="text-[13px] text-[var(--rust)] hover:underline underline-offset-4 disabled:text-[var(--ink-faint)] disabled:no-underline cursor-pointer disabled:cursor-default bg-transparent border-0 p-0"
              >
                {allHintsShown
                  ? `Tous les indices affichés (${totalHints}/${totalHints})`
                  : `Afficher l'indice ${unlockedHintsCount + 1} sur ${totalHints}`}
              </button>

              {visibleHints.length > 0 && (
                <div className="mt-4 space-y-3.5" aria-live="polite">
                  {visibleHints.map((hint, idx) => (
                    <div
                      key={idx}
                      className="editorial-hint pl-4 py-0.5 border-l-2 border-[var(--rule-strong)] text-[15px] leading-[1.68] text-[var(--ink-muted)]"
                      style={{ fontFamily: "var(--font-serif)" }}
                    >
                      <span
                        className="block text-[11px] text-[var(--ink-faint)] mb-0.5"
                        style={{ fontFamily: "var(--font-mono)" }}
                      >
                        Indice {idx + 1}
                      </span>
                      <div dangerouslySetInnerHTML={{ __html: hint }} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Liens complémentaires discrets */}
          {secondaryRefs.length > 0 && (
            <div className="mt-10 text-[12px] text-[var(--ink-faint)] leading-relaxed">
              <span>Voir aussi : </span>
              {secondaryRefs.map((ref, idx) => (
                <span key={`${ref.source}-${ref.chapter}`}>
                  {idx > 0 && <span className="mx-1.5">·</span>}
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[var(--ink)] underline underline-offset-3"
                  >
                    {ref.source} ({ref.chapter})
                  </a>
                </span>
              ))}
            </div>
          )}

          {/* Pagination livre */}
          <footer className="mt-14 pt-6 border-t border-[var(--rule)] flex items-baseline justify-between gap-6">
            <button
              type="button"
              onClick={onPrev}
              disabled={!hasPrev}
              className="text-left text-[13.5px] text-[var(--ink-muted)] hover:text-[var(--ink)] disabled:opacity-0 disabled:pointer-events-none cursor-pointer bg-transparent border-0 p-0"
            >
              <span className="block text-[11px] text-[var(--ink-faint)] mb-0.5">← Précédent</span>
              <span>{prevTitle}</span>
            </button>

            <button
              type="button"
              onClick={onNext}
              disabled={!hasNext}
              className="text-right text-[13.5px] text-[var(--ink-muted)] hover:text-[var(--ink)] disabled:opacity-0 disabled:pointer-events-none cursor-pointer bg-transparent border-0 p-0"
            >
              <span className="block text-[11px] text-[var(--ink-faint)] mb-0.5">Suivant →</span>
              <span>{nextTitle}</span>
            </button>
          </footer>
        </article>
      </div>
    </section>
  );
}
