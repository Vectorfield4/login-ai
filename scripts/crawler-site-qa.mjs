import { spawn, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import readline from "node:readline";
import { fileURLToPath, pathToFileURL } from "node:url";

const DEFAULT_MAX_PAGES = 500;
const DEFAULT_MAX_DEPTH = 6;
// Stay beyond Search Machine's default 15-minute job ceiling so the service
// can finish and close its stream before this client reports a timeout.
const DEFAULT_TIMEOUT_MS = 16 * 60 * 1000;
const PAGE_LIMIT = 500;
const PROJECT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export function parseSitemapXml(xml) {
  if (!/<urlset\b/i.test(xml)) {
    throw new Error(
      "Expected a sitemap urlset; pass the built sitemap-0.xml, not sitemap-index.xml",
    );
  }

  const urls = [...xml.matchAll(/<loc>\s*([\s\S]*?)\s*<\/loc>/gi)].map((match) =>
    decodeXml(match[1].trim()),
  );
  if (urls.length === 0) throw new Error("The sitemap contains no <loc> URLs");

  return [...new Set(urls)];
}

export function routeKey(value) {
  const url = new URL(value);
  let pathname = url.pathname || "/";
  if (pathname !== "/" && !pathname.endsWith("/")) pathname += "/";
  const locale = pathname === "/en" || pathname.startsWith("/en/") ? "en" : "ru";
  return { key: `${locale}:${pathname}`, locale, pathname };
}

export function buildReport({ sitemapUrls, pageEvents, errorEvents, baseUrl, jobId, job }) {
  const base = new URL(baseUrl);
  const expected = new Map(
    sitemapUrls.map((url) => {
      const route = routeKey(url);
      return [route.key, { ...route, sitemapUrl: url }];
    }),
  );
  const discovered = new Map();
  const resolvedKeys = new Set();

  for (const page of pageEvents) {
    const candidates = [page.requested_url, page.final_url, page.canonical_url].filter(Boolean);
    const route = candidates.map(routeKey).find((candidate) => expected.has(candidate.key));
    if (!route) continue;
    const expectedRoute = expected.get(route.key);
    resolvedKeys.add(route.key);
    if (!discovered.has(route.key)) {
      discovered.set(route.key, {
        locale: route.locale,
        path: route.pathname,
        sitemapUrl: expectedRoute.sitemapUrl,
        requestedUrl: page.requested_url,
        finalUrl: page.final_url,
        canonicalUrl: page.canonical_url,
        title: page.title,
        language: page.language,
        httpStatus: page.http_status,
        contentType: page.content_type,
      });
    }
  }

  const errored = new Map();
  const otherErrors = [];
  for (const error of errorEvents) {
    const route = routeKey(error.requested_url);
    const expectedRoute = expected.get(route.key);
    const item = {
      locale: route.locale,
      path: route.pathname,
      url: error.requested_url,
      code: error.error_code,
      message: error.message,
      retryable: error.retryable,
    };
    if (expectedRoute) {
      errored.set(route.key, item);
    } else {
      otherErrors.push(item);
    }
  }

  const missing = [...expected.values()]
    .filter((route) => !resolvedKeys.has(route.key) && !errored.has(route.key))
    .map(({ locale, pathname, sitemapUrl }) => ({ locale, path: pathname, url: sitemapUrl }));
  const discoveredPages = [...discovered.values()].sort((a, b) => a.path.localeCompare(b.path));
  const sitemapErrors = [...errored.values()].sort((a, b) => a.path.localeCompare(b.path));
  const localeCounts = {
    ru: { sitemap: 0, discovered: 0, errors: 0, missing: 0 },
    en: { sitemap: 0, discovered: 0, errors: 0, missing: 0 },
  };
  for (const route of expected.values()) localeCounts[route.locale].sitemap++;
  for (const page of discoveredPages) localeCounts[page.locale].discovered++;
  for (const error of sitemapErrors) localeCounts[error.locale].errors++;
  for (const page of missing) localeCounts[page.locale].missing++;

  return {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    baseUrl: base.origin,
    jobId,
    jobState: job?.state ?? "unknown",
    counters: job?.counters ?? null,
    summary: {
      sitemapPages: expected.size,
      discoveredPages: discoveredPages.length,
      sitemapErrors: sitemapErrors.length,
      missingPages: missing.length,
      otherErrors: otherErrors.length,
      locales: localeCounts,
    },
    discovered: discoveredPages,
    errors: sitemapErrors,
    missing,
    otherErrors,
  };
}

function decodeXml(value) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'");
}

function parseArgs(args) {
  const options = {
    sitemap: join(PROJECT_ROOT, "dist", "sitemap-0.xml"),
    baseUrl: process.env.CRAWLER_SITE_BASE_URL ?? "https://loginai.ru/",
    maxPages: Number(process.env.CRAWLER_QA_MAX_PAGES ?? DEFAULT_MAX_PAGES),
    maxDepth: Number(process.env.CRAWLER_QA_MAX_DEPTH ?? DEFAULT_MAX_DEPTH),
    timeoutMs: Number(process.env.CRAWLER_QA_TIMEOUT_MS ?? DEFAULT_TIMEOUT_MS),
    json: true,
    jobId: null,
    cursorFile: null,
  };

  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === "--help" || arg === "-h") return { help: true };
    if (arg === "--human") {
      options.json = false;
      continue;
    }
    const values = {
      "--sitemap": "sitemap",
      "--base-url": "baseUrl",
      "--max-pages": "maxPages",
      "--max-depth": "maxDepth",
      "--timeout-seconds": "timeoutMs",
      "--job-id": "jobId",
      "--cursor-file": "cursorFile",
    };
    const key = values[arg];
    if (!key) throw new Error(`Unknown option: ${arg}`);
    const value = args[++index];
    if (!value) throw new Error(`${arg} requires a value`);
    options[key] =
      key === "sitemap" || key === "cursorFile"
        ? resolve(value)
        : key === "baseUrl" || key === "jobId"
          ? value
          : Number(value);
    if (arg === "--timeout-seconds") options.timeoutMs *= 1000;
  }

  const base = new URL(options.baseUrl);
  if (!/^https?:$/.test(base.protocol)) throw new Error("--base-url must use HTTP or HTTPS");
  if (base.pathname !== "/" || base.search || base.hash) {
    throw new Error("--base-url must be an origin, without a path, query, or fragment");
  }
  if (
    !Number.isInteger(options.maxPages) ||
    options.maxPages < 1 ||
    options.maxPages > PAGE_LIMIT
  ) {
    throw new Error(`--max-pages must be between 1 and ${PAGE_LIMIT}`);
  }
  if (!Number.isInteger(options.maxDepth) || options.maxDepth < 0 || options.maxDepth > 12) {
    throw new Error("--max-depth must be between 0 and 12");
  }
  if (!Number.isInteger(options.timeoutMs) || options.timeoutMs < 1000) {
    throw new Error("--timeout-seconds must be at least 1");
  }
  return options;
}

function runCliJson(cli, args) {
  const result = spawnSync(cli, [...args, "--json"], {
    encoding: "utf8",
    env: process.env,
    maxBuffer: 1024 * 1024,
    windowsHide: true,
  });
  if (result.error) throw new Error(`Cannot run crawler CLI: ${result.error.message}`);
  if (result.status !== 0) {
    throw new Error(`Crawler CLI failed (${result.status}): ${(result.stderr ?? "").trim()}`);
  }
  const line = result.stdout.trim().split(/\r?\n/).at(-1);
  if (!line) throw new Error("Crawler CLI returned no JSON output");
  return JSON.parse(line);
}

async function streamJob(cli, jobId, cursorFile, timeoutMs) {
  const child = spawn(
    cli,
    ["crawl", "stream", jobId, "--cursor-file", cursorFile, "--include-errors", "--json"],
    { env: process.env, stdio: ["ignore", "pipe", "pipe"], windowsHide: true },
  );
  const exit = new Promise((resolveExit) => child.once("close", resolveExit));
  const events = [];
  let stderr = "";
  child.stderr.setEncoding("utf8");
  child.stderr.on("data", (chunk) => {
    stderr = `${stderr}${chunk}`.slice(-8192);
  });

  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    child.kill();
  }, timeoutMs);
  const lines = readline.createInterface({ input: child.stdout, crlfDelay: Infinity });
  try {
    for await (const line of lines) {
      if (!line.trim()) continue;
      const event = JSON.parse(line);
      const payload = event.payload ?? {};
      if (payload.type === "page") {
        const {
          requested_url,
          final_url,
          canonical_url,
          title,
          language,
          http_status,
          content_type,
        } = payload;
        events.push({
          kind: "page",
          requested_url,
          final_url,
          canonical_url,
          title,
          language,
          http_status,
          content_type,
        });
      } else if (payload.type === "page_error") {
        events.push({ kind: "error", ...payload });
      }
    }
  } finally {
    clearTimeout(timer);
  }

  const code = await exit;
  if (timedOut) throw new Error(`Crawl stream exceeded ${Math.round(timeoutMs / 1000)} seconds`);
  if (code !== 0) throw new Error(`Crawler stream failed (${code}): ${stderr.trim()}`);
  return events;
}

function printReport(report, human) {
  if (!human) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
    return;
  }
  process.stdout.write(
    `${[
      `Crawl job: ${report.jobId} (${report.jobState})`,
      `Sitemap: ${report.summary.sitemapPages}; discovered: ${report.summary.discoveredPages}; errors: ${report.summary.sitemapErrors}; missing: ${report.summary.missingPages}`,
      `RU: ${report.summary.locales.ru.discovered}/${report.summary.locales.ru.sitemap}; EN: ${report.summary.locales.en.discovered}/${report.summary.locales.en.sitemap}`,
      ...report.errors.map((item) => `ERROR ${item.path}: ${item.code} ${item.message}`),
      ...report.missing.map((item) => `MISSING ${item.path}`),
    ].join("\n")}\n`,
  );
}

function printHelp() {
  process.stdout.write(
    "Usage: npm run crawler:qa -- [--sitemap dist/sitemap-0.xml] [--base-url https://loginai.ru/] [--max-pages 500] [--max-depth 6] [--timeout-seconds 960] [--job-id ID] [--cursor-file PATH] [--human]\n\n" +
      "Requires a running Search Machine service and CRAWLER_CLIENT_TOKEN from a secret source.\n" +
      "Set CRAWLER_CLI to the built crawler-cli executable when it is not on PATH.\n" +
      "Use --job-id ID to resume a previous job. Its default cursor is .cache/crawler-qa/ID.cursor.\n",
  );
}

export async function run(argv = process.argv.slice(2)) {
  const options = parseArgs(argv);
  if (options.help) {
    printHelp();
    return 0;
  }
  if (!process.env.CRAWLER_CLIENT_TOKEN && !process.env.CRAWLER_PROJECT_TOKEN) {
    throw new Error("Set CRAWLER_CLIENT_TOKEN from the protected project secret store");
  }

  const cli = process.env.CRAWLER_CLI ?? "crawler-cli";
  const sitemapXml = await readFile(options.sitemap, "utf8");
  const sitemapUrls = parseSitemapXml(sitemapXml);
  const baseUrl = new URL(options.baseUrl).origin;
  const seed = `${baseUrl}/`;
  let jobId = options.jobId;
  let cursorFile;

  try {
    if (!jobId) {
      const started = runCliJson(cli, [
        "crawl",
        "start",
        seed,
        "--max-pages",
        String(options.maxPages),
        "--max-depth",
        String(options.maxDepth),
        "--scope",
        "same-host",
        "--idempotency-key",
        `login-ai-site-qa-${Date.now()}-${randomUUID()}`,
      ]);
      jobId = started.job_id;
      if (!jobId) throw new Error("Crawler CLI start response did not contain job_id");
    }
    cursorFile =
      options.cursorFile ?? join(PROJECT_ROOT, ".cache", "crawler-qa", `${jobId}.cursor`);
    process.stderr.write(`Crawl job ${jobId}; cursor ${cursorFile}\n`);

    const events = await streamJob(cli, jobId, cursorFile, options.timeoutMs);
    const response = runCliJson(cli, ["crawl", "get", jobId]);
    const report = buildReport({
      sitemapUrls,
      pageEvents: events.filter((event) => event.kind === "page"),
      errorEvents: events.filter((event) => event.kind === "error"),
      baseUrl,
      jobId,
      job: response,
    });
    printReport(report, !options.json);
    return report.summary.missingPages || report.summary.sitemapErrors ? 2 : 0;
  } catch (error) {
    if (jobId) {
      const resumableCursor =
        cursorFile ??
        options.cursorFile ??
        join(PROJECT_ROOT, ".cache", "crawler-qa", `${jobId}.cursor`);
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(
        `${message}\nJob ${jobId} is retained; resume with --job-id ${jobId} --cursor-file "${resumableCursor}" or cancel it with crawler-cli crawl cancel ${jobId}.`,
      );
    }
    throw error;
  }
}

function isMain() {
  return process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
}

if (isMain()) {
  run()
    .then((code) => {
      process.exitCode = code;
    })
    .catch((error) => {
      process.stderr.write(`crawler-site-qa: ${error.message}\n`);
      process.exitCode = 1;
    });
}
