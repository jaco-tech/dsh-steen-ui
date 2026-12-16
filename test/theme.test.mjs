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
  assert.equal(layer.tokens["--dsw-alias-label-primary"].light, "#0F1A24");
  assert.equal(layer.tokens["--dsw-alias-label-primary"].dark, "#E6EEF5");
  assert.equal(layer.tokens["--dsw-alias-label-deep-diving"].light, "#1DAAE2");
  assert.equal(layer.tokens["--dsw-alias-label-deep-diving"].dark, "#7FD2F0");
  assert.equal(layer.tokens["--dsw-alias-label-deep-diving-shimmer"].light, "#7FD2F0");
  assert.equal(layer.tokens["--dsw-alias-label-deep-diving-shimmer"].dark, "#AAE0F5");
  assert.ok(layer.tokens["--dsw-alias-button-primary-hover"], "button hover override present");
  assert.equal(layer.tokens["--dsw-alias-button-primary-hover"].light, "#158EC0");
  assert.equal(layer.tokens["--dsw-alias-button-primary-hover"].dark, "#4FC0EC");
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
  assert.match(sheets, /rgba\(29,170,226,\.35\)/);
  assert.match(sheets, /_brandIdentity.*height:\s*60px/);
  assert.match(sheets, /@keyframes steen-glow/);
  assert.match(sheets, /dsw-icon-paper-plane-outline-regular/);
  assert.match(sheets, /dsw-icon-user-outline-regular/);
  assert.match(sheets, /\[role="menuitem"\]:has\(\[data-icon="dsw-icon-paper-plane-outline-regular"\]\)/);
  assert.match(sheets, /_titleGroup.*display:\s*none/);
  assert.match(sheets, /_runningWhaleAnimated/);
  assert.match(sheets, /steen-icon-circles-light\.svg/);
  assert.match(sheets, /_runningWhaleAnimated[^}]*background:\s*var\(--dsw-alias-brand-primary\)\s*!important/);
  assert.match(sheets, /@keyframes steen-thinking/);
  assert.match(sheets, /_runningWhaleStill[^}]*display:\s*none/);
  assert.match(sheets, /\.steen-hero-mark\s*\{[^}]*width:\s*min\(100%, 440px\)/);
  assert.match(sheets, /_headline\"?\]:has\(\.steen-hero-mark\)\s*\{[^}]*justify-content:\s*center/);
  assert.match(sheets, /_headline\"?\]:has\(\.steen-hero-mark\)\s*\{[^}]*overflow:\s*visible/);
  assert.match(sheets, /--dsw-font-family-brand/);
  assert.match(sheets, /\.steen-logo-mark\s*\{[^}]*height:\s*48px/);
  assert.match(sheets, /_railMark[^}]*\.steen-logo-rail/);
  assert.match(sheets, /\.steen-logo-rail\s*\{[^}]*display:\s*none/);
});

test("brand components render the sidebar assistant logo and the plain hero logo", () => {
  const { module } = loadClient();
  const { ctx, regs } = makeCtx();
  module.apply(ctx);
  const nameComp = regs.find((r) => r.name === "sidebar.brand.name").c;
  const tree = nameComp();
  const text = JSON.stringify(tree);
  assert.doesNotMatch(text, /"children":\["Assistant"\]/);
  assert.doesNotMatch(text, /powered by DeepSeek/);
  const markComp = regs.find((r) => r.name === "sidebar.brand.mark").c;
  const markHtml = JSON.stringify(markComp({ size: 20 }));
  assert.match(markHtml, /assistant-logo-light\.svg/);
  assert.match(markHtml, /steen-icon-circles-light\.svg/);
  const markDark = JSON.stringify(markComp({ useTheme: (sel) => sel({ active: { colorScheme: "dark" } }) }));
  assert.match(markDark, /assistant-logo-dark\.svg/);
  assert.match(markDark, /steen-icon-circles-dark\.svg/);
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

test("conversation text stays high contrast in light and dark mode", () => {
  function lum(hex) {
    const c = [1, 3, 5].map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  const contrast = (a, b) => {
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  const lightText = STEEN_TOKEN_OVERRIDES["--dsw-alias-label-primary"].light;
  const darkText = STEEN_TOKEN_OVERRIDES["--dsw-alias-label-primary"].dark;
  assert.ok(contrast(lightText, "#FFFFFF") >= 14, "light body text contrast");
  assert.ok(contrast(darkText, "#1A1B1E") >= 10, "dark body text contrast");
});
