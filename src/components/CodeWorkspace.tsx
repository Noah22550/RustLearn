import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import CodeMirror, { type ReactCodeMirrorRef } from "@uiw/react-codemirror";
import { rust } from "@codemirror/lang-rust";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { Prec } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import { tags as t } from "@lezer/highlight";
import type {
  CurriculumModule,
  ExecutionResult,
  FlatLesson,
  ThemeMode,
  ValidationResult
} from "../types";

interface CodeWorkspaceProps {
  modules: CurriculumModule[];
  lesson: FlatLesson;
  code: string;
  isModified: boolean;
  theme: ThemeMode;
  testsMode: boolean;
  isRunning: boolean;
  result: ExecutionResult | null;
  validation: ValidationResult | null;
  unlockedHintsCount: number;
  completedIds: Record<string, boolean>;
  hasNext: boolean;
  onSelectLesson: (lessonId: string) => void;
  onChangeCode: (nextCode: string) => void;
  onChangeTestsMode: (tests: boolean) => void;
  onResetCode: () => void;
  onRun: () => void;
  onClearOutput: () => void;
  onUnlockHint: () => void;
  onBackToDoc: () => void;
  onGoNext: () => void;
}

const stoneLightTheme = EditorView.theme(
  {
    "&": {
      backgroundColor: "#F2F0E8",
      color: "#1C1B18"
    },
    ".cm-content": {
      caretColor: "#B7410E",
      padding: "20px 16px 24px 8px"
    },
    ".cm-cursor, .cm-dropCursor": {
      borderLeftColor: "#B7410E",
      borderLeftWidth: "1.5px"
    },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection": {
      backgroundColor: "#E3DFD2"
    },
    ".cm-gutters": {
      backgroundColor: "#F2F0E8",
      color: "#9A958A",
      borderRight: "none",
      paddingLeft: "10px",
      paddingRight: "6px"
    },
    ".cm-activeLine": {
      backgroundColor: "#EBE8DE"
    },
    ".cm-activeLineGutter": {
      backgroundColor: "#EBE8DE",
      color: "#1C1B18"
    },
    ".cm-matchingBracket": {
      backgroundColor: "#E0DBCC",
      color: "#1C1B18"
    }
  },
  { dark: false }
);

const stoneLightHighlight = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.definitionKeyword, t.moduleKeyword], color: "#A23A0D", fontWeight: "500" },
  { tag: [t.typeName, t.standard(t.typeName), t.className], color: "#285957" },
  { tag: [t.function(t.variableName), t.definition(t.variableName)], color: "#1C1B18", fontWeight: "500" },
  { tag: [t.string, t.character], color: "#3C6129" },
  { tag: [t.number, t.bool, t.atom], color: "#804C14" },
  { tag: [t.macroName, t.meta, t.attributeName], color: "#6A4B7B" },
  { tag: [t.comment, t.lineComment, t.blockComment], color: "#7E7A70", fontStyle: "italic" },
  { tag: [t.operator, t.punctuation], color: "#5C5951" }
]);

const charcoalDarkTheme = EditorView.theme(
  {
    "&": {
      backgroundColor: "#20201D",
      color: "#E5E3DC"
    },
    ".cm-content": {
      caretColor: "#CF6438",
      padding: "20px 16px 24px 8px"
    },
    ".cm-cursor, .cm-dropCursor": {
      borderLeftColor: "#CF6438",
      borderLeftWidth: "1.5px"
    },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection": {
      backgroundColor: "#33322C"
    },
    ".cm-gutters": {
      backgroundColor: "#20201D",
      color: "#696760",
      borderRight: "none",
      paddingLeft: "10px",
      paddingRight: "6px"
    },
    ".cm-activeLine": {
      backgroundColor: "#262622"
    },
    ".cm-activeLineGutter": {
      backgroundColor: "#262622",
      color: "#E5E3DC"
    },
    ".cm-matchingBracket": {
      backgroundColor: "#38362F",
      color: "#E5E3DC"
    }
  },
  { dark: true }
);

const charcoalDarkHighlight = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.definitionKeyword, t.moduleKeyword], color: "#D6774C", fontWeight: "500" },
  { tag: [t.typeName, t.standard(t.typeName), t.className], color: "#86B3AF" },
  { tag: [t.function(t.variableName), t.definition(t.variableName)], color: "#E5E3DC", fontWeight: "500" },
  { tag: [t.string, t.character], color: "#9DB885" },
  { tag: [t.number, t.bool, t.atom], color: "#D2A86A" },
  { tag: [t.macroName, t.meta, t.attributeName], color: "#B29BC2" },
  { tag: [t.comment, t.lineComment, t.blockComment], color: "#7A776F", fontStyle: "italic" },
  { tag: [t.operator, t.punctuation], color: "#9C998F" }
]);

function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 500);
}

function renderStderrLines(
  stderr: string,
  onJump: (line: number, col: number) => void
) {
  const lines = stderr.split("\n");
  const locRegex = /(src\/main\.rs:(\d+):(\d+))/g;

  return lines.map((line, idx) => {
    let toneClass = "text-[var(--ink-muted)]";
    if (/^error(\[E\d+\])?:/.test(line)) {
      toneClass = "text-[var(--err)] font-medium";
    } else if (/^warning:/.test(line)) {
      toneClass = "text-[var(--warn)] font-medium";
    } else if (/^\s*(Compiling|Finished|Running)\b/.test(line)) {
      toneClass = "text-[var(--ink-faint)]";
    }

    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    locRegex.lastIndex = 0;

    while ((match = locRegex.exec(line)) !== null) {
      if (match.index > lastIndex) {
        parts.push(line.slice(lastIndex, match.index));
      }
      const label = match[1];
      const targetLine = Number(match[2]);
      const targetCol = Number(match[3]);
      parts.push(
        <button
          key={`${idx}-${match.index}`}
          type="button"
          onClick={() => onJump(targetLine, targetCol)}
          className="underline underline-offset-2 text-[var(--rust)] cursor-pointer bg-transparent border-0 p-0 font-inherit"
        >
          {label}
        </button>
      );
      lastIndex = match.index + label.length;
    }

    if (lastIndex < line.length) {
      parts.push(line.slice(lastIndex));
    }

    return (
      <div key={idx} className={toneClass}>
        {parts.length > 0 ? parts : "\u00A0"}
      </div>
    );
  });
}

export function CodeWorkspace({
  modules,
  lesson,
  code,
  isModified,
  theme,
  testsMode,
  isRunning,
  result,
  validation,
  unlockedHintsCount,
  completedIds,
  hasNext,
  onSelectLesson,
  onChangeCode,
  onChangeTestsMode,
  onResetCode,
  onRun,
  onClearOutput,
  onUnlockHint,
  onBackToDoc,
  onGoNext
}: CodeWorkspaceProps) {
  const editorRef = useRef<ReactCodeMirrorRef | null>(null);
  const runRef = useRef(onRun);
  const [showBrief, setShowBrief] = useState<boolean>(true);

  useEffect(() => {
    runRef.current = onRun;
  }, [onRun]);

  const handleJumpToLocation = useCallback((lineNumber: number, colNumber: number) => {
    const view = editorRef.current?.view;
    if (!view) return;
    const clampedLine = Math.min(Math.max(1, lineNumber), view.state.doc.lines);
    const lineObj = view.state.doc.line(clampedLine);
    const pos = Math.min(lineObj.from + Math.max(0, colNumber - 1), lineObj.to);
    view.dispatch({
      selection: { anchor: pos },
      effects: EditorView.scrollIntoView(pos, { y: "center" })
    });
    view.focus();
  }, []);

  const extensions = useMemo(() => {
    const runShortcut = Prec.highest(
      keymap.of([
        {
          key: "Mod-Enter",
          run: () => {
            runRef.current();
            return true;
          }
        }
      ])
    );

    return [
      rust(),
      runShortcut,
      theme === "dark" ? charcoalDarkTheme : stoneLightTheme,
      syntaxHighlighting(theme === "dark" ? charcoalDarkHighlight : stoneLightHighlight)
    ];
  }, [theme]);

  const hasUnitTests = /#\[test\]/.test(lesson.starterCode);
  const hasOutput = Boolean(result || isRunning);
  const durationText = result ? `${(result.durationMs / 1000).toFixed(2)} s` : "";
  const totalHints = lesson.hintsHtml.length;
  const visibleHints = lesson.hintsHtml.slice(0, unlockedHintsCount);
  const allHintsShown = unlockedHintsCount >= totalHints;
  const primaryRef = lesson.refs[0];

  const handleExportCargo = () => {
    downloadTextFile(
      "Cargo.toml",
      `[package]\nname = "minigrep"\nversion = "0.1.0"\nedition = "2024"\n\n[dependencies]\n`
    );
    window.setTimeout(() => downloadTextFile("main.rs", code), 180);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[var(--bg-paper)]">
      {/* Barre de contexte légère du compilateur */}
      <div className="h-[46px] shrink-0 px-6 flex items-center justify-between gap-4 border-b border-[var(--rule)] bg-[var(--bg-paper)] select-none">
        <div className="flex items-center gap-4 min-w-0">
          <select
            aria-label="Choisir l'exercice"
            value={lesson.id}
            onChange={(e) => onSelectLesson(e.target.value)}
            className="max-w-[300px] bg-transparent text-[13px] text-[var(--ink)] border-0 border-b border-[var(--rule-strong)] py-0.5 pr-4 cursor-pointer"
          >
            {modules.map((mod) => (
              <optgroup key={mod.id} label={`${mod.number}. ${mod.title}`}>
                {mod.lessons.map((l) => (
                  <option
                    key={l.id}
                    value={l.id}
                    style={{ backgroundColor: "var(--bg-paper)", color: "var(--ink)" }}
                  >
                    {completedIds[l.id] ? "[ok] " : ""}
                    {l.code} — {l.title}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowBrief((v) => !v)}
            className="text-[12.5px] text-[var(--ink-faint)] hover:text-[var(--ink)] cursor-pointer bg-transparent border-0 p-0 hidden md:inline"
          >
            {showBrief ? "Masquer la consigne" : "Consigne"}
          </button>

          <button
            type="button"
            onClick={onBackToDoc}
            className="text-[12.5px] text-[var(--ink-faint)] hover:text-[var(--ink)] cursor-pointer bg-transparent border-0 p-0 hidden sm:inline"
          >
            Relire le cours
          </button>
        </div>

        <div className="flex items-center gap-5 shrink-0">
          {hasUnitTests && (
            <div
              className="inline-flex items-center gap-2 text-[12px]"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              <button
                type="button"
                onClick={() => onChangeTestsMode(false)}
                className={[
                  "cursor-pointer bg-transparent border-0 p-0",
                  !testsMode
                    ? "text-[var(--ink)] underline underline-offset-4"
                    : "text-[var(--ink-faint)] hover:text-[var(--ink)]"
                ].join(" ")}
              >
                main
              </button>
              <span className="text-[var(--rule-strong)]">/</span>
              <button
                type="button"
                onClick={() => onChangeTestsMode(true)}
                className={[
                  "cursor-pointer bg-transparent border-0 p-0",
                  testsMode
                    ? "text-[var(--ink)] underline underline-offset-4"
                    : "text-[var(--ink-faint)] hover:text-[var(--ink)]"
                ].join(" ")}
              >
                #[test]
              </button>
            </div>
          )}

          {lesson.allowExportCargo && (
            <button
              type="button"
              onClick={handleExportCargo}
              className="text-[12.5px] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer bg-transparent border-0 p-0"
            >
              Exporter Cargo
            </button>
          )}

          {isModified && (
            <button
              type="button"
              onClick={onResetCode}
              className="text-[12.5px] text-[var(--ink-faint)] hover:text-[var(--ink)] cursor-pointer bg-transparent border-0 p-0"
            >
              Réinitialiser
            </button>
          )}

          <button
            type="button"
            onClick={onRun}
            disabled={isRunning}
            title="Ctrl+Entrée ou Cmd+Entrée"
            className="px-4 py-1.5 text-[13px] font-medium bg-[var(--rust)] hover:bg-[var(--rust-hover)] text-[#FAF9F5] rounded-[2px] disabled:opacity-55 disabled:cursor-wait cursor-pointer border-0"
          >
            {isRunning
              ? "Compilation..."
              : testsMode
              ? "Exécuter les tests"
              : "Compiler et exécuter"}
          </button>
        </div>
      </div>

      {/* Corps du compilateur : Consigne concise (optionnelle) + Éditeur/Console */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
        {showBrief && (
          <aside
            aria-label="Consigne de l'exercice"
            className="w-full lg:w-[370px] shrink-0 overflow-y-auto px-7 py-8 bg-[var(--bg-paper)] border-b lg:border-b-0 lg:border-r border-[var(--rule)] max-h-[260px] lg:max-h-none"
          >
            <a
              href={primaryRef.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-[11.5px] text-[var(--ink-faint)] hover:text-[var(--rust)] mb-2"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              {primaryRef.source} · {primaryRef.chapter}
            </a>

            <h2
              className="text-[19px] font-semibold text-[var(--ink)] m-0 mb-4"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              {lesson.title}
            </h2>

            <div
              className="editorial-exercise text-[15px] leading-[1.68] text-[var(--ink-muted)] mb-4"
              style={{ fontFamily: "var(--font-serif)" }}
              dangerouslySetInnerHTML={{ __html: lesson.exercisePromptHtml }}
            />

            <ol
              className="editorial-exercise pl-5 mb-6 space-y-2 text-[14.5px] leading-[1.65] text-[var(--ink)]"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              {lesson.goalsHtml.map((goal, idx) => (
                <li key={idx} dangerouslySetInnerHTML={{ __html: goal }} />
              ))}
            </ol>

            <div className="pt-4 border-t border-[var(--rule)]">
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
                <div className="mt-4 space-y-3" aria-live="polite">
                  {visibleHints.map((hint, idx) => (
                    <div
                      key={idx}
                      className="editorial-hint pl-3.5 py-0.5 border-l-2 border-[var(--rule-strong)] text-[14px] leading-[1.65] text-[var(--ink-muted)]"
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
          </aside>
        )}

        {/* Éditeur CodeMirror + Sortie rustc */}
        <section
          aria-label="Éditeur Rust et console de sortie"
          className="flex-1 min-w-0 flex flex-col min-h-0 bg-[var(--bg-stone)]"
        >
          <div className="flex-1 min-h-[240px] overflow-hidden">
            <CodeMirror
              ref={editorRef}
              value={code}
              height="100%"
              extensions={extensions}
              onChange={onChangeCode}
              basicSetup={{
                lineNumbers: true,
                highlightActiveLineGutter: true,
                highlightActiveLine: true,
                bracketMatching: true,
                closeBrackets: true,
                foldGutter: false,
                autocompletion: false,
                indentOnInput: true
              }}
              indentWithTab={false}
              className="h-full"
            />
          </div>

          <section
            aria-label="Sortie rustc"
            className={[
              "shrink-0 flex flex-col border-t border-[var(--rule)] bg-[var(--bg-paper)] overflow-hidden",
              hasOutput ? "h-[36%] min-h-[160px]" : "h-[46px]"
            ].join(" ")}
          >
            <div className="h-[44px] shrink-0 px-6 flex items-center justify-between select-none">
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-[12px] text-[var(--ink-faint)]">Sortie</span>

                {isRunning && (
                  <span
                    className="text-[12px] text-[var(--warn)]"
                    style={{ fontFamily: "var(--font-mono)" }}
                  >
                    Compilation...
                  </span>
                )}

                {!isRunning && result && (
                  <span
                    className={[
                      "text-[12px]",
                      result.success ? "text-[var(--ok)]" : "text-[var(--err)]"
                    ].join(" ")}
                    style={{ fontFamily: "var(--font-mono)" }}
                  >
                    {result.success ? `ok (${durationText})` : `erreur (${durationText})`}
                  </span>
                )}

                {!hasOutput && (
                  <span
                    className="text-[11.5px] text-[var(--ink-faint)]"
                    style={{ fontFamily: "var(--font-mono)" }}
                  >
                    Ctrl+Entrée
                  </span>
                )}
              </div>

              {hasOutput && (
                <button
                  type="button"
                  onClick={onClearOutput}
                  className="text-[12px] text-[var(--ink-faint)] hover:text-[var(--ink)] cursor-pointer bg-transparent border-0 p-0"
                >
                  Effacer
                </button>
              )}
            </div>

            {hasOutput && (
              <div
                className="flex-1 overflow-y-auto px-6 pb-5 text-[12.5px] leading-[1.65]"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                {validation && result && !result.networkFailure && (
                  <div
                    role="status"
                    className={[
                      "mb-3 pb-3 border-b border-[var(--rule)] flex items-baseline justify-between gap-4 font-sans text-[13px]",
                      validation.passed ? "text-[var(--ok)]" : "text-[var(--ink-muted)]"
                    ].join(" ")}
                  >
                    <span>{validation.message}</span>
                    {validation.passed && hasNext && (
                      <button
                        type="button"
                        onClick={onGoNext}
                        className="shrink-0 text-[12.5px] font-medium text-[var(--rust)] hover:underline underline-offset-3 cursor-pointer bg-transparent border-0 p-0"
                      >
                        Leçon suivante →
                      </button>
                    )}
                  </div>
                )}

                {result && result.stderr.trim().length > 0 && (
                  <div className="mb-3 whitespace-pre-wrap break-words">
                    {renderStderrLines(result.stderr, handleJumpToLocation)}
                  </div>
                )}

                {result && result.stdout.length > 0 && (
                  <pre className="m-0 pt-2.5 border-t border-[var(--rule)] whitespace-pre-wrap break-words text-[var(--ink)]">
                    {result.stdout}
                  </pre>
                )}
              </div>
            )}
          </section>
        </section>
      </div>
    </div>
  );
}
