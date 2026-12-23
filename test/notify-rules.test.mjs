import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LEVELS, LONG_JOB_MS, classify, wantsBrowser } from "@jaco-tech/dsh-steen-ui/notify-rules";

const finished = (extra) => classify({ kind: "finished", failed: false, scheduled: false, durationMs: 1000, ...extra });

test("levels follow the table", () => {
  assert.equal(classify({ kind: "waiting" }), "important");
  assert.equal(finished({ failed: true, durationMs: LONG_JOB_MS }), "important");
  assert.equal(finished({ failed: true, scheduled: true }), "important");
  assert.equal(finished({ durationMs: LONG_JOB_MS }), "normal");
  assert.equal(finished({ durationMs: LONG_JOB_MS - 1 }), "quiet");
  assert.equal(finished({ failed: true }), "quiet");
  assert.equal(finished({ scheduled: true }), "quiet");
  assert.equal(classify({ kind: "whats-new" }), "quiet");
});

test("a job nobody saw running is not hidden", () => {
  assert.equal(finished({ durationMs: undefined }), "normal");
  assert.equal(finished({ durationMs: undefined, failed: true }), "important");
});

test("each level's channels", () => {
  assert.deepEqual(Object.keys(LEVELS), ["important", "normal", "quiet"]);
  assert.deepEqual(Object.values(LEVELS).map((l) => l.title), [true, true, false]);
  assert.deepEqual(Object.values(LEVELS).map((l) => l.chat), ["long-unread", "never", "never"]);
  const away = { conversation: false, assistant: false };
  const elsewhere = { conversation: false, assistant: true };
  const here = { conversation: true, assistant: true };
  assert.deepEqual([away, elsewhere, here].map((x) => wantsBrowser("important", x)), [true, true, false]);
  assert.deepEqual([away, elsewhere, here].map((x) => wantsBrowser("normal", x)), [true, false, false]);
  assert.deepEqual([away, elsewhere, here].map((x) => wantsBrowser("quiet", x)), [false, false, false]);
});

test("the client carries exactly the same rules", () => {
  const block = (file) => {
    const text = readFileSync(new URL("../lib/" + file, import.meta.url), "utf8");
    return /\/\/ <notify-rules>[\s\S]*\/\/ <\/notify-rules>/.exec(text)[0];
  };
  assert.equal(block("client.js"), block("notify-rules.js"));
});
