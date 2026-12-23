import { test } from "node:test";
import assert from "node:assert/strict";
import { loadClient } from "./client-harness.mjs";

const { notify: N } = loadClient().module;

// One browser: storage, clock and lock shared by its tabs; one Host status table.
function browser({ permission = "granted", enabled = true, sound = false } = {}) {
  const data = new Map([["steen-notify-prefs", JSON.stringify({ enabled, sound })]]);
  const world = { now: 1_000_000, notes: [], rows: new Map(), byId: {}, archived: new Set(), scheduled: async () => false, tabs: [], asked: 0, errors: [] };
  let chain = Promise.resolve();
  const locks = { request: (_name, fn) => (chain = chain.then(fn)) };

  world.session = (id, extra = {}) => {
    world.byId[id] = { id, retainedBy: {}, updatedAt: 0, ...extra };
    world.rows.set(id, { running: false, pendingInteraction: undefined, completionUnread: false, completionFailed: false });
  };
  world.set = async (id, change) => {
    world.rows.set(id, { ...world.rows.get(id), ...change });
    world.tabs.forEach((tab) => tab.notifier.refresh());
    await world.flush();
  };
  world.flush = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); world.tabs.forEach((t) => t.notifier.storageChanged()); };
  world.advance = async (ms) => {
    world.now += ms;
    for (const tab of world.tabs) for (const timer of [...tab.timers]) if (timer.at <= world.now) { tab.timers.delete(timer); timer.fn(); }
    await world.flush();
  };
  world.run = async (id, ms, failed = false) => {
    await world.set(id, { running: true, completionUnread: false });
    await world.advance(ms);
    await world.set(id, { running: false });
    await world.set(id, { completionUnread: true, completionFailed: failed });
    await world.advance(N.GRACE_MS);
  };
  world.tab = () => {
    const tab = { focused: false, view: undefined, title: 0, opened: [], timers: new Set() };
    class Notification {
      static permission = permission;
      static requestPermission() { world.asked++; Notification.permission = world.answer ?? "granted"; return Promise.resolve(Notification.permission); }
      constructor(title, options) { Object.assign(this, { title, options, closed: false }); world.notes.push(this); }
      close() { this.closed = true; this.onclose?.(); }
    }
    const env = {
      storage: { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => { data.set(k, v); } },
      locks, Notification, now: () => world.now,
      setTimeout: (fn, ms) => { const t = { fn, at: world.now + ms }; tab.timers.add(t); return t; },
      clearTimeout: (t) => tab.timers.delete(t),
      focused: () => tab.focused, focus: () => { tab.focused = true; },
    };
    tab.prefs = N.createPrefs(env);
    tab.notifier = N.createNotifier({
      status: { getSnapshot: () => world.rows },
      sessions: { getSnapshot: () => ({
        ids: Object.keys(world.byId).filter((id) => world.byId[id].origin !== "subagent"),
        byId: Object.fromEntries(Object.entries(world.byId).map(([id, row]) => [id, { ...row, retainedBy: tab.view === id ? { mainView: 1 } : {} }])),
      }) },
      archived: () => world.archived, scheduled: (...args) => world.scheduled(...args),
      open: (id) => tab.opened.push(id), prefs: tab.prefs, title: { set: (n) => { tab.title = n; } }, env,
    });
    world.tabs.push(tab);
    tab.notifier.refresh();
    return tab;
  };
  return world;
}
const question = (callId = "c1") => ({ kind: "question", callId, key: "local" });

test("waiting: counted, notified once, click opens the conversation", async () => {
  const w = browser();
  w.session("s1", { title: "Geheim" });
  const tab = w.tab();
  await w.set("s1", { running: true, pendingInteraction: question() });
  assert.equal(tab.title, 1);
  assert.equal(w.notes.length, 0, "grace first");
  await w.advance(N.GRACE_MS);
  await w.advance(60000);
  assert.equal(w.notes.length, 1);
  assert.equal(w.notes[0].title, "Assistant");
  assert.equal(w.notes[0].options.body, N.TEXT.waiting);
  assert.equal(w.notes[0].options.silent, true);
  w.notes[0].onclick();
  assert.deepEqual(tab.opened, ["s1"]);
  assert.equal(tab.focused, true);
});

test("two tabs: one notification, in whichever claims it first", async () => {
  const w = browser();
  w.session("s1");
  const [a, b] = [w.tab(), w.tab()];
  await w.set("s1", { pendingInteraction: question() });
  await w.advance(N.GRACE_MS);
  assert.equal(w.notes.length, 1);
  assert.deepEqual([a.title, b.title], [1, 1]);
  await w.set("s1", { pendingInteraction: undefined });
  await w.run("s1", 61000);
  assert.equal(w.notes.length, 2);
});

test("looking at the conversation in one tab silences the other, also after looking away", async () => {
  const w = browser();
  w.session("s1");
  const [a, b] = [w.tab(), w.tab()];
  Object.assign(b, { focused: true, view: "s1" });
  await w.set("s1", { pendingInteraction: question() });
  await w.advance(N.GRACE_MS);
  b.focused = false;
  await w.set("s1", {});
  assert.equal(w.notes.length, 0);
  assert.deepEqual([a.title, b.title], [0, 0]);
  await w.set("s1", { pendingInteraction: question("c2") });
  await w.advance(N.GRACE_MS);
  assert.equal(w.notes.length, 1, "the next question is a new event");
});

test("answering closes the notification", async () => {
  const w = browser();
  w.session("s1");
  const tab = w.tab();
  await w.set("s1", { pendingInteraction: question() });
  await w.advance(N.GRACE_MS);
  await w.set("s1", { pendingInteraction: undefined });
  assert.equal(w.notes[0].closed, true);
  assert.equal(tab.title, 0);
});

test("a question answered within the grace time notifies nobody", async () => {
  const w = browser();
  w.session("s1");
  w.tab();
  await w.set("s1", { pendingInteraction: question() });
  await w.set("s1", { pendingInteraction: undefined });
  await w.advance(N.GRACE_MS);
  assert.equal(w.notes.length, 0);
});

test("finished: long is normal, short is quiet, reading clears", async () => {
  const w = browser();
  w.session("s1");
  const tab = w.tab();
  await w.run("s1", 5000);
  assert.deepEqual([tab.title, w.notes.length], [0, 0]);
  await w.run("s1", 61000);
  assert.equal(tab.title, 1);
  assert.equal(w.notes[0].options.body, N.TEXT.done);
  await w.set("s1", { completionUnread: false });
  assert.equal(tab.title, 0);
  assert.equal(w.notes[0].closed, true);
});

test("the unread mark may arrive before the run ends", async () => {
  const w = browser();
  w.session("s1");
  const tab = w.tab();
  await w.set("s1", { running: true });
  await w.advance(61000);
  await w.set("s1", { completionUnread: true });
  assert.equal(tab.title, 0);
  await w.set("s1", { running: false });
  await w.advance(N.GRACE_MS);
  assert.deepEqual([tab.title, w.notes.length], [1, 1]);
});

test("time spent waiting for the user is not working time", async () => {
  const w = browser();
  w.session("s1");
  w.tab();
  await w.set("s1", { running: true, pendingInteraction: question() });
  await w.advance(300000);
  const before = w.notes.length;
  await w.set("s1", { pendingInteraction: undefined });
  await w.run("s1", 5000);
  assert.equal(w.notes.length, before);
});

test("looking at another conversation: done is only counted, failed notifies", async () => {
  const w = browser();
  w.session("s1");
  w.session("s2");
  const tab = w.tab();
  Object.assign(tab, { focused: true, view: "s2" });
  await w.run("s1", 61000);
  assert.deepEqual([tab.title, w.notes.length], [1, 0]);
  await w.run("s1", 61000, true);
  assert.equal(w.notes[0].options.body, N.TEXT.failed);
});

test("a short failure counts only when a schedule started it", async () => {
  const w = browser();
  w.session("s1");
  const tab = w.tab();
  await w.run("s1", 2000, true);
  assert.deepEqual([tab.title, w.notes.length], [0, 0]);
  w.scheduled = async () => true;
  await w.run("s1", 2000, true);
  await w.advance(N.GRACE_MS);
  assert.deepEqual([tab.title, w.notes.length], [1, 1]);
});

test("a result from before the page was opened is counted, not notified", async () => {
  const w = browser();
  w.session("s1");
  w.rows.get("s1").completionUnread = true;
  const tab = w.tab();
  await w.advance(N.GRACE_MS);
  assert.deepEqual([tab.title, w.notes.length], [1, 0]);
});

test("an old quiet record does not hide a result that came in while no page was open", async () => {
  const w = browser();
  w.session("s1");
  const first = w.tab();
  await w.run("s1", 5000);
  assert.equal(first.title, 0);
  w.tabs.length = 0;
  await w.advance(3600000);
  const tab = w.tab();
  await w.advance(N.GRACE_MS);
  assert.deepEqual([tab.title, w.notes.length], [1, 0]);
});

test("a job already running when the page opens is timed from the last prompt", async () => {
  const w = browser();
  w.session("s1", { updatedAt: w.now - 58000 });
  w.rows.get("s1").running = true;
  w.tab();
  await w.advance(3000);
  await w.set("s1", { running: false, completionUnread: true });
  await w.advance(N.GRACE_MS);
  assert.equal(w.notes.length, 1);
});

test("subagents count for their conversation; archived ones not at all", async () => {
  const w = browser();
  w.session("s1");
  w.session("child", { origin: "subagent", parentId: "s1" });
  w.session("old");
  w.archived.add("old");
  const tab = w.tab();
  await w.run("child", 61000);
  await w.run("old", 61000);
  assert.deepEqual([tab.title, w.notes.length], [0, 0]);
  await w.set("child", { pendingInteraction: question() });
  await w.advance(N.GRACE_MS);
  assert.equal(tab.title, 1);
  w.notes[0].onclick();
  assert.deepEqual(tab.opened, ["s1"]);
});

test("switched off or refused: number, no notification", async () => {
  for (const options of [{ enabled: false }, { permission: "denied" }, { permission: "default" }]) {
    const w = browser(options);
    w.session("s1");
    const tab = w.tab();
    await w.set("s1", { pendingInteraction: question() });
    await w.advance(N.GRACE_MS);
    assert.deepEqual([tab.title, w.notes.length, w.asked], [1, 0, 0], JSON.stringify(options));
  }
});

test("the settings row: button, switch, refused, unsupported", async () => {
  const flat = (node) => [node, ...(node?.children ?? []).flat().flatMap((child) => (child && typeof child === "object" ? flat(child) : [child]))];
  const ui = { Button: "Button", Switch: "Switch" };
  const render = (prefs) => flat(N.NotifyRow({ prefs, ui })).filter(Boolean);
  const w = browser({ permission: "default", enabled: false });
  const { prefs } = w.tab();
  let nodes = render(prefs);
  assert.ok(nodes.includes(N.TEXT.enable));
  assert.equal(w.asked, 0);
  await nodes.find((n) => n.type === "Button").props.onClick();
  await w.flush();
  assert.equal(w.asked, 1);
  nodes = render(prefs);
  const switches = nodes.filter((n) => n.type === "Switch");
  assert.deepEqual(switches.map((s) => s.props.checked), [true, false], "on, and sound off");
  switches[0].props.onChange(false);
  assert.equal(prefs.getSnapshot().enabled, false);

  assert.ok(render(browser({ permission: "denied" }).tab().prefs).includes(N.TEXT.rowDenied));
  const none = N.createPrefs({ storage: { getItem: () => null, setItem() {} } });
  assert.ok(render(none).includes(N.TEXT.rowUnsupported));
  assert.ok(!render(none).some((n) => n.type === "Button" || n.type === "Switch"));
});

test("the title keeps what DSH writes underneath", () => {
  let changed;
  const doc = { title: "Gesprek — DSH", head: {} };
  const title = N.createTitle(doc, class { constructor(fn) { changed = fn; } observe() {} disconnect() {} });
  title.set(2);
  assert.equal(doc.title, "(2) Assistant");
  doc.title = "Ander gesprek — DSH";
  changed();
  assert.equal(doc.title, "(2) Assistant");
  title.set(0);
  assert.equal(doc.title, "Ander gesprek — DSH");
  title.set(1);
  title.dispose();
  assert.equal(doc.title, "Ander gesprek — DSH");
});

test("scheduledRun matches a delivery to this conversation since the run began", async () => {
  const at = Date.parse("2026-01-05T09:00:00Z");
  const ctx = (value) => ({ get: () => ({ catalog: async () => value }) });
  const task = (targetSessionId, deliveredAt) => ({ lastDelivery: { targetSessionId, deliveredAt } });
  const ok = (...tasks) => ctx({ ok: true, value: tasks });
  assert.equal(await N.scheduledRun(ok(task("s1", "2026-01-05T09:00:01Z")), "s1", at), true);
  assert.equal(await N.scheduledRun(ok(task("s2", "2026-01-05T09:00:01Z"), {}), "s1", at), false);
  assert.equal(await N.scheduledRun(ok(task("s1", "2026-01-04T09:00:00Z")), "s1", at), false);
  assert.equal(await N.scheduledRun({ get: () => undefined }, "s1", at), false);
});
