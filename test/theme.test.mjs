import { test } from "node:test";
import assert from "node:assert/strict";
import { loadClient } from "./client-harness.mjs";
import { STEEN_TOKEN_OVERRIDES } from "../lib/theme-tokens.js";

function makeCtx() {
  const themes = [];
  const regs = [];
  const ctx = {
    slots: {
      register(def, c) { regs.push({ ...def, c }); return () => {}; },
      inject(_name, fn) { const out = fn(); if (out && typeof out.next === "function") { const r = []; for (let s = out.next(); !s.done; s = out.next()) r.push(s.value); return () => r.forEach((d) => d()); } return out; },
    },
    theme: { register(def) { themes.push(def); return () => {}; } },
  };
  return { ctx, themes, regs };
}

test("theme registers Steen alias-token overrides with both light and dark values", () => {
  const { module } = loadClient();
  const { ctx, themes } = makeCtx();
  module.apply(ctx);
  const def = themes.find((t) => t.id === "steen");
  assert.ok(def);
  assert.equal(def.colorScheme, "light");
  assert.ok(def.tokens["--dsw-alias-brand-primary"], "brand-primary override present");
  for (const [token, pair] of Object.entries(def.tokens)) {
    assert.equal(typeof pair.light, "string", token + " light");
    assert.equal(typeof pair.dark, "string", token + " dark");
  }
  assert.equal(def.tokens["--dsw-alias-brand-primary"].light, "#1DAAE2");
  assert.equal(def.tokens["--dsw-alias-brand-text"].light, "#036082");
  assert.equal(def.tokens["--dsw-alias-label-primary"].light, "#036082");
  assert.equal(def.tokens["--dsw-alias-label-primary"].dark, "#AAE0F5");
});

test("client copy of token overrides equals lib/theme-tokens.js", () => {
  const { module } = loadClient();
  const { ctx, themes } = makeCtx();
  module.apply(ctx);
  const def = themes.find((t) => t.id === "steen");
  assert.deepEqual(JSON.parse(JSON.stringify(def.tokens)), STEEN_TOKEN_OVERRIDES);
});

test("meta stylesheet carries Barlow @font-face and steen display heading rules", () => {
  const { module } = loadClient();
  const meta = module.meta ? module.meta() : undefined;
  assert.ok(meta && meta.stylesheets, "client exports meta() with stylesheets");
  const sheets = Object.values(meta.stylesheets).map((s) => (typeof s.text === "function" ? s.text({}) : s.text)).join("\n");
  assert.match(sheets, /@font-face/);
  assert.match(sheets, /font-family:\s*"?Barlow"?/);
  assert.match(sheets, /font-weight:\s*700/);
  assert.match(sheets, /font-weight:\s*800/);
  assert.match(sheets, /Barlow-(Bold|ExtraBold)\.(woff2|ttf)/);
  assert.match(sheets, /--dsw-font-family-brand/);
});

test("brand components render Steen name and powered-by caption", () => {
  const { module } = loadClient();
  const { ctx, regs } = makeCtx();
  module.apply(ctx);
  const nameComp = regs.find((r) => r.name === "sidebar.brand.name").c;
  const tree = nameComp();
  const text = JSON.stringify(tree);
  assert.match(text, /Steen Assistent/);
  assert.match(text, /powered by DeepSeek/);
  const markComp = regs.find((r) => r.name === "sidebar.brand.mark").c;
  assert.match(JSON.stringify(markComp({ size: 20 })), /steen-logo-secondary/);
});
