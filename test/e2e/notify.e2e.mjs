// usage: notify.e2e.mjs [single|tabs]
// Browser test of the notifications against a real local DSH and a scripted model.
// Not part of `npm test`: it needs a browser. See README, "Browser test".
//
//   PLAYWRIGHT_CORE  path of a playwright-core package (required)
//   CHROMIUM         path of a chrome/chromium binary (required)
//   DSH_BIN          dsh bin.js to test (default: this repo's devDependency)
//   SCREENSHOTS      directory for screenshots (optional)
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { startFakeModel } from "./fake-model.mjs";

const repo = fileURLToPath(new URL("../..", import.meta.url));
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE);
const bin = process.env.DSH_BIN ?? join(repo, "node_modules/@deepseek-ai/dsh/lib/bin.js");
const shots = process.env.SCREENSHOTS;
const root = mkdtempSync(join(tmpdir(), "steen-ui-e2e-"));
const work = join(root, "work");
const profile = join(root, "dsh/profiles/web");
const model = await startFakeModel();

mkdirSync(join(profile, "node_modules/@jaco-tech"), { recursive: true });
mkdirSync(work, { recursive: true });
symlinkSync(repo, join(profile, "node_modules/@jaco-tech/dsh-steen-ui"));
writeFileSync(join(profile, "cordis.patch.yml"), `
- insert:
    - id: steen-ui
      name: '@jaco-tech/dsh-steen-ui'
- id: ui-brand-official
  disabled: true
- id: workspace-controller
  config:
    documentsDirectory: '${work}'
- id: llm-pi-ai
  config:
    providers:
      fake:
        apiKeyEnv: FAKE_KEY
        api: openai-completions
        baseURL: http://127.0.0.1:${model.port}/v1
        models:
          - id: scripted
            contextWindow: 100000
- id: agent-default-model
  config:
    provider: fake
    model: scripted
`);

const env = { PATH: process.env.PATH, HOME: root, DSH_HOME: join(root, "dsh"), FAKE_KEY: "none", LANG: "C.UTF-8" };
const dsh = spawn(process.execPath, [bin, "--profile", "web", "--no-open", "--host", "127.0.0.1", "--port", "0"], { cwd: work, env });
let log = "";
dsh.stdout.on("data", (d) => { log += d; });
dsh.stderr.on("data", (d) => { log += d; });

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(what, fn, ms = 10000) {
  const end = Date.now() + ms;
  for (;;) {
    const value = await fn();
    if (value) return value;
    if (Date.now() > end) throw new Error("timed out: " + what);
    await wait(100);
  }
}

// Records what is shown on top of the browser's own Notification, and lets the
// test move the clock (a "long" job without waiting a minute).
function instrument() {
  let skew = 0;
  const now = Date.now.bind(Date);
  Date.now = () => now() + skew;
  window.__skip = (ms) => { skew += ms; };
  window.__notes = [];
  const Native = window.Notification;
  window.__asked = 0;
  window.Notification = class extends Native {
    static requestPermission() { window.__asked++; return Native.requestPermission(); }
    constructor(title, options) { super(title, options); window.__notes.push({ title, options, note: this, closed: false }); }
    close() { const n = window.__notes.find((x) => x.note === this); if (n) n.closed = true; super.close(); }
  };
}

const results = [];
let failed = false;
async function check(name, fn) {
  try { await fn(); results.push("ok    " + name); } catch (error) { failed = true; results.push("FAIL  " + name + "\n      " + error.message.split("\n").join("\n      ")); }
}

let browser;
try {
  const url = await until("DSH start", () => /http:\/\/127\.0\.0\.1:\d+\/\S*/.exec(log)?.[0], 40000);
  const origin = new URL(url).origin;
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM, headless: true, args: ["--headless=new"], ignoreDefaultArgs: ["--headless"] });
  const context = await browser.newContext({ locale: "nl-BE", viewport: { width: 1280, height: 800 } });
  await context.addInitScript(instrument);

  const openTab = async (target) => {
    const page = await context.newPage();
    // Playwright pretends every page has focus; the test needs the real thing.
    const cdp = await context.newCDPSession(page);
    await cdp.send("Emulation.setFocusEmulationEnabled", { enabled: false });
    page.on("pageerror", (e) => { log += "\npageerror " + e.message; });
    page.on("console", (m) => { if (m.type() === "error" || m.text().includes("steen-ui")) log += "\nconsole " + m.text(); });
    await page.goto(target);
    return page;
  };
  const rpc = async (method, args, name = "request") => {
    const path = method.includes("/") ? method : `session/${method}`;
    const response = await context.request.post(`${origin}/api/${path}`, {
      headers: { origin },
      data: { type: "client-request", rpcId: crypto.randomUUID(), method: path, payload: { args: { [name]: args } } },
    });
    const body = await response.text();
    assert.ok(response.ok() && !body.includes('"ok":false'), `${method}: ${response.status()} ${body.slice(0, 300)}`);
    return JSON.parse(body);
  };
  const create = async (name) => { await rpc("create", { sessionId: name, cwd: work }); return name; };
  const say = (sessionId, text) => rpc("prompt", { requestId: crypto.randomUUID(), sessionId, mode: "queue", content: [{ type: "text", text }] });
  const notes = (page) => page.evaluate(() => window.__notes.map((n) => ({ title: n.title, body: n.options.body, silent: n.options.silent, closed: n.closed })));
  const allNotes = async (...pages) => (await Promise.all(pages.map(notes))).flat();
  const titleIs = (page, expected) => until(`title ${expected}`, async () => (await page.title()) === expected).catch(async (e) => { throw new Error(`${e.message}; it is "${await page.title()}"`); });
  const clear = (...pages) => Promise.all(pages.map((p) => p.evaluate(() => { window.__notes = []; })));
  const settle = () => wait(3500);

  const a = await openTab(url);
  await a.waitForLoadState("networkidle");
  await a.getByRole("button", { name: "Continue" }).click({ timeout: 5000 }).catch(() => {}); // DSH's own first-run notice
  const blank = await context.newPage();
  await blank.goto("about:blank");
  const away = () => blank.bringToFront();

  const focusState = (page) => page.evaluate(() => document.visibilityState + "/" + document.hasFocus());
  await check("the test really has a tab in the background", async () => {
    await a.bringToFront(); await wait(300);
    assert.equal(await focusState(a), "visible/true");
    await away(); await wait(300);
    assert.match(await focusState(a), /false$/);
  });

  await check("loading the page asks for nothing", async () => {
    assert.deepEqual(await notes(a), []);
    assert.equal(await a.evaluate(() => window.__asked), 0);
  });

  const ask1 = await create("demo-vraag-1");
  await check("waiting: number in the title, no notification while switched off", async () => {
    await say(ask1, "ask now");
    await titleIs(a, "(1) Assistant");
    await settle();
    assert.deepEqual(await notes(a), []);
  });

  const browserCdp = await browser.newBrowserCDPSession();
  const { targetInfo } = await (await context.newCDPSession(a)).send("Target.getTargetInfo");
  const permission = async (setting) => {
    await browserCdp.send("Browser.setPermission", { permission: { name: "notifications" }, setting, origin, browserContextId: targetInfo.browserContextId });
  };
  const viewing = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("dsh.sessions.current") || "{}").sessionId);
  // Shows one conversation in this tab, as a returning user would find it.
  const view = async (page, id) => {
    await page.evaluate((sessionId) => localStorage.setItem("dsh.sessions.current", JSON.stringify({ sessionId })), id);
    await page.reload();
    await page.waitForLoadState("networkidle");
  };
  const shot = async (page, name) => { if (!shots) return; await page.getByText("Browsermeldingen", { exact: true }).scrollIntoViewIfNeeded({ timeout: 1000 }).catch(() => {}); await page.screenshot({ path: join(shots, name + ".png") }); };
  const openSettings = async (page) => {
    await page.getByRole("button", { name: "Account menu" }).click();
    await page.getByRole("menuitem", { name: /settings/i }).click();
    await page.getByText("Browsermeldingen", { exact: true }).waitFor({ timeout: 8000 });
  };
  const running = (name, ms, ...pages) => async (text) => {
    await say(name, text);
    await wait(1200);
    await Promise.all(pages.map((p) => p.evaluate((n) => window.__skip(n), ms)));
  };
  const scenarios = await import(`./scenarios-${process.argv[2] ?? "single"}.mjs`);
  await scenarios.default({ a, ask1, assert, away, check, clear, create, openSettings, openTab, origin, permission, rpc, running, say, settle, shot, titleIs, notes, allNotes, until, view, viewing, wait });
} catch (error) {
  failed = true;
  results.push("FAIL  " + error.stack);
} finally {
  await browser?.close();
  dsh.kill("SIGTERM");
  model.close();
  console.log(results.join("\n"));
  if (failed) console.log("\n--- log\n" + log.slice(-4000));
  if (process.env.KEEP) console.log(root); else rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
process.exit(failed ? 1 : 0);
