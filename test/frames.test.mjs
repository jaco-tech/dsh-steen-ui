import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { POW_FRAMES } from "../lib/frames.js";

test("POW frames are non-trivial and deterministic", async () => {
  assert.ok(existsSync(fileURLToPath(new URL("../assets-src/pow_punch.xml", import.meta.url))), "pow_punch.xml source committed");
  assert.ok(POW_FRAMES.frameCount > 10 && POW_FRAMES.frameCount <= 137);
  assert.equal(POW_FRAMES.frames.length, POW_FRAMES.frameCount);
  assert.ok(POW_FRAMES.cols >= 40 && POW_FRAMES.rows >= 20);
  for (const frame of POW_FRAMES.frames) {
    assert.equal(frame.length, POW_FRAMES.rows);
    for (const row of frame) assert.equal(row.length, POW_FRAMES.cols);
  }
  const nonEmpty = POW_FRAMES.frames.filter((f) => f.some((r) => /[^ .]/.test(r)));
  assert.ok(nonEmpty.length > 5, "has visible burst frames");
  assert.ok(POW_FRAMES.durationMs >= 1500 && POW_FRAMES.durationMs <= 6000);
});

test("generator output is identical when re-run", async () => {
  const { buildFrames } = await import("../scripts/build-pow-frames.mjs");
  const a = buildFrames();
  const b = buildFrames();
  assert.deepEqual(a, b);
  assert.deepEqual(a.frames, POW_FRAMES.frames);
});

test("POW burst fades out after the hold and uses pow_punch.xml timing", async () => {
  const count = (f) => f.join("").replace(/[ .]/g, "").length;
  const late = POW_FRAMES.frames[POW_FRAMES.frames.length - 1];
  const holdIndex = Math.min(POW_FRAMES.frameCount - 1, Math.round((1100 / 1000) * POW_FRAMES.frameRate));
  assert.ok(count(POW_FRAMES.frames[holdIndex]) > 0, "hold frame has ink");
  assert.ok(count(late) < count(POW_FRAMES.frames[holdIndex]), "last frame faded");
  assert.ok(count(late) === 0 || count(late) < 20, "end has almost no ink");
  assert.match(await import("node:fs").then((fs) => fs.readFileSync(new URL("../assets-src/pow_punch.xml", import.meta.url), "utf8")), /srm-glove\s+0\.95s/);
  assert.equal(POW_FRAMES.durationMs >= 2000, true);
});

test("glove arrives forward: impact frame has a large burst with ink in the right half", () => {
  const count = (f) => f.join("").replace(/[ .]/g, "").length;
  const at = (ms) => POW_FRAMES.frames[Math.min(POW_FRAMES.frameCount - 1, Math.round((ms / 1000) * POW_FRAMES.frameRate))];
  const early = at(100);
  const impact = at(620);
  assert.ok(count(impact) > count(early) * 2, "impact frame is busier than the approach");
  const rightHalf = impact.map((r) => r.slice(POW_FRAMES.cols / 2)).join("").replace(/[ .]/g, "").length;
  assert.ok(rightHalf > 20, "POW burst reaches the right half");
});
