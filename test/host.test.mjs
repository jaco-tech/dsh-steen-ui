import { test } from "node:test";
import assert from "node:assert/strict";
import { Context } from "@deepseek-ai/cordis";

test("host plugin loads into a cordis Context", async () => {
  const plugin = await import("../lib/index.js");
  assert.equal(plugin.name, "dsh-steen-ui");
  assert.deepEqual(plugin.inject, []);
  const fiber = await new Context().plugin(plugin, {});
  assert.ok(fiber);
});

test("package declares the web client half and files", async () => {
  const { default: pkg } = await import("../package.json", { with: { type: "json" } });
  assert.equal(pkg.name, "@jaco-tech/dsh-steen-ui");
  assert.equal(pkg.dsh.client.platform, "web");
  assert.equal(pkg.exports["./client"], "./lib/client.js");
  assert.equal(pkg.exports["./assets/*"], "./lib/assets/*");
  for (const f of ["lib/index.js", "lib/client.js", "lib/sparkle-renderer.js", "lib/assets"])
    assert.ok(pkg.files.includes(f), f);
});

test("release workflow stages publishes with npm stage publish", async () => {
  const { readFileSync } = await import("node:fs");
  const yml = readFileSync(new URL("../.github/workflows/ci.yml", import.meta.url), "utf8");
  assert.match(yml, /npm stage publish --access public --provenance --ignore-scripts/);
});

test("dev-local stop never kills an unrelated port listener", async () => {
  const { readFileSync } = await import("node:fs");
  const sh = readFileSync(new URL("../scripts/dev-local.sh", import.meta.url), "utf8");
  const stop = sh.slice(sh.indexOf("  stop)"), sh.indexOf("  status)"));
  assert.doesNotMatch(stop, /\bss\b|grep .*pid=|kill "\$listener"/, "stop only acts on its recorded pid");
  assert.match(sh, /is in use/, "start refuses an occupied port");
});
