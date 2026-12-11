export type ThemeMode = "light" | "dark";

export interface OfficialRef {
  source: "The Book" | "Rust by Example" | "Rustlings" | "std";
  chapter: string;
  url: string;
}

export interface ExecutionResult {
  success: boolean;
  exitDetail: string;
  stdout: string;
  stderr: string;
  durationMs: number;
  backend: "playground" | "local-cargo" | "local-proxy-playground" | "none";
  networkFailure?: boolean;
  fallbackUsed?: boolean;
}

export interface ValidationResult {
  passed: boolean;
  message: string;
}

export interface Lesson {
  id: string;
  code: string;
  title: string;
  refs: OfficialRef[];
  /** Contenu éditorial structuré en paragraphes/blocs HTML sobres (sans emoji) */
  contentHtml: string;
  exercisePromptHtml: string;
  goalsHtml: string[];
  starterCode: string;
  hintsHtml: string[];
  defaultTestsMode?: boolean;
  allowExportCargo?: boolean;
  validate: (code: string, result: ExecutionResult) => ValidationResult;
}

export interface CurriculumModule {
  id: string;
  number: number;
  title: string;
  bookRange: string;
  lessons: Lesson[];
}

export interface FlatLesson extends Lesson {
  moduleId: string;
  moduleNumber: number;
  moduleTitle: string;
  moduleBookRange: string;
}
