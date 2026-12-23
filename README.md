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
- Notifications: a number in the tab title and an optional browser notification when a
  conversation needs you. See [Notifications](#notifications).

## Notifications

The source is DSH's own status table (`ctx.uiSession.sessionStatus`, the one behind the coloured
dots in the sidebar). The Host streams it to every tab; this plugin does not poll.

Every event gets a level from fixed rules in [`lib/notify-rules.js`](lib/notify-rules.js), never
from the model or from message text:

| Level | Event | Tab title | Browser notification |
|---|---|---|---|
| important | waiting for an answer or approval; a scheduled or long job failed | yes | unless you are looking at that conversation |
| normal | a job of a minute or longer is done | yes | only when no assistant tab has your attention |
| quiet | everything else, such as a short answer | no | never |

- **Title:** `(2) Assistant` counts conversations; a conversation leaves the count once you open it.
  At zero DSH's own title is back.
- **Notification:** off until the user clicks *Meldingen aanzetten* under Settings, General,
  Notifications. That click is the only place that asks the browser for permission. The switch and
  the sound (off by default) are kept per browser. It needs HTTPS (or localhost) and an open tab.
- **Text:** fixed Dutch sentences. Never a conversation title or message text.
- **Several tabs:** the tabs share one record per event in `localStorage`, under a Web Lock. The
  first tab to claim an event shows it, after 1.5 s in which a tab that already shows the
  conversation can say so.
- **Working time** excludes the time a job waited for the user. A job that ended before the page
  was opened has no known duration: it is counted in the title and not notified.
- A "scheduled" failure is recognised by asking the schedule service, once, after a short failure.

`lib/notify-rules.js` has no browser or Node dependency and is exported as
`@jaco-tech/dsh-steen-ui/notify-rules`, so another channel can use the same levels. `lib/client.js`
carries the same block (no build step); a test fails when the two differ.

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

### Browser test

`npm test` does not start a browser. This does: it boots a throwaway DSH with a scripted model and
drives it with Chromium, with real background tabs.

```bash
export PLAYWRIGHT_CORE=/path/to/node_modules/playwright-core CHROMIUM=/path/to/chrome
node test/e2e/notify.e2e.mjs single   # levels, settings, permission refused, switched off
node test/e2e/notify.e2e.mjs tabs     # several tabs
DSH_BIN=/other/node_modules/@deepseek-ai/dsh/lib/bin.js node test/e2e/notify.e2e.mjs single
```

`DSH_BIN` tests another DSH version before a bump. Last run on 0.3.0-rc.2 and 0.3.0-rc.5.

## Upgrade / release

- `engines.dsh` and the `@deepseek-ai/dsh` devDependency pin the DSH range; when DSH moves,
  bump both, run `npm test` and the local test instance, then publish.
- Tag `v<version>` on `main` (CI checks the tag equals `package.json`'s version) and CI
  publishes through npm Trusted Publishing (environment `npm-release`).
- The ansible side (per-assistant flag, pin, patch rows) is described in
  `docs/ANSIBLE-FOLLOWUP.md`.

## License

MIT
