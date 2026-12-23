import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

export function loadClient(options = {}) {
  const src = readFileSync(fileURLToPath(new URL("../lib/client.js", import.meta.url)), "utf8");
  let factory;
  let meta;
  const react = options.react ?? {
    createElement: (type, props, ...children) => ({ type, props, children }),
    useRef: (v) => ({ current: v }),
    useCallback: (fn) => fn,
    useEffect: () => {},
    useSyncExternalStore: (subscribe, getSnapshot) => getSnapshot(),
  };
  const require = (spec) => {
    if (spec === "react") return react;
    if (spec === "react/jsx-runtime") return { jsx: react.createElement, jsxs: react.createElement };
    throw new Error("unexpected require: " + spec);
  };
  require.asset = (ref) => "/" + ref;
  const sandbox = {
    window: { __ModuleLoader__: { load(reg) { factory = reg.factory; meta = reg.meta; } } },
    document: options.document,
    matchMedia: options.matchMedia,
    requestAnimationFrame: options.requestAnimationFrame ?? ((fn) => 1),
    cancelAnimationFrame: options.cancelAnimationFrame ?? (() => {}),
    console,
  };
  vm.runInNewContext(src, sandbox);
  const mod = factory(require);
  return { module: mod, meta, registration: { id: "@jaco-tech/dsh-steen-ui" } };
}
