// Two assistant tabs: one notification per event, and reading in one tab counts for both.
export default async function (t) {
  const { a, assert, check, wait } = t;
  await t.permission("granted");
  await a.evaluate(() => localStorage.setItem("steen-notify-prefs", '{"enabled":true}'));
  const [ask2, ask3, long, other] = await Promise.all(["vraag-2", "vraag-3", "lang", "ander"].map((n) => t.create("demo-" + n)));
  await a.bringToFront();
  await t.view(a, other);
  const b = await t.openTab(t.origin);
  await b.waitForLoadState("networkidle");
  await t.away();
  await wait(1000);
  await t.clear(a, b);
  const count = async () => Number(/^\((\d+)\) Assistant$/.exec(await a.title())?.[1] ?? 0);
  const start = await count();

  await check("both tabs in the background: one notification for a question", async () => {
    await t.say(ask2, "ask now");
    await t.settle();
    assert.equal((await t.allNotes(a, b)).length, 1);
    assert.equal(await count(), start + 1);
    assert.equal(await b.title(), await a.title());
  });

  await check("both tabs in the background: one notification for a long job", async () => {
    await t.clear(a, b);
    await t.running(long, 61000, a, b)("answer 2500");
    await t.settle();
    await wait(1500);
    assert.deepEqual((await t.allNotes(a, b)).map((n) => n.body), ["Een taak is klaar."]);
    assert.equal(await count(), start + 2);
  });

  await check("read in one tab: number and notification go away in the other", async () => {
    await b.bringToFront();
    await t.view(b, long);
    await t.titleIs(a, `(${start + 1}) Assistant`);
    await t.titleIs(b, `(${start + 1}) Assistant`);
    // The notification may have come from the tab that was reloaded; that closes it as well.
    assert.deepEqual((await t.allNotes(a, b)).filter((n) => !n.closed), []);
  });

  await check("looking at the conversation in one tab: no notification from the other", async () => {
    await t.view(b, ask3);
    await t.clear(a, b);
    await t.say(ask3, "ask now");
    await t.settle();
    assert.deepEqual(await t.allNotes(a, b), []);
    assert.equal(await count(), start + 1);
  });

  await check("reload: an event that was already notified is not repeated", async () => {
    await t.away();
    await b.reload();
    await b.waitForLoadState("networkidle");
    await t.settle();
    assert.deepEqual(await t.notes(b), []);
    assert.equal(await b.title(), await a.title());
  });
}
