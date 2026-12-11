import type { CurriculumModule, FlatLesson } from "../types";

interface HomeViewProps {
  modules: CurriculumModule[];
  currentLesson: FlatLesson;
  completedIds: Record<string, boolean>;
  completedCount: number;
  totalCount: number;
  hasStarted: boolean;
  onStartOrResume: () => void;
  onOpenCompiler: () => void;
  onSelectLesson: (lessonId: string) => void;
}

const OFFICIAL_SOURCES = [
  {
    name: "The Rust Programming Language",
    label: "doc.rust-lang.org/book",
    url: "https://doc.rust-lang.org/book/"
  },
  {
    name: "Rust by Example",
    label: "doc.rust-lang.org/rust-by-example",
    url: "https://doc.rust-lang.org/rust-by-example/"
  },
  {
    name: "Rustlings",
    label: "github.com/rust-lang/rustlings",
    url: "https://github.com/rust-lang/rustlings"
  },
  {
    name: "Bibliothèque standard (std)",
    label: "doc.rust-lang.org/std",
    url: "https://doc.rust-lang.org/std/"
  }
];

export function HomeView({
  modules,
  currentLesson,
  completedIds,
  completedCount,
  totalCount,
  hasStarted,
  onStartOrResume,
  onOpenCompiler,
  onSelectLesson
}: HomeViewProps) {
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <main className="flex-1 overflow-y-auto bg-[var(--bg-paper)]">
      <div className="max-w-[920px] mx-auto px-8 py-14 md:px-12 md:py-20">
        {/* En-tête éditorial sobre */}
        <section className="max-w-[60ch] mb-16">
          <p
            className="text-[12px] uppercase tracking-[0.08em] text-[var(--rust)] m-0 mb-4"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            Rust Édition 2024 · Documentation officielle
          </p>

          <h1
            className="text-[36px] md:text-[42px] font-semibold leading-[1.16] tracking-[-0.02em] text-[var(--ink)] m-0 mb-5"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Apprenez Rust de zéro jusqu'à votre premier projet complet.
          </h1>

          <p
            className="text-[18px] leading-[1.7] text-[var(--ink-muted)] m-0 mb-9"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Un manuel interactif en sept étapes, fidèle exclusivement à{" "}
            <em>The Book</em>, <em>Rust by Example</em>, <em>Rustlings</em> et à la
            bibliothèque standard, accompagné d'une compilation réelle{" "}
            <code
              className="text-[0.84em] px-1.5 py-0.5 bg-[var(--bg-code-inline)] text-[var(--ink)]"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              rustc
            </code>
            .
          </p>

          <div className="flex flex-wrap items-center gap-4 mb-10">
            <button
              type="button"
              onClick={onStartOrResume}
              className="px-5 py-2.5 text-[14px] font-medium bg-[var(--rust)] hover:bg-[var(--rust-hover)] text-[#FAF9F5] rounded-[2px] border-0 cursor-pointer"
            >
              {hasStarted
                ? `Reprendre — Chapitre ${currentLesson.code} →`
                : `Commencer — Chapitre ${currentLesson.code} →`}
            </button>

            <button
              type="button"
              onClick={onOpenCompiler}
              className="px-5 py-2.5 text-[14px] font-medium bg-transparent text-[var(--ink)] border border-[var(--rule-strong)] hover:bg-[var(--bg-stone)] rounded-[2px] cursor-pointer"
            >
              Ouvrir le compilateur
            </button>
          </div>

          {/* Progression discrète */}
          <div className="max-w-[360px]">
            <div className="flex items-baseline justify-between text-[12px] text-[var(--ink-muted)] mb-2">
              <span>Progression</span>
              <span style={{ fontFamily: "var(--font-mono)" }}>
                {completedCount} / {totalCount} ({percent} %)
              </span>
            </div>
            <div
              className="h-[2px] w-full bg-[var(--rule)]"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
            >
              <div className="h-full bg-[var(--rust)]" style={{ width: `${percent}%` }} />
            </div>
          </div>
        </section>

        {/* Sommaire éditorial des 7 étapes */}
        <section aria-labelledby="plan-heading" className="pt-12 border-t border-[var(--rule)] mb-16">
          <h2
            id="plan-heading"
            className="text-[22px] font-semibold text-[var(--ink)] m-0 mb-8"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Parcours en 7 étapes
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
            {modules.map((mod) => {
              const doneInMod = mod.lessons.filter((l) => Boolean(completedIds[l.id])).length;
              const allDone = doneInMod === mod.lessons.length;

              return (
                <article key={mod.id} className="pt-4 border-t border-[var(--rule)]">
                  <div className="flex items-baseline justify-between gap-2 mb-1">
                    <span
                      className="text-[11.5px] text-[var(--rust)]"
                      style={{ fontFamily: "var(--font-mono)" }}
                    >
                      Étape 0{mod.number} · {mod.bookRange}
                    </span>
                    <span
                      className={[
                        "text-[11.5px]",
                        allDone ? "text-[var(--ok)]" : "text-[var(--ink-faint)]"
                      ].join(" ")}
                      style={{ fontFamily: "var(--font-mono)" }}
                    >
                      {doneInMod}/{mod.lessons.length}
                    </span>
                  </div>

                  <h3
                    className="text-[18px] font-semibold text-[var(--ink)] m-0 mb-3"
                    style={{ fontFamily: "var(--font-serif)" }}
                  >
                    {mod.title}
                  </h3>

                  <ul className="list-none m-0 p-0 space-y-1">
                    {mod.lessons.map((lesson) => {
                      const isDone = Boolean(completedIds[lesson.id]);
                      return (
                        <li key={lesson.id}>
                          <button
                            type="button"
                            onClick={() => onSelectLesson(lesson.id)}
                            className="w-full flex items-baseline justify-between gap-3 py-1 text-left text-[14px] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer bg-transparent border-0"
                          >
                            <span className="flex items-baseline gap-2.5 min-w-0">
                              <span
                                className="text-[11.5px] text-[var(--ink-faint)] shrink-0"
                                style={{ fontFamily: "var(--font-mono)" }}
                              >
                                {lesson.code}
                              </span>
                              <span className="truncate hover:underline underline-offset-3">
                                {lesson.title}
                              </span>
                            </span>
                            {isDone && (
                              <span
                                className="inline-block w-1.5 h-1.5 bg-[var(--ok)] shrink-0 self-center"
                                aria-label="Validée"
                              />
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </article>
              );
            })}
          </div>
        </section>

        {/* Sources officielles */}
        <section aria-labelledby="sources-heading" className="pt-10 border-t border-[var(--rule)]">
          <h2
            id="sources-heading"
            className="text-[12px] uppercase tracking-[0.08em] text-[var(--ink-faint)] font-medium m-0 mb-5"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            Sources officielles exclusives
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {OFFICIAL_SOURCES.map((src) => (
              <a
                key={src.url}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group block no-underline"
              >
                <span className="block text-[14px] font-medium text-[var(--ink)] group-hover:text-[var(--rust)] mb-0.5">
                  {src.name}
                </span>
                <span
                  className="block text-[11.5px] text-[var(--ink-faint)]"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  {src.label}
                </span>
              </a>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
