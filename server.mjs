/* ==========================================================================
   server.mjs — Serveur proxy local optionnel en Node.js pur (ESM)
   Exécute `cargo run` (ou `cargo test`) en local en Édition 2024 lorsque
   la chaîne Rust est installée, ou relaie vers https://play.rust-lang.org/execute
   si le navigateur ne peut pas joindre directement l'API externe.

   Lancement :
     npm run proxy
     (écoute par défaut sur http://127.0.0.1:3001, déjà configuré dans vite.config.ts)
   ========================================================================== */

import http from "node:http";
import https from "node:https";
import fsp from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { spawn, execFileSync } from "node:child_process";

const HOST = process.env.HOST || "127.0.0.1";
const PORT = Number(process.env.PORT) || 3001;
const RUNNER_DIR = path.join(os.tmpdir(), "manuel-rust-cargo-runner");
const EXECUTION_TIMEOUT_MS = 15_000;

function detectCargoToolchain() {
  const isWin = process.platform === "win32";
  const exe = isWin ? ".exe" : "";
  const homeCargoBin = path.join(os.homedir(), ".cargo", "bin");
  const candidates = ["cargo", path.join(homeCargoBin, `cargo${exe}`)];

  for (const bin of candidates) {
    try {
      const version = execFileSync(bin, ["--version"], {
        encoding: "utf8",
        timeout: 3000,
        stdio: ["ignore", "pipe", "ignore"]
      }).trim();
      return { available: true, cargoBin: bin, extraPath: homeCargoBin, version };
    } catch {
      // Essayer le candidat suivant
    }
  }
  return { available: false, cargoBin: null, extraPath: homeCargoBin, version: null };
}

let toolchain = detectCargoToolchain();
let queue = Promise.resolve();

function enqueue(job) {
  const next = queue.then(job, job);
  queue = next.catch(() => {});
  return next;
}

async function prepareCargoDir(edition = "2024") {
  await fsp.mkdir(path.join(RUNNER_DIR, "src"), { recursive: true });
  const safeEdition = ["2015", "2018", "2021", "2024"].includes(String(edition))
    ? String(edition)
    : "2024";

  const manifest = `[package]
name = "playground"
version = "0.1.0"
edition = "${safeEdition}"

[dependencies]
`;
  await fsp.writeFile(path.join(RUNNER_DIR, "Cargo.toml"), manifest, "utf8");
}

function executeWithLocalCargo({ code, edition = "2024", mode = "debug", tests = false }) {
  return enqueue(async () => {
    await prepareCargoDir(edition);
    await fsp.writeFile(path.join(RUNNER_DIR, "src", "main.rs"), String(code), "utf8");

    const args = tests ? ["test", "--color", "never"] : ["run", "--color", "never"];
    if (mode === "release") args.push("--release");

    const env = { ...process.env };
    const sep = process.platform === "win32" ? ";" : ":";
    env.PATH = `${toolchain.extraPath}${sep}${env.PATH || ""}`;

    return new Promise((resolve) => {
      const child = spawn(toolchain.cargoBin, args, {
        cwd: RUNNER_DIR,
        env,
        windowsHide: true
      });

      let stdout = "";
      let stderr = "";
      let timedOut = false;

      const timer = setTimeout(() => {
        timedOut = true;
        try {
          child.kill("SIGKILL");
        } catch {}
      }, EXECUTION_TIMEOUT_MS);

      child.stdout.on("data", (chunk) => {
        if (stdout.length < 256_000) stdout += chunk.toString("utf8");
      });

      child.stderr.on("data", (chunk) => {
        if (stderr.length < 256_000) stderr += chunk.toString("utf8");
      });

      child.on("error", (err) => {
        clearTimeout(timer);
        resolve({
          success: false,
          exitDetail: "Erreur de lancement cargo",
          stdout,
          stderr: `${stderr}\n${err.message}`.trim(),
          backend: "local-cargo"
        });
      });

      child.on("close", (codeExit) => {
        clearTimeout(timer);
        if (timedOut) {
          resolve({
            success: false,
            exitDetail: `Interrompu après ${EXECUTION_TIMEOUT_MS / 1000}s`,
            stdout,
            stderr: `${stderr}\nerror: délai d'exécution maximal (${EXECUTION_TIMEOUT_MS / 1000}s) dépassé.`.trim(),
            backend: "local-cargo"
          });
          return;
        }
        resolve({
          success: codeExit === 0,
          exitDetail: `Exited with status ${codeExit}`,
          stdout,
          stderr,
          backend: "local-cargo"
        });
      });
    });
  });
}

function relayToPlayground(payload) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({
      channel: payload.channel || "stable",
      mode: payload.mode || "debug",
      edition: payload.edition || "2024",
      crateType: payload.crateType || "bin",
      tests: Boolean(payload.tests),
      code: String(payload.code || ""),
      backtrace: false
    });

    const req = https.request(
      "https://play.rust-lang.org/execute",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(body),
          Accept: "application/json"
        },
        timeout: 22_000
      },
      (res) => {
        let raw = "";
        res.on("data", (chunk) => {
          raw += chunk.toString("utf8");
        });
        res.on("end", () => {
          if ((res.statusCode ?? 500) >= 300) {
            reject(new Error(`HTTP ${res.statusCode}`));
            return;
          }
          try {
            const parsed = JSON.parse(raw);
            resolve({
              success: Boolean(parsed.success),
              exitDetail: parsed.exitDetail || "",
              stdout: parsed.stdout || "",
              stderr: parsed.stderr || "",
              backend: "local-proxy-playground"
            });
          } catch (err) {
            reject(err);
          }
        });
      }
    );

    req.on("timeout", () => req.destroy(new Error("Délai dépassé vers play.rust-lang.org")));
    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

function readJson(req, limitBytes = 512 * 1024) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > limitBytes) {
        reject(new Error("Requête trop volumineuse"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"));
      } catch {
        reject(new Error("Corps JSON invalide"));
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept"
  });
  res.end(JSON.stringify(data));
}

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Accept"
    });
    res.end();
    return;
  }

  const pathname = new URL(req.url || "/", `http://${HOST}:${PORT}`).pathname;

  if (req.method === "GET" && pathname === "/api/health") {
    if (!toolchain.available) toolchain = detectCargoToolchain();
    sendJson(res, 200, {
      ok: true,
      cargoAvailable: toolchain.available,
      cargoVersion: toolchain.version
    });
    return;
  }

  if (req.method === "POST" && pathname === "/api/execute") {
    try {
      const payload = await readJson(req);
      if (typeof payload.code !== "string") {
        sendJson(res, 400, { success: false, stderr: "Champ `code` manquant." });
        return;
      }

      if (!toolchain.available) toolchain = detectCargoToolchain();

      if (toolchain.available) {
        const localResult = await executeWithLocalCargo(payload);
        sendJson(res, 200, localResult);
        return;
      }

      try {
        const proxied = await relayToPlayground(payload);
        sendJson(res, 200, proxied);
      } catch (err) {
        sendJson(res, 200, {
          success: false,
          exitDetail: "Compilateur indisponible",
          stdout: "",
          stderr:
            `error: \`cargo\` n'est pas installé localement et le relais réseau a échoué (${err.message}).\n` +
            `Installez la chaîne Rust officielle depuis https://rustup.rs puis relancez \`npm run proxy\`.`,
          backend: "none"
        });
      }
    } catch (err) {
      sendJson(res, 400, {
        success: false,
        exitDetail: "Requête invalide",
        stdout: "",
        stderr: err.message
      });
    }
    return;
  }

  sendJson(res, 404, { error: "Route introuvable" });
});

server.listen(PORT, HOST, () => {
  console.log(`Proxy local Rust actif sur http://${HOST}:${PORT}`);
  if (toolchain.available) {
    console.log(`Toolchain locale détectée : ${toolchain.version} (cargo run / cargo test)`);
  } else {
    console.log("Toolchain cargo non détectée : relais serveur vers play.rust-lang.org.");
  }
});
