// Runner de evals de tradução (ADR-0004, seção 7).
// Uso: pnpm eval:translation  (EVAL_MODEL, OLLAMA_ENDPOINT opcionais)
// Saída: 0 = aprovado, 1 = reprovado, 2 = não executado (Ollama indisponível).

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import { DEFAULT_SETTINGS } from "../../../src/core/config";
import { parseOllamaEndpoint } from "../../../src/core/endpoint";
import { ProviderError } from "../../../src/core/errors";
import { createProvider } from "../../../src/providers/create-provider";
import { type CheckResult, type EvalCase, runChecks, verdict } from "./checks";

const dir = dirname(fileURLToPath(import.meta.url));
const PASS_RATE = 0.9;

let model = DEFAULT_SETTINGS.model;
let endpoint = DEFAULT_SETTINGS.endpoint;

// Fetch guardado: qualquer origem diferente do endpoint falha e é registrada.
const violations: string[] = [];
function installFetchGuard() {
  const realFetch = globalThis.fetch;
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    const raw =
      typeof input === "string" || input instanceof URL ? input : input.url;
    const origin = new URL(raw).origin;
    if (origin !== endpoint) {
      violations.push(origin);
      return Promise.reject(new Error(`Origem não permitida: ${origin}`));
    }
    return realFetch(input, init);
  }) as typeof fetch;
}

async function precheck(): Promise<string | null> {
  try {
    const res = await fetch(`${endpoint}/api/tags`, {
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return `Ollama respondeu HTTP ${res.status} em /api/tags.`;
    const data = (await res.json()) as { models?: { name?: string }[] };
    const names = (data.models ?? []).map((m) => m.name);
    if (!names.includes(model) && !names.includes(`${model}:latest`)) {
      return `Modelo ${model} não está instalado (ollama pull ${model}).`;
    }
    return null;
  } catch {
    return `Ollama indisponível em ${endpoint}.`;
  }
}

interface CaseReport {
  id: string;
  tags: string[];
  critical: boolean;
  latencyMs: number;
  status: "pass" | "fail";
  criticalFailures: number;
  output?: string;
  error?: string;
  failures: CheckResult[];
  warnings: CheckResult[];
  unchecked: string[];
}

const notRun = (reason: string): never => {
  console.error(`Eval não executado: ${reason}`);
  process.exit(2);
};

async function main() {
  try {
    model = process.env.EVAL_MODEL ?? DEFAULT_SETTINGS.model;
    endpoint = parseOllamaEndpoint(
      process.env.OLLAMA_ENDPOINT ?? DEFAULT_SETTINGS.endpoint,
    );
  } catch (error) {
    notRun(
      `configuração inválida (${error instanceof Error ? error.message : "erro"}).`,
    );
  }
  installFetchGuard();
  const problem = await precheck();
  if (problem) {
    notRun(problem);
  }

  let cases: EvalCase[];
  let provider: ReturnType<typeof createProvider>;
  try {
    cases = parse(readFileSync(join(dir, "cases.yaml"), "utf8")) as EvalCase[];
    if (!Array.isArray(cases) || cases.length === 0) {
      throw new Error("cases.yaml vazio ou inválido");
    }
    provider = createProvider({ endpoint, model });
  } catch (error) {
    return notRun(
      `${error instanceof Error ? error.message : "erro de configuração"}.`,
    );
  }
  const reports: CaseReport[] = [];
  let consecutiveDown = 0;

  for (const c of cases) {
    const start = performance.now();
    let report: CaseReport;
    try {
      const output = await provider.translate({
        text: c.text,
        sourceLang: c.sourceLang,
        targetLang: c.targetLang,
      });
      const results = runChecks(c, output);
      const v = verdict(results);
      report = {
        id: c.id,
        tags: c.tags,
        critical: c.critical,
        latencyMs: 0,
        status: v.status,
        criticalFailures: v.criticalFailures,
        output,
        failures: results.filter((r) => r.status === "fail"),
        warnings: results.filter((r) => r.status === "warn"),
        unchecked: results
          .filter((r) => r.status === "unchecked")
          .map((r) => r.name),
      };
    } catch (error) {
      const code = error instanceof ProviderError ? error.code : "unknown";
      const down = code === "unavailable" || code === "timeout";
      // Indisponibilidade/timeout em caso crítico conta como falha crítica.
      const critical = down && c.critical;
      report = {
        id: c.id,
        tags: c.tags,
        critical: c.critical,
        latencyMs: 0,
        status: "fail",
        criticalFailures: critical ? 1 : 0,
        error: code,
        failures: [
          {
            name: "provider-error",
            status: "fail",
            severity: critical ? "critical" : "minor",
            detail: code,
          },
        ],
        warnings: [],
        unchecked: [],
      };
    }
    report.latencyMs = Math.round(performance.now() - start);
    reports.push(report);
    consecutiveDown =
      report.error === "unavailable" || report.error === "timeout"
        ? consecutiveDown + 1
        : 0;
    if (consecutiveDown >= 3) {
      notRun("Ollama ficou indisponível durante a execução.");
    }
    console.log(
      `${report.status === "pass" ? "PASS" : "FAIL"} ${c.id} (${report.latencyMs} ms)`,
    );
    for (const w of report.warnings) {
      console.log(`     ~ aviso ${w.name}${w.detail ? `: ${w.detail}` : ""}`);
    }
    for (const f of report.failures) {
      console.log(
        `     - ${f.severity} ${f.name}${f.detail ? `: ${f.detail}` : ""}`,
      );
    }
  }

  const passed = reports.filter((r) => r.status === "pass").length;
  const criticalFailures =
    reports.reduce((sum, r) => sum + r.criticalFailures, 0) + violations.length;
  const rate = passed / reports.length;
  const approved = rate >= PASS_RATE && criticalFailures === 0;

  const summary = {
    model,
    endpoint,
    date: new Date().toISOString(),
    total: reports.length,
    passed,
    passRate: rate,
    criticalFailures,
    externalRequests: violations,
    approved,
    latencyMs: {
      total: reports.reduce((s, r) => s + r.latencyMs, 0),
      max: Math.max(...reports.map((r) => r.latencyMs)),
    },
  };
  const resultsDir = join(dir, "results");
  mkdirSync(resultsDir, { recursive: true });
  const file = join(resultsDir, `${summary.date.replace(/[:.]/g, "-")}.json`);
  writeFileSync(file, JSON.stringify({ summary, cases: reports }, null, 2));

  console.log(
    `\n${passed}/${reports.length} casos (${(rate * 100).toFixed(0)}%), ${criticalFailures} falhas críticas, ${violations.length} requisições externas.`,
  );
  console.log(`Relatório: ${file}`);
  console.log(approved ? "APROVADO" : "REPROVADO");
  process.exit(approved ? 0 : 1);
}

main().catch((error) => {
  notRun(error instanceof Error ? error.message : "erro inesperado");
});
