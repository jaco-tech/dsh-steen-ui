# @jaco-tech/dsh-steen-ui

A [DeepSeek Harness](https://www.npmjs.com/package/@deepseek-ai/dsh) (DSH) cordis plugin
that gives the DSH web UI Steen Elektriciteit's identity, without a fork.

**Status: v0.** Built for DSH **0.3.0-rc.2** (cordis ~4.2.0):

- Sidebar brand row: Steen wordmark, **"Assistant"** and a small "powered by DeepSeek" caption stacked under it like the logo tagline.
- Blank-home welcome: the full-width Steen Assistant badge logo (the "Into the Unknown" headline is
  hidden); a click on empty home space plays a subtle glow + sparkle around the logo (reduced-motion disables it).
- Subtle house styling: helderblauw `#1DAAE2` / donkerblauw `#036082` alias-token overrides
  (stacked with `ctx.theme.overrideTokens`, both light and dark values), Barlow only for
  display headings; body font untouched. The DeepSeek-account **Feedback** and **Sign in** rows in
  the sidebar account menu are hidden (the setup uses OpenRouter API keys).

## Install

Add the package to the DSH install and patch the web profile. The row disables the upstream
brand package (its row id is `ui-brand-official`) so the two do not fight over the sidebar
slots; this plugin then occupies `sidebar.brand.mark`, `sidebar.brand.name`,
`conversation.hero.brand.mark` and the `conversation.hero.frame` layer:

```yaml
- insert:
    - id: steen-ui
      name: '@jaco-tech/dsh-steen-ui'
- id: ui-brand-official
  disabled: true
```

DSH imports a row's `name:` relative to the profile directory, so the package must be
resolvable from `$DSH_HOME/profiles/<profile>/node_modules`, for example as a symlink to the
install root's copy.

## Develop

```bash
npm ci
npm test   # hermetic: cordis Context host half, fake module loader for the client half,
           # frame generator determinism, renderer and blank-click rules
```

The browser half (`lib/client.js`) is hand-written in DSH's client module format (no build
step); `meta()` on the registration injects the Barlow `@font-face` and Steen CSS.
The sparkle renderer lives in `lib/sparkle-renderer.js` and mirrors the copy in
`lib/client.js` (hand-written client, no build step).

### Local test instance

```bash
scripts/dev-local.sh start    # http://127.0.0.1:3099 (prints the tokenised URL in local-test-home/dsh.log)
scripts/dev-local.sh status
scripts/dev-local.sh stop
```

It creates `local-test-home/` (git-ignored) with a DSH 0.3.0-rc.2 web profile that symlinks
this working tree and disables `ui-brand-official`.

## Upgrade / release

- `engines.dsh` and the `@deepseek-ai/dsh` devDependency pin the DSH range; when DSH moves,
  bump both, run `npm test` and the local test instance, then publish.
- Tag `v<version>` on `main` (CI checks the tag equals `package.json`'s version) and CI
  publishes through npm Trusted Publishing (environment `npm-release`).
- The ansible side (per-assistant flag, pin, patch rows) is described in
  `docs/ANSIBLE-FOLLOWUP.md`.

## License

MIT
