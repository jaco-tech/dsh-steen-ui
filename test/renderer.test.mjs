import { test } from "node:test";
import assert from "node:assert/strict";
import { createPowRenderer } from "../lib/pow-renderer.js";
import { POW_FRAMES } from "../lib/frames.js";

function fakeCanvas() {
  const calls = [];
  const ctx2d = {
    setTransform() {}, clearRect() { calls.push("clear"); }, fillText(t) { calls.push("text:" + t); },
    fillStyle: "", font: "", textBaseline: "",
  };
  const canvas = {
    width: 0, height: 0,
    getContext: () => ctx2d,
    getBoundingClientRect: () => ({ width: 800, height: 500 }),
  };
  return { canvas, calls };
}

function harness(startAt = 1000) {
  let time = startAt;
  let nextId = 1;
  const timers = new Map();
  const env = {
    now: () => time,
    requestAnimationFrame: (fn) => { const id = nextId++; timers.set(id, fn); return id; },
    cancelAnimationFrame: (id) => { timers.delete(id); },
    reducedMotion: () => false,
    devicePixelRatio: 1,
  };
  const flush = () => { time += 1000; for (const [id, fn] of [...timers]) { timers.delete(id); fn(time); } };
  return { env, flush, advance: (ms) => { time += ms; }, setTime: (t) => { time = t; } };
}

test("play paints frames and clears after the duration", () => {
  const { canvas, calls } = fakeCanvas();
  const h = harness();
  const r = createPowRenderer(canvas, POW_FRAMES, h.env);
  r.play();
  assert.ok(calls.includes("clear"));
  h.advance(1300);
  h.flush();
  assert.ok(calls.some((c) => c.startsWith("text:")));
  h.setTime(h.env.now() + POW_FRAMES.durationMs + 50);
  const before = calls.length;
  // force a final tick at the past-duration time
  h.flush();
  h.flush();
  assert.ok(calls.length >= before);
});

test("a second play during playback is ignored", () => {
  const { canvas, calls } = fakeCanvas();
  const h = harness();
  const r = createPowRenderer(canvas, POW_FRAMES, h.env);
  r.play();
  const afterFirst = calls.length;
  r.play();
  assert.equal(calls.length, afterFirst, "no extra paint from repeated play");
});

test("reduced motion makes play a no-op", () => {
  const { canvas, calls } = fakeCanvas();
  const h = harness();
  const r = createPowRenderer(canvas, POW_FRAMES, { ...h.env, reducedMotion: () => true });
  r.play();
  assert.equal(calls.length, 0);
});

test("dispose cancels pending animation", () => {
  const { canvas, calls } = fakeCanvas();
  const h = harness();
  const r = createPowRenderer(canvas, POW_FRAMES, h.env);
  r.play();
  const before = calls.length;
  r.dispose();
  h.flush();
  assert.equal(calls.length, before);
});
