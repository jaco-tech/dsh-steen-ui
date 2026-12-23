// One assistant tab: levels, the settings row, permission refused, switched off.
export default async function (t) {
  const { a, assert, check, wait } = t;
  const only = async (body) => {
    await t.until(`notification "${body}"`, async () => (await t.notes(a)).length > 0);
    await wait(800);
    assert.deepEqual((await t.notes(a)).map((n) => [n.title, n.body, n.silent]), [["Assistant", body, true]]);
  };
  const none = async () => { await t.settle(); assert.deepEqual(await t.notes(a), []); };

  await check("settings: permission is asked only after the click on our button", async () => {
    await a.bringToFront();
    await t.openSettings(a);
    await t.shot(a, "settings-off");
    assert.equal(await a.evaluate(() => window.__asked), 0);
    await t.permission("granted");
    await a.getByRole("button", { name: "Meldingen aanzetten" }).or(a.getByRole("switch", { name: "Browsermeldingen" })).click();
    await a.getByRole("switch", { name: "Geluid bij meldingen", checked: false }).waitFor({ timeout: 5000 });
    assert.equal(await a.evaluate(() => window.__asked), 1);
    await t.shot(a, "settings-on");
    await a.keyboard.press("Escape");
  });

  const [ask2, long, quick, fail] = await Promise.all(["vraag-2", "lang", "kort", "mislukt"].map((n) => t.create("demo-" + n)));
  await wait(500);
  await t.away();

  await check("waiting: one silent notification with fixed text; a click opens the conversation", async () => {
    await t.say(ask2, "ask now");
    await only("Je assistent wacht op je antwoord.");
    await t.titleIs(a, "(2) Assistant");
    await a.bringToFront();
    await a.evaluate(() => window.__notes[0].note.onclick());
    await t.until("conversation open", async () => (await t.viewing(a)) === ask2);
    await t.titleIs(a, "(1) Assistant");
    await t.shot(a, "waiting-opened");
    await t.away();
    await wait(500);
    assert.equal(await a.title(), "(1) Assistant", "stays gone after looking away again");
  });

  // Before any clock change: this one compares the browser's clock with the Host's.
  await check("a short failure stays quiet, a scheduled one is important", async () => {
    await t.clear(a);
    await t.say(fail, "fail 200");
    await none();
    const task = await t.rpc("schedule/create", { title: "demo", prompt: "fail 200", timing: { kind: "after", after_seconds: 3600 }, target: { kind: "session", sessionId: fail } });
    const id = /"id":"([^"]+)"/.exec(JSON.stringify(task))[1];
    await t.rpc("schedule/run", { id });
    await only("Een taak is mislukt.");
    await t.titleIs(a, "(2) Assistant");
  });

  await check("a long job is done: number and notification", async () => {
    await t.clear(a);
    await t.running(long, 61000, a)("answer 2500");
    await only("Een taak is klaar.");
    await t.titleIs(a, "(3) Assistant");
  });

  await check("a short answer stays quiet", async () => {
    await t.clear(a);
    await t.say(quick, "answer 500");
    await none();
    assert.equal(await a.title(), "(3) Assistant");
  });

  await check("looking at another conversation: a long job is only counted, a long failure notifies", async () => {
    await a.bringToFront();
    await t.clear(a);
    await t.running(quick, 61000, a)("answer 2500");
    await none();
    await t.titleIs(a, "(4) Assistant");
    await t.running(long, 61000, a)("fail 2500");
    await only("Een taak is mislukt.");
  });

  await check("switched off: number, no notification", async () => {
    await t.openSettings(a);
    await a.getByRole("switch", { name: "Browsermeldingen" }).click();
    await a.keyboard.press("Escape");
    await t.away();
    await t.clear(a);
    await t.running(fail, 61000, a)("answer 2500");
    await none();
  });

  await check("permission refused: number, no notification, explained in the settings", async () => {
    await a.evaluate(() => localStorage.setItem("steen-notify-prefs", '{"enabled":true}'));
    await t.permission("denied");
    await a.bringToFront();
    await t.view(a, ask2);
    const ask3 = await t.create("demo-vraag-3");
    await t.away();
    const before = Number(/\d+/.exec(await a.title())[0]);
    await t.say(ask3, "ask now");
    await t.titleIs(a, `(${before + 1}) Assistant`);
    await none();
    await a.bringToFront();
    await t.openSettings(a);
    await a.getByText("Geblokkeerd in je browser", { exact: false }).waitFor({ timeout: 5000 });
    assert.equal(await a.getByRole("button", { name: "Meldingen aanzetten" }).count(), 0);
    await t.shot(a, "settings-denied");
  });
}
