import type { CurriculumModule } from "../types";

interface SidebarProps {
  modules: CurriculumModule[];
  currentLessonId: string;
  completedIds: Record<string, boolean>;
  completedCount: number;
  totalCount: number;
  onSelectLesson: (lessonId: string) => void;
  onResetProgress: () => void;
}

export function Sidebar({
  modules,
  currentLessonId,
  completedIds,
  completedCount,
  totalCount,
  onSelectLesson,
  onResetProgress
}: SidebarProps) {
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <aside
      aria-label="Table des matières"
      className="w-full md:w-[272px] shrink-0 flex flex-col border-b md:border-b-0 md:border-r border-[var(--rule)] bg-[var(--bg-stone)] max-h-[240px] md:max-h-none select-none"
    >
      {/* Progression en tête du sommaire */}
      <div className="px-5 py-4 border-b border-[var(--rule)]">
        <div className="flex items-baseline justify-between mb-2">
          <span className="text-[11px] font-medium uppercase tracking-[0.07em] text-[var(--ink-faint)]">
            Chapitres
          </span>
          <span
            className="text-[11px] text-[var(--ink-muted)]"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            {completedCount} / {totalCount}
          </span>
        </div>
        <div
          className="h-[2px] w-full bg-[var(--rule-strong)]"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <div className="h-full bg-[var(--rust)]" style={{ width: `${percent}%` }} />
        </div>
      </div>

      {/* Table des matières des 7 étapes */}
      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        {modules.map((mod) => (
          <div key={mod.id}>
            <div className="px-2.5 mb-1.5 flex items-baseline justify-between gap-2">
              <h2 className="text-[11.5px] font-semibold text-[var(--ink)] m-0">
                {mod.number}. {mod.title}
              </h2>
            </div>

            <ul className="list-none m-0 p-0 space-y-0.5">
              {mod.lessons.map((lesson) => {
                const isActive = lesson.id === currentLessonId;
                const isDone = Boolean(completedIds[lesson.id]);

                return (
                  <li key={lesson.id}>
                    <button
                      type="button"
                      onClick={() => onSelectLesson(lesson.id)}
                      aria-current={isActive ? "page" : undefined}
                      className={[
                        "w-full flex items-baseline justify-between gap-2 px-2.5 py-1.5 text-left text-[13px] leading-snug border-l-2 cursor-pointer",
                        isActive
                          ? "border-[var(--rust)] bg-[var(--bg-paper)] text-[var(--ink)] font-medium"
                          : "border-transparent text-[var(--ink-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink)]"
                      ].join(" ")}
                    >
                      <span className="flex items-baseline gap-2 min-w-0">
                        <span
                          className={[
                            "text-[11px] shrink-0",
                            isActive ? "text-[var(--rust)]" : "text-[var(--ink-faint)]"
                          ].join(" ")}
                          style={{ fontFamily: "var(--font-mono)" }}
                        >
                          {lesson.code}
                        </span>
                        <span className="truncate">{lesson.title}</span>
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
          </div>
        ))}
      </nav>

      <div className="px-5 py-3 border-t border-[var(--rule)]">
        <button
          type="button"
          onClick={onResetProgress}
          className="text-[11.5px] text-[var(--ink-faint)] hover:text-[var(--ink)] cursor-pointer bg-transparent border-0 p-0"
        >
          Réinitialiser la progression
        </button>
      </div>
    </aside>
  );
}
