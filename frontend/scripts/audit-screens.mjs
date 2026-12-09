#!/usr/bin/env node
/**
 * Capture design-review screenshots of the DX Connect app.
 *
 * Usage: node scripts/audit-screens.mjs [--only=id,id] [--base=http://localhost:3100]
 *
 * The script reuses an existing server at the base URL or builds and starts a
 * production server on port 3100, signs in per role through the real form, then
 * writes PNGs, INDEX.txt, and audit.zip under frontend/screenshots.
 */
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

import { chromium } from "playwright-core";

const DEFAULT_BASE = "http://localhost:3100";
const PORT = 3100;
const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SCREENSHOTS_DIR = path.join(ROOT, "screenshots");
const PAGES_FILE = path.join(ROOT, "scripts", "audit-pages.json");
const TYPES_FILE = path.join(ROOT, "src", "services", "auth", "types.ts");

/**
 * Parse CLI flags into an options object.
 * @param {string[]} argv
 * @returns {{ only: Set<string> | null, base: string }}
 */
function parseArgs(argv) {
  let only = null;
  let base = DEFAULT_BASE;
  for (const arg of argv) {
    if (arg.startsWith("--only=")) {
      const ids = arg
        .slice("--only=".length)
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean);
      only = new Set(ids);
    } else if (arg.startsWith("--base=")) {
      base = arg.slice("--base=".length).replace(/\/$/, "");
    }
  }
  return { only, base };
}

/**
 * Read the shot definitions from audit-pages.json.
 * @returns {Array<object>}
 */
function readShots() {
  return JSON.parse(readFileSync(PAGES_FILE, "utf8"));
}

/**
 * Read the shared demo password from the mock users module without importing it.
 * @returns {string}
 */
function readDemoPassword() {
  const source = readFileSync(TYPES_FILE, "utf8");
  const match = source.match(/DEMO_PASSWORD\s*=\s*"([^"]+)"/);
  if (!match) {
    throw new Error("Could not find DEMO_PASSWORD in src/services/auth/types.ts");
  }
  return match[1];
}

/**
 * Check whether an HTTP server answers at the base URL.
 * @param {string} base
 * @returns {Promise<boolean>}
 */
async function isServerUp(base) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2000);
  try {
    await fetch(base, { signal: controller.signal });
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Poll the base URL until the server answers or the timeout expires.
 * @param {string} base
 * @param {number} timeoutMs
 * @returns {Promise<void>}
 */
async function waitForServer(base, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await isServerUp(base)) {
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Server at ${base} did not start within ${timeoutMs}ms`);
}

/**
 * Return the platform npm executable.
 * @returns {string}
 */
function npmCommand() {
  return process.platform === "win32" ? "npm.cmd" : "npm";
}

/**
 * Run an npm script to completion and reject on a non-zero exit code.
 * @param {string[]} args
 * @returns {Promise<void>}
 */
function runNpm(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(npmCommand(), args, {
      cwd: ROOT,
      stdio: "inherit",
      shell: process.platform === "win32",
    });
    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`npm ${args.join(" ")} exited with code ${code}`));
      }
    });
  });
}

/**
 * Start the production server on the audit port.
 * @returns {import("node:child_process").ChildProcess}
 */
function startServer() {
  return spawn(npmCommand(), ["run", "start", "--", "-p", String(PORT)], {
    cwd: ROOT,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
}

/**
 * Stop the production server and its child processes.
 * @param {import("node:child_process").ChildProcess | null} child
 * @returns {void}
 */
function stopServer(child) {
  if (!child || child.exitCode !== null) {
    return;
  }
  if (process.platform === "win32") {
    spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
  } else {
    child.kill("SIGTERM");
  }
}

/**
 * Launch the installed Edge browser, falling back to Chrome.
 * @returns {Promise<import("playwright-core").Browser>}
 */
async function launchBrowser() {
  for (const channel of ["msedge", "chrome"]) {
    try {
      const browser = await chromium.launch({ channel, headless: true });
      console.log(`Using installed ${channel} browser.`);
      return browser;
    } catch (error) {
      console.warn(`Could not launch ${channel}: ${error.message}`);
    }
  }
  throw new Error(
    "No Microsoft Edge or Chrome browser was found. Install Edge or Chrome, then run again.",
  );
}

/**
 * Sign in through the real form and wait for the redirect away from /sign-in.
 * @param {import("playwright-core").Page} page
 * @param {string} base
 * @param {string} email
 * @param {string} password
 * @returns {Promise<void>}
 */
async function signIn(page, base, email, password) {
  await page.goto(`${base}/sign-in`, { waitUntil: "networkidle" });
  const emailField = page.getByLabel("Email", { exact: true });
  await emailField.waitFor();
  await emailField.fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((url) => !url.pathname.endsWith("/sign-in"), { timeout: 20000 });
  await page.waitForLoadState("networkidle");
}

/**
 * Run one configured action against the page.
 * @param {import("playwright-core").Page} page
 * @param {{ click?: string, fill?: string, value?: string, press?: string, wait?: number, scrollTo?: string }} action
 * @returns {Promise<void>}
 */
async function runAction(page, action) {
  if (action.click) {
    await page.locator(action.click).first().click();
    return;
  }
  if (action.fill) {
    await page
      .locator(action.fill)
      .first()
      .fill(action.value ?? "");
    return;
  }
  if (action.press) {
    await page.keyboard.press(action.press);
    return;
  }
  if (typeof action.wait === "number") {
    await page.waitForTimeout(action.wait);
    return;
  }
  if (action.scrollTo) {
    await page.locator(action.scrollTo).first().scrollIntoViewIfNeeded();
  }
}

/**
 * Create an empty problem collector for one shot.
 * @returns {{ consoleErrors: string[], pageErrors: string[], failedRequests: string[], status: number }}
 */
function createCollector() {
  return { consoleErrors: [], pageErrors: [], failedRequests: [], status: 0 };
}

/**
 * Forward page diagnostics into the current collector.
 * @param {import("playwright-core").Page} page
 * @param {{ current: ReturnType<typeof createCollector> | null }} state
 * @returns {void}
 */
function attachListeners(page, state) {
  page.on("console", (message) => {
    if (state.current && message.type() === "error") {
      state.current.consoleErrors.push(message.text());
    }
  });
  page.on("pageerror", (error) => {
    if (state.current) {
      state.current.pageErrors.push(error.message);
    }
  });
  page.on("requestfailed", (request) => {
    if (!state.current) {
      return;
    }
    const failure = request.failure()?.errorText ?? "unknown error";
    if (failure.includes("ERR_ABORTED")) {
      return;
    }
    const url = request.url();
    if (url.includes("fonts.googleapis.com") || url.includes("fonts.gstatic.com")) {
      return;
    }
    state.current.failedRequests.push(`${request.method()} ${url} — ${failure}`);
  });
}

/**
 * Lazily create and cache one browser context/page per role, signing in when needed.
 * @param {import("playwright-core").Browser} browser
 * @param {Map<string, { context: import("playwright-core").BrowserContext, page: import("playwright-core").Page, state: { current: ReturnType<typeof createCollector> | null } }>} cache
 * @param {string} role
 * @param {string} base
 * @param {string} password
 * @returns {Promise<{ page: import("playwright-core").Page, state: { current: ReturnType<typeof createCollector> | null } }>}
 */
async function getPageForRole(browser, cache, role, base, password) {
  const cached = cache.get(role);
  if (cached) {
    return { page: cached.page, state: cached.state };
  }

  const context = await browser.newContext({
    baseURL: base,
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  const state = { current: null };
  attachListeners(page, state);

  if (role === "seeker") {
    await signIn(page, base, "seeker@demo.com", password);
  } else if (role === "employer") {
    await signIn(page, base, "employer@demo.com", password);
  }

  cache.set(role, { context, page, state });
  return { page, state };
}

/**
 * Capture one shot at one width and return its problems or a skip reason.
 * @param {import("playwright-core").Page} page
 * @param {{ current: ReturnType<typeof createCollector> | null }} state
 * @param {object} shot
 * @param {number} width
 * @param {number} order
 * @param {string} base
 * @returns {Promise<{ file?: string, skipped?: string, problems: string[] }>}
 */
async function capture(page, state, shot, width, order, base) {
  const collector = createCollector();
  state.current = collector;
  const file = path.join(
    SCREENSHOTS_DIR,
    `${String(order).padStart(2, "0")}-${shot.id}-${width}.png`,
  );
  const problems = [];

  try {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    const response = await page.goto(`${base}${shot.path}`, {
      waitUntil: "networkidle",
      timeout: 30000,
    });
    collector.status = response ? response.status() : 0;
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    for (const action of shot.actions ?? []) {
      await runAction(page, action);
    }
    await page.waitForTimeout(400);

    if (collector.status === 404 && !shot.allow404) {
      state.current = null;
      return { skipped: `HTTP 404 at ${shot.path}`, problems };
    }

    await page.screenshot({ path: file, fullPage: shot.fullPage !== false });
  } catch (error) {
    state.current = null;
    return { skipped: `capture failed: ${error.message}`, problems: [error.message] };
  }

  if (collector.status !== 200 && !(collector.status === 404 && shot.allow404)) {
    problems.push(`HTTP ${collector.status} at ${shot.path}`);
  }
  const consoleErrors = shot.allow404
    ? collector.consoleErrors.filter((message) => !message.includes("status of 404"))
    : collector.consoleErrors;
  for (const message of consoleErrors) {
    problems.push(`console error: ${message}`);
  }
  for (const message of collector.pageErrors) {
    problems.push(`page error: ${message}`);
  }
  for (const message of collector.failedRequests) {
    problems.push(`failed request: ${message}`);
  }

  state.current = null;
  return { file, problems };
}

/**
 * Write INDEX.txt with the shot list, problems, and skipped shots.
 * @param {Array<{ file: string, shot: object, width: number }>} entries
 * @param {string[]} problems
 * @param {string[]} skipped
 * @returns {void}
 */
function writeIndex(entries, problems, skipped) {
  const lines = [];
  for (const entry of entries) {
    lines.push(
      `${path.basename(entry.file)} — ${entry.shot.path} — ${entry.shot.as} — ${entry.width}px`,
    );
  }
  lines.push("", "Problems");
  if (problems.length) {
    for (const problem of problems) {
      lines.push(`- ${problem}`);
    }
  } else {
    lines.push("No problems found.");
  }
  lines.push("", "Skipped");
  if (skipped.length) {
    for (const item of skipped) {
      lines.push(`- ${item}`);
    }
  } else {
    lines.push("None.");
  }
  lines.push("");
  writeFileSync(path.join(SCREENSHOTS_DIR, "INDEX.txt"), lines.join("\n"));
}

/**
 * Zip the screenshots folder with PowerShell (or zip on other platforms).
 * @returns {string} absolute path to the archive
 */
function zipFolder() {
  const zipPath = path.join(SCREENSHOTS_DIR, "audit.zip");
  if (process.platform === "win32") {
    const command =
      `Compress-Archive -Path '${SCREENSHOTS_DIR}\\*' ` + `-DestinationPath '${zipPath}' -Force`;
    const result = spawnSync("powershell.exe", ["-NoProfile", "-Command", command], {
      stdio: "inherit",
    });
    if (result.status !== 0) {
      throw new Error("Compress-Archive failed");
    }
  } else {
    const result = spawnSync("zip", ["-r", zipPath, "."], {
      cwd: SCREENSHOTS_DIR,
      stdio: "inherit",
    });
    if (result.status !== 0) {
      throw new Error("zip failed; install zip or run this script on Windows");
    }
  }
  return zipPath;
}

/**
 * Orchestrate the screenshot audit run.
 * @returns {Promise<void>}
 */
async function main() {
  const { only, base } = parseArgs(process.argv.slice(2));
  const password = readDemoPassword();
  const allShots = readShots();
  const shots = only ? allShots.filter((shot) => only.has(shot.id)) : allShots;

  if (!shots.length) {
    throw new Error(`No shots matched --only=${[...(only ?? [])].join(",")}`);
  }

  rmSync(SCREENSHOTS_DIR, { recursive: true, force: true });
  mkdirSync(SCREENSHOTS_DIR, { recursive: true });

  const cache = new Map();
  const entries = [];
  const problems = [];
  const skipped = [];
  let server = null;
  let browser = null;

  try {
    if (await isServerUp(base)) {
      console.log(`Reusing the server already running at ${base}.`);
    } else {
      console.log(`No server at ${base}. Building the production app...`);
      await runNpm(["run", "build"]);
      console.log(`Starting production server on port ${PORT}...`);
      server = startServer();
      await waitForServer(base, 120000);
    }

    browser = await launchBrowser();

    let order = 0;
    for (const shot of shots) {
      order += 1;
      const { page, state } = await getPageForRole(browser, cache, shot.as, base, password);
      for (const width of shot.widths) {
        const result = await capture(page, state, shot, width, order, base);
        if (result.file) {
          entries.push({ file: result.file, shot, width });
        } else if (result.skipped) {
          skipped.push(`${shot.id} (${width}px): ${result.skipped}`);
        }
        for (const problem of result.problems) {
          problems.push(`${shot.id} (${width}px): ${problem}`);
        }
        console.log(
          result.file ? `Saved ${path.basename(result.file)}` : `Skipped ${shot.id} at ${width}px`,
        );
      }
    }
  } finally {
    if (browser) {
      await browser.close();
    }
    stopServer(server);
  }

  writeIndex(entries, problems, skipped);
  const zipPath = zipFolder();
  console.log(`\nScreenshots: ${SCREENSHOTS_DIR}`);
  console.log(`Archive: ${zipPath}`);
}

main().catch((error) => {
  console.error(`Audit failed: ${error.message}`);
  process.exitCode = 1;
});
