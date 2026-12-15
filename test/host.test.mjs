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
  for (const f of ["lib/index.js", "lib/client.js", "lib/frames.js", "lib/assets"])
    assert.ok(pkg.files.includes(f), f);
});
