import { test } from "node:test";
import assert from "node:assert/strict";

test("peer pins match DSH 0.3.0-rc.2 and cordis 4.2", async () => {
  const { default: pkg } = await import("../package.json", { with: { type: "json" } });
  assert.equal(pkg.engines.dsh, ">=0.3.0-rc.2 <0.3.1-0");
  assert.equal(pkg.peerDependencies["@deepseek-ai/cordis"], "~4.2.0");
  assert.equal(pkg.type, "module");
});
