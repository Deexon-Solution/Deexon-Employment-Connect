import { spawn, spawnSync } from "node:child_process";
import { chromium } from "playwright-core";

const BASE = "http://localhost:3102";
const PASSWORD = "Password123!";
const results = [];

function record(name, ok, detail = "") {
  results.push({ name, ok: Boolean(ok), detail });
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
}

async function waitForServer() {
  const deadline = Date.now() + 120000;
  while (Date.now() < deadline) {
    try {
      await fetch(BASE);
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
  throw new Error("server did not start");
}

async function fillSignUp(page, { businessName, name, email, phone }) {
  if (businessName) {
    await page.getByLabel("Business name").fill(businessName);
  }
  await page.getByLabel("Full name").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Phone").fill(phone);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("checkbox").check({ force: true });
}

async function signIn(page, email) {
  await page.goto(`${BASE}/sign-in`, { waitUntil: "networkidle" });
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "SIGN IN" }).click();
  await page.waitForURL((url) => !url.pathname.endsWith("/sign-in"), { timeout: 20000 });
  await page.waitForLoadState("networkidle");
}

const server = spawn("npm.cmd", ["run", "start", "--", "-p", "3102"], {
  cwd: process.cwd(),
  stdio: "ignore",
  shell: true,
});

let browser;
try {
  await waitForServer();
  browser = await chromium.launch({ channel: "msedge", headless: true });

  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await context.newPage();

    await page.goto(`${BASE}/sign-up`, { waitUntil: "networkidle" });
    await page.getByText("I'm looking for work").click();
    await page.getByRole("button", { name: "CONTINUE" }).click();
    await page.waitForURL("**/sign-up?role=seeker");
    await fillSignUp(page, {
      name: "Ada Test",
      email: "ada.test@demo.com",
      phone: "08012345678",
    });
    await page.getByRole("button", { name: "CREATE ACCOUNT" }).click();
    await page.waitForURL("**/verify-email?next=/seeker/welcome", { timeout: 20000 });
    record("seeker sign-up reaches verify-email", true);

    await page.getByRole("button", { name: "VERIFY NOW (DEMO)" }).click();
    await page.waitForURL("**/seeker/welcome", { timeout: 20000 });
    record("seeker verify lands on /seeker/welcome", true);

    await page.locator('button[aria-haspopup="dialog"]').first().click();
    await page
      .getByRole("dialog", { name: "Account menu" })
      .filter({ visible: true })
      .getByRole("button", { name: "Sign out" })
      .click();
    await page.waitForURL((url) => url.pathname === "/");
    await signIn(page, "ada.test@demo.com");
    record(
      "sign out then sign in same details",
      new URL(page.url()).pathname === "/seeker/dashboard",
      page.url(),
    );
    await context.close();
  }

  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await context.newPage();
    await page.goto(`${BASE}/sign-up`, { waitUntil: "networkidle" });
    await page.getByText("I'm looking for work").click();
    await page.getByRole("button", { name: "CONTINUE" }).click();
    await page.waitForURL("**/sign-up?role=seeker");
    await fillSignUp(page, {
      name: "Duplicate Test",
      email: "seeker@demo.com",
      phone: "08012345678",
    });
    await page.getByRole("button", { name: "CREATE ACCOUNT" }).click();
    await page
      .getByText("An account with this email already exists. Sign in instead.")
      .first()
      .waitFor({ timeout: 10000 });
    record("duplicate email shows an error", true);
    await context.close();
  }

  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await context.newPage();
    await page.goto(`${BASE}/sign-up`, { waitUntil: "networkidle" });
    await page.getByText("I'm hiring").click();
    await page.getByRole("button", { name: "CONTINUE" }).click();
    await page.waitForURL("**/sign-up?role=employer");
    await fillSignUp(page, {
      businessName: "Test Works Ltd",
      name: "Emeka Test",
      email: "emeka.test@demo.com",
      phone: "08012345678",
    });
    await page.getByRole("button", { name: "CREATE ACCOUNT" }).click();
    await page.waitForURL("**/verify-email?next=/employer/setup", { timeout: 20000 });
    await page.getByRole("button", { name: "VERIFY NOW (DEMO)" }).click();
    await page.waitForURL("**/employer/setup", { timeout: 20000 });
    record("employer sign-up reaches /employer/setup", true);
    await context.close();
  }

  for (const [email, path] of [
    ["seeker@demo.com", "/seeker/dashboard"],
    ["employer@demo.com", "/employer"],
    ["admin@demo.com", "/admin/approvals"],
    ["both@demo.com", "/seeker/dashboard"],
  ]) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await context.newPage();
    await signIn(page, email);
    record(`sign in ${email} lands on ${path}`, new URL(page.url()).pathname === path, page.url());
    if (email === "both@demo.com") {
      await page.locator('button[aria-haspopup="dialog"]').first().click();
      await page
        .getByRole("dialog", { name: "Account menu" })
        .filter({ visible: true })
        .getByRole("button", { name: "Switch to employer" })
        .click();
      await page.waitForURL("**/employer", { timeout: 20000 });
      record("both@demo.com switches to employer", true);
    }
    await context.close();
  }

  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    for (const path of [
      "/sign-in",
      "/sign-up",
      "/sign-up?role=seeker",
      "/verify-email",
      "/reset-password",
    ]) {
      await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      record(`390px no horizontal overflow ${path}`, overflow <= 1, `overflow ${overflow}px`);
    }
    await context.close();
  }

  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await context.newPage();
    await page.goto(`${BASE}/sign-up`, { waitUntil: "networkidle" });
    await page.locator('input[value="seeker"]').focus();
    const outline = await page.evaluate(() => {
      const label = document.querySelector('label:has(input[value="seeker"])');
      const style = label ? getComputedStyle(label) : null;
      return style ? `${style.outlineStyle} ${style.outlineWidth}` : "missing";
    });
    record("keyboard focus ring visible on role card", !outline.startsWith("none"), outline);
    await page.keyboard.press("Space");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await page.waitForURL("**/sign-up?role=seeker", { timeout: 10000 });
    record("keyboard selects role and continues", true);
    await context.close();
  }
} finally {
  if (browser) {
    await browser.close();
  }
  spawnSync("taskkill", ["/pid", String(server.pid), "/T", "/F"], { stdio: "ignore" });
}

const failed = results.filter((result) => !result.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
if (failed.length) {
  process.exitCode = 1;
}
