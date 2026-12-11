import type { ExecutionResult } from "../types";

const PLAYGROUND_ENDPOINT = "https://play.rust-lang.org/execute";
const LOCAL_PROXY_ENDPOINT = "/api/execute";

interface ExecuteOptions {
  tests?: boolean;
}

interface PlaygroundPayload {
  channel: "stable";
  mode: "debug";
  edition: "2024";
  crateType: "bin";
  tests: boolean;
  code: string;
  backtrace: boolean;
}

interface RawPlaygroundResponse {
  success?: boolean;
  exitDetail?: string;
  stdout?: string;
  stderr?: string;
  backend?: ExecutionResult["backend"];
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

async function callPlayground(payload: PlaygroundPayload): Promise<Omit<ExecutionResult, "durationMs">> {
  const resp = await fetchWithTimeout(
    PLAYGROUND_ENDPOINT,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify(payload)
    },
    22000
  );

  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status} depuis play.rust-lang.org`);
  }

  const data = (await resp.json()) as RawPlaygroundResponse;
  return {
    success: Boolean(data.success),
    exitDetail: data.exitDetail ?? "",
    stdout: data.stdout ?? "",
    stderr: data.stderr ?? "",
    backend: "playground"
  };
}

async function callLocalProxy(payload: PlaygroundPayload): Promise<Omit<ExecutionResult, "durationMs">> {
  const resp = await fetchWithTimeout(
    LOCAL_PROXY_ENDPOINT,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify(payload)
    },
    25000
  );

  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status} depuis le proxy local`);
  }

  const data = (await resp.json()) as RawPlaygroundResponse;
  return {
    success: Boolean(data.success),
    exitDetail: data.exitDetail ?? "",
    stdout: data.stdout ?? "",
    stderr: data.stderr ?? "",
    backend: data.backend ?? "local-cargo",
    fallbackUsed: true
  };
}

/**
 * Envoie le code Rust vers l'API officielle du Rust Playground (Édition 2024).
 * En cas d'échec réseau sortant, tente automatiquement le serveur proxy local `server.mjs`.
 */
export async function compileAndRunRust(
  code: string,
  options: ExecuteOptions = {}
): Promise<ExecutionResult> {
  const payload: PlaygroundPayload = {
    channel: "stable",
    mode: "debug",
    edition: "2024",
    crateType: "bin",
    tests: Boolean(options.tests),
    code,
    backtrace: false
  };

  const startedAt = performance.now();

  try {
    let result: Omit<ExecutionResult, "durationMs">;
    try {
      result = await callPlayground(payload);
    } catch {
      result = await callLocalProxy(payload);
    }

    return {
      ...result,
      durationMs: Math.round(performance.now() - startedAt)
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      success: false,
      exitDetail: "Connexion impossible",
      stdout: "",
      stderr:
        `Impossible de joindre l'API Rust Playground (${message}).\n\n` +
        `Si votre environnement bloque les requêtes sortantes, démarrez le proxy local :\n` +
        `  npm run proxy\n` +
        `Le serveur server.mjs exécutera alors \`cargo run\` (ou \`cargo test\`) en local.`,
      durationMs: Math.round(performance.now() - startedAt),
      backend: "none",
      networkFailure: true
    };
  }
}
