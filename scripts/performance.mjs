import { execFile } from "node:child_process";
import { appendFile, mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { gzipSync } from "node:zlib";

import { chromium } from "@playwright/test";
import { preview } from "vite";

const host = "127.0.0.1";
const port = 3197;
const directory = "lighthouse-reports";
const pages = JSON.parse(await readFile("src/pages.gen.json", "utf8"));
const article = pages.find(({ path }) => /^\/blog\/(?!tags$)[^/]+$/.test(path));
const routes = ["/", "/projects", "/blog", ...(article ? [article.path] : [])];
await mkdir(directory, { recursive: true });

async function audit(path, attempt) {
  const file =
    directory +
    "/" +
    (path.slice(1).replaceAll("/", "-") || "home") +
    "-" +
    attempt;
  await promisify(execFile)(
    process.execPath,
    [
      fileURLToPath(import.meta.resolve("lighthouse/cli/index.js")),
      "http://" + host + ":" + port + path,
      "--quiet",
      "--chrome-flags=--headless=new --no-first-run",
      "--only-categories=performance,accessibility,best-practices,seo",
      "--output=json",
      "--output=html",
      "--output-path=" + file,
    ],
    {
      env: {
        ...process.env,
        CHROME_PATH: process.env.CHROME_PATH || chromium.executablePath(),
      },
    },
  );
  const report = JSON.parse(await readFile(file + ".report.json", "utf8"));
  if (
    report.runtimeError ||
    report.audits["http-status-code"].score !== 1 ||
    report.finalDisplayedUrl !== report.requestedUrl
  )
    throw new Error("Failed to load " + path);
  const score = (key) => Math.round(report.categories[key].score * 100);
  const value = (key) => report.audits[key].numericValue;
  const scripts = report.audits["network-requests"].details.items
    .filter((r) => r.resourceType === "Script")
    .reduce((total, r) => total + r.resourceSize, 0);
  return {
    performance: score("performance"),
    accessibility: score("accessibility"),
    seo: score("seo"),
    bestPractices: score("best-practices"),
    lcp: value("largest-contentful-paint"),
    cls: value("cumulative-layout-shift"),
    blocking: value("total-blocking-time"),
    js: Math.ceil(scripts / 1024),
  };
}

const minimum = {
  performance: 95,
  accessibility: 100,
  seo: 95,
  bestPractices: 95,
};
const maximum = { lcp: 2500, cls: 0.1, blocking: 200, js: 410 };
function failures(result) {
  return [
    ...Object.entries(minimum)
      .filter(([key, limit]) => !(result[key] >= limit))
      .map(([key, limit]) => key + " below " + limit),
    ...Object.entries(maximum)
      .filter(([key, limit]) => !(result[key] <= limit))
      .map(([key, limit]) => key + " above " + limit),
  ];
}

async function measure(path) {
  const first = await audit(path, 1);
  if (!failures(first).length) return first;
  // Confirm a regression before failing on a noisy runner.
  const second = await audit(path, 2);
  const third = await audit(path, 3);
  return Object.fromEntries(
    Object.keys(first).map((key) => [
      key,
      [first[key], second[key], third[key]].sort((a, b) => a - b)[1],
    ]),
  );
}

const rows = [
  "## Mobile Lighthouse",
  "| Route | Performance | Accessibility | SEO | Best practices | LCP ms | CLS | Blocking ms | JS KiB |",
  "|---|---|---|---|---|---|---|---|---|",
];
const errors = [];
const server = await preview({
  preview: { host, port, strictPort: true },
  logLevel: "error",
});
try {
  for (const path of routes) {
    const result = await measure(path);
    rows.push(
      "| " +
        [
          path,
          result.performance,
          result.accessibility,
          result.seo,
          result.bestPractices,
          Math.round(result.lcp),
          result.cls.toFixed(3),
          Math.round(result.blocking),
          result.js,
        ].join(" | ") +
        " |",
    );
    for (const issue of failures(result)) errors.push(path + " " + issue);
  }
} finally {
  await server.close();
}
const globe = Math.ceil(
  gzipSync(await readFile("public/where.html")).length / 1024,
);
rows.push("", "Globe (gzip) " + globe + " / 175 KiB", "");
if (globe > 175) errors.push("Globe exceeds 175 KiB compressed");
const summary = rows.concat(errors).join("\n");
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY)
  await appendFile(process.env.GITHUB_STEP_SUMMARY, summary + "\n");
if (errors.length) process.exitCode = 1;
