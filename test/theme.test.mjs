import { test } from "node:test";
import assert from "node:assert/strict";
import { loadClient } from "./client-harness.mjs";
import { STEEN_TOKEN_OVERRIDES } from "../lib/theme-tokens.js";

function makeCtx() {
  const themes = [];
  const overrides = [];
  const regs = [];
  const ctx = {
    slots: {
      register(def, c) { regs.push({ ...def, c }); return () => {}; },
      inject(_name, fn) { const out = fn(); if (out && typeof out.next === "function") { const r = []; for (let s = out.next(); !s.done; s = out.next()) r.push(s.value); return () => r.forEach((d) => d()); } return out; },
    },
    theme: {
      register(def) { themes.push(def); return () => {}; },
      overrideTokens(source, tokens) { overrides.push({ source, tokens }); return () => {}; },
    },
  };
  return { ctx, themes, regs, overrides };
}

test("theme stacks Steen alias-token overrides with both light and dark values", () => {
  const { module } = loadClient();
  const { ctx, overrides } = makeCtx();
  module.apply(ctx);
  const layer = overrides.find((o) => o.source === "@jaco-tech/dsh-steen-ui");
  assert.ok(layer, "overrideTokens called");
  for (const [token, pair] of Object.entries(layer.tokens)) {
    assert.equal(typeof pair.light, "string", token + " light");
    assert.equal(typeof pair.dark, "string", token + " dark");
  }
  assert.equal(layer.tokens["--dsw-alias-brand-primary"].light, "#1DAAE2");
  assert.equal(layer.tokens["--dsw-alias-brand-text"].light, "#036082");
  assert.equal(layer.tokens["--dsw-alias-button-info-fill"].light, "#1DAAE2");
  assert.equal(layer.tokens["--dsw-alias-label-primary"].light, "#036082");
  assert.equal(layer.tokens["--dsw-alias-label-primary"].dark, "#AAE0F5");
});

test("client copy of token overrides equals lib/theme-tokens.js", () => {
  const { module } = loadClient();
  const { ctx, overrides } = makeCtx();
  module.apply(ctx);
  const layer = overrides.find((o) => o.source === "@jaco-tech/dsh-steen-ui");
  assert.deepEqual(JSON.parse(JSON.stringify(layer.tokens)), STEEN_TOKEN_OVERRIDES);
});

test("meta stylesheet carries Barlow @font-face and steen display heading rules", () => {
  const { meta: metaFn } = loadClient();
  const meta = metaFn ? metaFn() : undefined;
  assert.ok(meta && meta.stylesheets, "client exports meta() with stylesheets");
  const sheets = Object.values(meta.stylesheets).map((s) => (typeof s.text === "function" ? s.text({ asset: (r) => "/" + r }) : s.text)).join("\n");
  assert.match(sheets, /@font-face/);
  assert.match(sheets, /font-family:\s*"?Barlow"?/);
  assert.match(sheets, /font-weight:\s*700/);
  assert.match(sheets, /font-weight:\s*800/);
  assert.match(sheets, /Barlow-(Bold|ExtraBold)\.(woff2|ttf)/);
  assert.match(sheets, /_brandIdentity.*flex-direction:\s*column/);
  assert.match(sheets, /\.steen-hero-mark\.steen-glow/);
  assert.match(sheets, /@keyframes steen-glow/);
  assert.match(sheets, /dsw-icon-paper-plane-outline-regular/);
  assert.match(sheets, /dsw-icon-user-outline-regular/);
  assert.match(sheets, /\[role="menuitem"\]:has\(\[data-icon="dsw-icon-paper-plane-outline-regular"\]\)/);
  assert.match(sheets, /_titleGroup.*display:\s*none/);
  assert.match(sheets, /\.steen-hero-mark\s*\{[^}]*width:\s*100%/);
  assert.match(sheets, /--dsw-font-family-brand/);
  assert.match(sheets, /\.steen-brand-powered\s*\{[^}]*white-space:\s*nowrap/);
  assert.match(sheets, /\.steen-logo-mark\s*\{[^}]*height:\s*28px/);
});

test("brand components render the sidebar assistant logo and the plain hero logo", () => {
  const { module } = loadClient();
  const { ctx, regs } = makeCtx();
  module.apply(ctx);
  const nameComp = regs.find((r) => r.name === "sidebar.brand.name").c;
  const tree = nameComp();
  const text = JSON.stringify(tree);
  assert.doesNotMatch(text, /"children":\["Assistant"\]/);
  assert.match(text, /powered by DeepSeek/);
  const markComp = regs.find((r) => r.name === "sidebar.brand.mark").c;
  assert.match(JSON.stringify(markComp({ size: 20 })), /assistant-logo-light\.svg/);
  const markDark = JSON.stringify(markComp({ useTheme: (sel) => sel({ active: { colorScheme: "dark" } }) }));
  assert.match(markDark, /assistant-logo-dark\.svg/);
  const heroComp = regs.find((r) => r.name === "conversation.hero.brand.mark").c;
  const heroHtml = JSON.stringify(heroComp({}));
  assert.match(heroHtml, /steen-hero-mark/);
  assert.match(heroHtml, /steen-logo-secondary\.svg/);
  const heroDark = JSON.stringify(heroComp({ useTheme: (sel) => sel({ active: { colorScheme: "dark" } }) }));
  assert.match(heroDark, /steen-logo-secondary-white\.svg/);
});

test("dark panel token stays dark so pale text remains legible", () => {
  const { module } = loadClient();
  const { ctx, overrides } = makeCtx();
  module.apply(ctx);
  const layer = overrides.find((o) => o.source === "@jaco-tech/dsh-steen-ui");
  const bg = layer.tokens["--dsw-alias-bg-layer-1"].dark;
  const r = parseInt(bg.slice(1, 3), 16), g = parseInt(bg.slice(3, 5), 16), b = parseInt(bg.slice(5, 7), 16);
  assert.ok(r + g + b < 200, "dark bg-layer-1 is a dark colour, got " + bg);
});
