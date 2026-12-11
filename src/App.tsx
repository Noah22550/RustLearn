import { useCallback, useEffect, useState } from "react";
import { CURRICULUM, FLAT_LESSONS } from "./data/curriculum";
import { compileAndRunRust } from "./services/compiler";
import { HomeView } from "./components/HomeView";
import { Sidebar } from "./components/Sidebar";
import { LessonPane } from "./components/LessonPane";
import { CodeWorkspace } from "./components/CodeWorkspace";
import type { ExecutionResult, ThemeMode, ValidationResult } from "./types";

const STORAGE_KEY = "manuel_rust_state_v1";

type ActiveView = "home" | "doc" | "compiler";

interface PersistedState {
  currentLessonId: string;
  completedIds: Record<string, boolean>;
  drafts: Record<string, string>;
  unlockedHints: Record<string, number>;
  theme: ThemeMode;
}

const DEFAULT_STATE: PersistedState = {
  currentLessonId: FLAT_LESSONS[0].id,
  completedIds: {},
  drafts: {},
  unlockedHints: {},
  theme: "light"
};

const HASH_TO_VIEW: Record<string, ActiveView> = {
  "#accueil": "home",
  "#doc": "doc",
  "#compilateur": "compiler"
};

const VIEW_TO_HASH: Record<ActiveView, string> = {
  home: "#accueil",
  doc: "#doc",
  compiler: "#compilateur"
};

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const validLesson = FLAT_LESSONS.some((l) => l.id === parsed.currentLessonId)
      ? (parsed.currentLessonId as string)
      : DEFAULT_STATE.currentLessonId;

    return {
      currentLessonId: validLesson,
      completedIds: parsed.completedIds ?? {},
      drafts: parsed.drafts ?? {},
      unlockedHints: parsed.unlockedHints ?? {},
      theme: parsed.theme === "dark" ? "dark" : "light"
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function getInitialView(): ActiveView {
  if (typeof window === "undefined") return "home";
  return HASH_TO_VIEW[window.location.hash] ?? "home";
}

export default function App() {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [activeView, setActiveView] = useState<ActiveView>(getInitialView);
  const [testsMode, setTestsMode] = useState<boolean>(false);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [result, setResult] = useState<ExecutionResult | null>(null);
  const [validation, setValidation] = useState<ValidationResult | null>(null);

  const currentIndex = Math.max(
    0,
    FLAT_LESSONS.findIndex((l) => l.id === state.currentLessonId)
  );
  const currentLesson = FLAT_LESSONS[currentIndex];
  const prevLesson = currentIndex > 0 ? FLAT_LESSONS[currentIndex - 1] : undefined;
  const nextLesson =
    currentIndex < FLAT_LESSONS.length - 1 ? FLAT_LESSONS[currentIndex + 1] : undefined;

  const isModified = Object.prototype.hasOwnProperty.call(state.drafts, currentLesson.id);
  const currentCode = isModified ? state.drafts[currentLesson.id] : currentLesson.starterCode;
  const completedCount = FLAT_LESSONS.filter((l) => Boolean(state.completedIds[l.id])).length;
  const hasStarted =
    completedCount > 0 ||
    Object.keys(state.drafts).length > 0 ||
    currentLesson.id !== FLAT_LESSONS[0].id;

  const navigate = useCallback((view: ActiveView, pushHistory = true) => {
    setActiveView(view);
    if (pushHistory && window.location.hash !== VIEW_TO_HASH[view]) {
      window.history.pushState(null, "", VIEW_TO_HASH[view]);
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setActiveView(HASH_TO_VIEW[window.location.hash] ?? "home");
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", state.theme);
  }, [state.theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore si localStorage est indisponible
    }
  }, [state]);

  useEffect(() => {
    setTestsMode(Boolean(currentLesson.defaultTestsMode));
    setResult(null);
    setValidation(null);
  }, [currentLesson.id, currentLesson.defaultTestsMode]);

  const handleSelectLesson = useCallback((lessonId: string) => {
    setState((prev) => ({ ...prev, currentLessonId: lessonId }));
  }, []);

  const handleSelectLessonFromHome = useCallback(
    (lessonId: string) => {
      setState((prev) => ({ ...prev, currentLessonId: lessonId }));
      navigate("doc");
    },
    [navigate]
  );

  const handleChangeCode = useCallback(
    (nextCode: string) => {
      setState((prev) => {
        const nextDrafts = { ...prev.drafts };
        if (nextCode === currentLesson.starterCode) {
          delete nextDrafts[currentLesson.id];
        } else {
          nextDrafts[currentLesson.id] = nextCode;
        }
        return { ...prev, drafts: nextDrafts };
      });
    },
    [currentLesson.id, currentLesson.starterCode]
  );

  const handleResetCode = useCallback(() => {
    if (!isModified) return;
    if (!window.confirm("Restaurer le code initial de cet exercice ?")) return;
    setState((prev) => {
      const nextDrafts = { ...prev.drafts };
      delete nextDrafts[currentLesson.id];
      return { ...prev, drafts: nextDrafts };
    });
    setResult(null);
    setValidation(null);
  }, [isModified, currentLesson.id]);

  const handleUnlockHint = useCallback(() => {
    setState((prev) => {
      const count = prev.unlockedHints[currentLesson.id] ?? 0;
      if (count >= currentLesson.hintsHtml.length) return prev;
      return {
        ...prev,
        unlockedHints: { ...prev.unlockedHints, [currentLesson.id]: count + 1 }
      };
    });
  }, [currentLesson.id, currentLesson.hintsHtml.length]);

  const handleRun = useCallback(async () => {
    if (isRunning) return;
    setIsRunning(true);
    setValidation(null);

    const execResult = await compileAndRunRust(currentCode, { tests: testsMode });
    setIsRunning(false);
    setResult(execResult);

    if (!execResult.networkFailure) {
      const check = currentLesson.validate(currentCode, execResult);
      setValidation(check);
      if (check.passed) {
        setState((prev) => ({
          ...prev,
          completedIds: { ...prev.completedIds, [currentLesson.id]: true }
        }));
      }
    }
  }, [isRunning, currentCode, testsMode, currentLesson]);

  const handleResetProgress = useCallback(() => {
    if (!window.confirm("Effacer votre progression et tous les brouillons ?")) return;
    window.localStorage.removeItem(STORAGE_KEY);
    setState((prev) => ({ ...DEFAULT_STATE, theme: prev.theme }));
    setResult(null);
    setValidation(null);
  }, []);

  const handleToggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === "light" ? "dark" : "light"
    }));
  }, []);

  const navItems: { id: ActiveView; label: string }[] = [
    { id: "home", label: "Accueil" },
    { id: "doc", label: "Cours & Doc" },
    { id: "compiler", label: "Compilateur" }
  ];

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[var(--bg-paper)] text-[var(--ink)]">
      {/* Navbar éditoriale sobre (54px) : Logo | Accueil · Cours & Doc · Compilateur | Progression & Thème */}
      <header className="h-[54px] shrink-0 px-6 grid grid-cols-[1fr_auto_1fr] items-center gap-4 border-b border-[var(--rule)] bg-[var(--bg-paper)] select-none">
        <button
          type="button"
          onClick={() => navigate("home")}
          className="justify-self-start text-[16px] font-semibold tracking-[-0.015em] text-[var(--ink)] hover:text-[var(--rust)] cursor-pointer bg-transparent border-0 p-0"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          Manuel Rust
        </button>

        <nav aria-label="Navigation principale" className="flex items-center gap-7 h-full">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={[
                  "h-full flex items-center text-[13.5px] border-b-2 cursor-pointer bg-transparent border-x-0 border-t-0 px-0.5",
                  isActive
                    ? "border-[var(--rust)] text-[var(--ink)] font-medium"
                    : "border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]"
                ].join(" ")}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="justify-self-end flex items-center gap-5">
          <button
            type="button"
            onClick={() => navigate("doc")}
            title="Aller à la leçon en cours"
            className="text-[12px] text-[var(--ink-faint)] hover:text-[var(--ink)] cursor-pointer bg-transparent border-0 p-0 hidden sm:inline"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            {currentLesson.code} · {completedCount}/{FLAT_LESSONS.length}
          </button>

          <button
            type="button"
            onClick={handleToggleTheme}
            className="text-[12.5px] text-[var(--ink-faint)] hover:text-[var(--ink)] cursor-pointer bg-transparent border-0 p-0"
          >
            {state.theme === "light" ? "Sombre" : "Clair"}
          </button>
        </div>
      </header>

      {/* Vue 1 : Accueil */}
      {activeView === "home" && (
        <HomeView
          modules={CURRICULUM}
          currentLesson={currentLesson}
          completedIds={state.completedIds}
          completedCount={completedCount}
          totalCount={FLAT_LESSONS.length}
          hasStarted={hasStarted}
          onStartOrResume={() => navigate("doc")}
          onOpenCompiler={() => navigate("compiler")}
          onSelectLesson={handleSelectLessonFromHome}
        />
      )}

      {/* Vue 2 : Cours & Doc (Sommaire latéral propre + Page de cours aérée) */}
      {activeView === "doc" && (
        <main className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
          <Sidebar
            modules={CURRICULUM}
            currentLessonId={currentLesson.id}
            completedIds={state.completedIds}
            completedCount={completedCount}
            totalCount={FLAT_LESSONS.length}
            onSelectLesson={handleSelectLesson}
            onResetProgress={handleResetProgress}
          />

          <LessonPane
            lesson={currentLesson}
            isCompleted={Boolean(state.completedIds[currentLesson.id])}
            unlockedHintsCount={state.unlockedHints[currentLesson.id] ?? 0}
            hasPrev={Boolean(prevLesson)}
            hasNext={Boolean(nextLesson)}
            prevTitle={prevLesson ? `${prevLesson.code} — ${prevLesson.title}` : undefined}
            nextTitle={nextLesson ? `${nextLesson.code} — ${nextLesson.title}` : undefined}
            onUnlockHint={handleUnlockHint}
            onOpenCompiler={() => navigate("compiler")}
            onPrev={() => prevLesson && handleSelectLesson(prevLesson.id)}
            onNext={() => nextLesson && handleSelectLesson(nextLesson.id)}
          />
        </main>
      )}

      {/* Vue 3 : Compilateur (Consigne repliable + Éditeur CodeMirror + Sortie rustc) */}
      {activeView === "compiler" && (
        <CodeWorkspace
          modules={CURRICULUM}
          lesson={currentLesson}
          code={currentCode}
          isModified={isModified}
          theme={state.theme}
          testsMode={testsMode}
          isRunning={isRunning}
          result={result}
          validation={validation}
          unlockedHintsCount={state.unlockedHints[currentLesson.id] ?? 0}
          completedIds={state.completedIds}
          hasNext={Boolean(nextLesson)}
          onSelectLesson={handleSelectLesson}
          onChangeCode={handleChangeCode}
          onChangeTestsMode={setTestsMode}
          onResetCode={handleResetCode}
          onRun={handleRun}
          onClearOutput={() => {
            setResult(null);
            setValidation(null);
          }}
          onUnlockHint={handleUnlockHint}
          onBackToDoc={() => navigate("doc")}
          onGoNext={() => {
            if (nextLesson) {
              handleSelectLesson(nextLesson.id);
              navigate("doc");
            }
          }}
        />
      )}
    </div>
  );
}
