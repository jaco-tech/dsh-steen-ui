import { test } from "node:test";
import assert from "node:assert/strict";
import { createSparkleRenderer } from "../lib/sparkle-renderer.js";

function fakeCanvas() {
  const calls = [];
  const ctx2d = {
    setTransform() {}, clearRect() { calls.push("clear"); }, beginPath() { calls.push("path"); },
    arc() { calls.push("arc"); }, fill() { calls.push("fill"); }, save() {}, restore() {},
    createRadialGradient() { return { addColorStop() {} }; },
    fillStyle: "", globalAlpha: 1,
  };
  return { canvas: { width: 0, height: 0, getContext: () => ctx2d, getBoundingClientRect: () => ({ width: 900, height: 600 }) }, calls };
}

function harness() {
  let time = 1000;
  let nextId = 1;
  const timers = new Map();
  const env = {
    now: () => time,
    requestAnimationFrame: (fn) => { const id = nextId++; timers.set(id, fn); return id; },
    cancelAnimationFrame: (id) => { timers.delete(id); },
    reducedMotion: () => false,
    devicePixelRatio: 1,
  };
  const flush = (advanceMs = 60) => { time += advanceMs; for (const [id, fn] of [...timers]) { timers.delete(id); fn(time); } };
  return { env, flush, advance: (ms) => { time += ms; }, setTime: (t) => { time = t; } };
}

test("play paints a halo and sparkles, then clears after the duration", () => {
  const { canvas, calls } = fakeCanvas();
  const h = harness();
  const r = createSparkleRenderer(canvas, h.env);
  r.play({ x: 400, y: 260, w: 160 });
  assert.ok(calls.includes("clear"));
  h.flush(300);
  assert.ok(calls.includes("arc"), "sparkles drawn");
  assert.ok(calls.filter((c) => c === "fill").length > 5);
  h.setTime(h.env.now() + 1600 + 50);
  const before = calls.length;
  h.flush(100);
  const clearAfter = calls.slice(before).includes("clear");
  assert.ok(clearAfter, "cleared at end");
});

test("a second play during playback is ignored", () => {
  const { canvas, calls } = fakeCanvas();
  const h = harness();
  const r = createSparkleRenderer(canvas, h.env);
  r.play({ x: 400, y: 260, w: 160 });
  const afterFirst = calls.length;
  r.play({ x: 400, y: 260, w: 160 });
  assert.equal(calls.length, afterFirst);
});

test("reduced motion makes play a no-op", () => {
  const { canvas, calls } = fakeCanvas();
  const h = harness();
  const r = createSparkleRenderer(canvas, { ...h.env, reducedMotion: () => true });
  r.play();
  assert.equal(calls.length, 0);
});

test("dispose cancels pending animation", () => {
  const { canvas, calls } = fakeCanvas();
  const h = harness();
  const r = createSparkleRenderer(canvas, h.env);
  r.play();
  const before = calls.length;
  r.dispose();
  h.flush();
  assert.equal(calls.length, before);
});
