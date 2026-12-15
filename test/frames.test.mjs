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
