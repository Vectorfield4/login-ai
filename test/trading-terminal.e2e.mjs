/**
 * Serve dist locally. Set NODE_PATH to the parent of the Playwright install.
 * node test/trading-terminal.e2e.mjs [http://127.0.0.1:4321/]
 * CHROMIUM_PATH selects a browser. ARTIFACTS_DIR opts into PNGs and a short WebM.
 */
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";

const base = new URL(process.argv[2] ?? "http://127.0.0.1:4321/");
assert.equal(base.protocol, "http:");
assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(base.hostname), "Local preview only");
const { chromium } = createRequire(import.meta.url)("playwright");
const artifacts = process.env.ARTIFACTS_DIR;
if (artifacts) await mkdir(artifacts, { recursive: true });

const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--enable-unsafe-swiftshader"],
});

async function checkMetadata(page, lang, path) {
  const title =
    lang === "ru"
      ? "Разработка программного обеспечения для биржевой торговли"
      : "Custom software development for exchange trading";
  const canonical = `https://loginai.ru${path}`;
  assert.equal(await page.locator("html").getAttribute("lang"), lang);
  assert.equal(await page.locator("h1").innerText(), title);
  assert.equal(await page.title(), `${title} | Login AI`);
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), canonical);
  assert.equal(await page.locator('meta[property="og:url"]').getAttribute("content"), canonical);
  const image = new URL(await page.locator('meta[property="og:image"]').getAttribute("content"));
  assert.equal(image.origin, "https://loginai.ru");
  assert.match(image.pathname, /\.png$/i);
  const schemas = await page.locator('script[type="application/ld+json"]').allTextContents();
  const service = schemas
    .map((json) => JSON.parse(json))
    .find((node) => node["@type"] === "Service");
  assert.equal(service?.url, canonical);
  assert.equal(service.name, title);
  assert.equal(
    service.description,
    await page.locator('meta[name="description"]').getAttribute("content"),
  );
  const cta = page.locator('[data-trading-terminal] a[data-ym-goal="service_detail_hero"]');
  assert.equal(await cta.getAttribute("href"), `/${lang}/contacts/`);
  assert.ok(await cta.isVisible());
}

async function checkScene(page, lang, path, capture) {
  const canvas = page.locator('[data-terminal-scene="webgl"] canvas');
  await canvas.waitFor();
  assert.ok(
    await canvas.evaluate(
      (node) => !!node.getContext("webgl2") && getComputedStyle(node).opacity === "1",
    ),
  );
  const toggle = page.locator("[data-terminal-switch]");
  const goals = () => page.evaluate(() => window.testGoals);
  const ready = page.locator('[data-trading-terminal="ready"] output');
  const status = await ready.innerText();
  // Let the 1.16 s stagger finish. Mask the changing page background when comparing 3D frames.
  async function frame(name) {
    await page.waitForTimeout(1450);
    await capture(name);
    return canvas.screenshot({ style: "[data-terminal-scene] { background: #101820 !important }" });
  }
  const initial = await frame("ready");
  assert.deepEqual(await goals(), []);
  await toggle.click();
  const halted = page.locator('[data-trading-terminal="halted"] output');
  assert.notEqual(await halted.innerText(), status);
  const stopped = await frame("halted");
  assert.ok(!stopped.equals(initial), "WebGL scene did not change");
  const id = "trading_terminal_activated";
  const expected = [[109615934, "reachGoal", id, { lang, page: path, placement: id }]];
  assert.deepEqual(await goals(), expected);
  await toggle.press("Enter");
  assert.equal(await ready.innerText(), status);
  assert.ok(!stopped.equals(await frame("restored")), "WebGL scene did not resume");
  await toggle.press("Space");
  await halted.waitFor();
  await toggle.press("Enter");
  await ready.waitFor();
  assert.deepEqual(await goals(), expected);
}

async function checkPage(lang, mode) {
  const viewport = mode === "mobile" ? { width: 375, height: 812 } : { width: 1440, height: 960 };
  const record = artifacts && lang === "ru" && mode === "desktop";
  const context = await browser.newContext({
    viewport,
    javaScriptEnabled: mode !== "static",
    reducedMotion: mode === "desktop" ? "no-preference" : "reduce",
    recordVideo: record ? { dir: artifacts, size: viewport } : undefined,
    serviceWorkers: "block",
  });
  const errors = [];
  try {
    await context.route("**/*", (route) =>
      new URL(route.request().url()).origin === base.origin
        ? route.continue()
        : route.fulfill({ status: 200, contentType: "application/javascript", body: "" }),
    );
    await context.addInitScript(() => {
      window.testGoals = [];
      window.ym = (...args) => {
        if (args[1] === "reachGoal") window.testGoals.push(args);
      };
    });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("response", (response) => {
      if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
    });
    const path = `/${lang}/services/trading-software/`;
    const capture = async (label) => {
      if (artifacts) await page.screenshot({ path: join(artifacts, `${lang}-${label}.png`) });
    };
    assert.equal((await page.goto(new URL(path, base).href))?.status(), 200);
    await checkMetadata(page, lang, path);
    if (mode === "desktop") {
      await checkScene(page, lang, path, capture);
    } else {
      const toggle = page.locator("[data-terminal-switch]");
      if (mode === "static") assert.equal(await toggle.count(), 0);
      else await toggle.waitFor();
      const poster = page.locator('[data-terminal-scene="poster"] img');
      assert.ok(
        await poster.evaluate(
          (img) => img.naturalWidth > 0 && getComputedStyle(img).opacity === "1",
        ),
      );
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      );
      await capture(mode);
    }
    assert.deepEqual(errors, []);
    console.log(`OK ${lang} ${mode}`);
  } finally {
    await context.close();
  }
}

try {
  for (const lang of ["ru", "en"]) {
    for (const mode of ["desktop", "mobile", "static"]) await checkPage(lang, mode);
  }
} finally {
  await browser.close();
}
