import { test } from "node:test";
import assert from "node:assert/strict";
import { loadClient } from "./client-harness.mjs";

function makeCtx() {
  const regs = [];
  const themes = [];
  const overrides = [];
  const slots = {
    register(def, component) {
      const entry = { ...def, component };
      regs.push(entry);
      return () => { const i = regs.indexOf(entry); if (i >= 0) regs.splice(i, 1); };
    },
    inject(name, fn) {
      const out = fn();
      if (out && typeof out.next === "function") {
        const disposers = [];
        for (let step = out.next(); !step.done; step = out.next()) disposers.push(step.value);
        return () => disposers.reverse().forEach((d) => typeof d === "function" && d());
      }
      return out;
    },
  };
  const ctx = {
    slots,
    theme: {
      register(def) { themes.push(def); return () => {}; },
      overrideTokens(source, tokens) { overrides.push({ source, tokens }); return () => {}; },
    },
  };
  return { ctx, regs, themes, overrides };
}

test("apply occupies the four brand/hero slots and registers a theme", () => {
  const { module } = loadClient();
  const { ctx, regs, overrides } = makeCtx();
  module.apply(ctx);
  const names = regs.map((r) => r.name);
  assert.ok(names.includes("sidebar.brand.mark"));
  assert.ok(names.includes("sidebar.brand.name"));
  assert.ok(names.includes("conversation.hero.brand.mark"));
  const frame = regs.find((r) => r.name === "conversation.hero.frame");
  assert.ok(frame, "hero frame registered");
  assert.equal(frame.id, "steen-sparkle");
  assert.equal(overrides.length, 1);
  assert.equal(overrides[0].source, "@jaco-tech/dsh-steen-ui");
});

test("sidebar brand registrations install only inside the sidebar declarations", () => {
  let injections = 0;
  const regs = [];
  const ctx = {
    slots: {
      register(def) { regs.push(def); return () => {}; },
      inject(name, fn) { injections++; return fn(); },
    },
    theme: { register() { return () => {}; }, overrideTokens() { return () => {}; } },
  };
  const { module } = loadClient();
  module.apply(ctx);
  assert.ok(injections >= 2, "nested sidebar inject");
});
