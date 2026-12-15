# Design: Steen UI plugin for DSH — v0 (dsh-steen-ui)

2026-12-15. Brief: `DSH-STEEN-UI-BRIEF-2026-12-15.md`.

## Intent

The DSH web UI on Jaco's assistant (dsh-jaco) should feel like Steen's own assistant, not
a generic DeepSeek Harness: the whale / DeepSeek branding out of the sidebar and home,
subtle Steen house identity in its place, and the whale click animation swapped for a very
faint ASCII-art version of Steen's blue POW boxing glove. It must be easy to look at
locally for feedback and easy to upgrade when DSH moves.

## Goals (v0)

1. Sidebar brand row: Steen mark + **"Steen Assistent"**, with a small "powered by DeepSeek"
   line underneath. DeepSeek stays credited quietly; the product is ours.
2. Blank-home welcome: Steen hero mark instead of the whale/fish; a click on empty space
   plays one faint ASCII-art POW boxing glove punch (glove fades in, "POW" bursts, clears).
   Reduced-motion disables it. Same click rules as the upstream whale (empty space only).
3. Subtle house styling: helderblauw `#1DAAE2` accent (links, primary buttons, focus),
   donkerblauw `#036082` for headings/strong text, light panel greys; Barlow only for
   display headings/titles (sidebar name, welcome title, markdown H1–H3); body font and
   size untouched. Not a repaint — the neutral theme stays recognisably the DSH UI.
4. A local test instance on 127.0.0.1:3099 running DSH 0.3.0-rc.2 with this plugin, so
   Jaco can open it in a browser and give feedback; one script to start/stop it.
5. Easy upgrade: no build step, `engines.dsh` pinned, short README, version tag + npm
   Trusted Publishing (staged, Jaco 2FA), ansible role flag off by default and on for
   dsh-jaco first.

## Non-goals (later, not v0)

- Dutch translation pass / Dutch input placeholder / quick actions / extra panels
  (Odoo, Drive links) — next round.
- Hiding other upstream features (plugin market, creation recommendations): config rows
  in ansible's `cordis.patch.yml`, separate change.
- Colleagues' assistants (Bram, Olivier, Laurens); browser tab title (build-time
  `DSH_CLIENT_TITLE`, outside the slot system); any fork of DSH.

## Constraints

- DSH 0.3.0-rc.2, cordis ~4.2.0, React 19 client runtime.
- Client plugin format: `window.__ModuleLoader__.load({id, factory})` → `{name, inject, apply}`;
  `package.json` `dsh.client` (`platform: web`, `inject`); like `dsh-odoo-activities`.
- Branding is composition: occupy `sidebar.brand.mark`, `sidebar.brand.name`,
  `conversation.hero.brand.mark` and the `conversation.hero.frame` layer; the upstream
  `dsh-client-ui-brand-official` row must be disabled in `cordis.patch.yml` (config row)
  so both sides don't fight for the same slots.
- Theme via `ctx.theme.register` alias-token overrides (`--dsw-*`); Barlow woff2 files
  shipped with the plugin and served through the host plugin asset route, injected as a
  plugin-owned `<style>` (body font stays the default).
- ASCII-art POW frames are generated from `steen_rainbowman/static/src/xml/pow_punch.xml`
  (Odoo addon) — committed as a small local frame module/asset; no runtime fetch from Odoo.
- No PROD writes, no mails/Chat.

## Approaches

1. **One cordis client plugin (`dsh-steen-ui`)** occupying the brand/hero slots + hero
   frame layer, registering subtle theme overrides and injecting the Barlow face; plus a
   `cordis.patch.yml` row disabling `brand-official`. *Chosen.* Fits the existing plugin
   format and precedence, no fork, upgrades with DSH via the pinned `engines` range.
2. Fork or patch `dsh-client-ui-brand-official`. Rejected: brief says no forks; would
   need rebasing every DSH bump.
3. Global CSS injection only (hide/replace whale via stylesheet and change `document.title`).
   Rejected: cannot occupy slots or remove the whale canvas cleanly; fragile against
   upstream markup.

## Design

### Package

- Repo `jaco-tech/dsh-steen-ui`, npm `@jaco-tech/dsh-steen-ui`, MIT, `type: module`.
- `lib/index.js` host half (cordis plugin, asset route for logo/Barlow/ASCII frames),
  `lib/client.js` hand-written client half (no build step) + `lib/frames.js` (generated
  ASCII frames), `assets/` (Steen logo SVGs, Barlow woff2, licences).
- `exports`, `files`, `dsh.client`, `engines.dsh ">=0.3.0-rc.2 <0.3.1-0"`,
  peerDependency `@deepseek-ai/cordis ~4.2.0`.
- Patch rows (ansible role `dsh_assistant`, flag `dsh_steen_ui: false` default, true for
  dsh-jaco): insert `dsh-steen-ui`, disable `dsh-client-ui-brand-official`.

### Behaviour

- `apply(ctx)`: `inject` the theme and UI packages needed; occupy
  `sidebar.brand.mark` (Steen secondary SVG, helderblauw; white on dark; never
  donkerblauw), `sidebar.brand.name` ("Steen Assistent" + small muted "powered by
  DeepSeek"), `conversation.hero.brand.mark`; occupy `conversation.hero.frame` with a
  canvas layer that classifies clicks exactly like the upstream whale (blank space only,
  not inputs/controls/cards/selection) and paints the faint ASCII POW frames.
- Theme: register a theme token override layer (accent/links/primary → helderblauw,
  headings/strong → donkerblauw, panel fills → lichtgrijs, borders `#E4E7EA`) and a
  plugin-owned stylesheet adding the Barlow `@font-face` and applying it to display
  headings only. Verify the exact `--dsw-*` alias token names and the hero title styling
  against the installed 0.3.0-rc.2 READMEs/source before coding.
- ASCII POW animation: derive frame keyframes from `pow_punch.xml` (impact/overshoot/fade),
  render dot/character cells on a 2D canvas at very low ink opacity; ~4–6 s, clears
  afterwards; one playback per click, restart earliest next click.

### Testing and local feedback

- `npm test` (node:test): host plugin loads in a real cordis Context; package declares
  the web client half; frame generator deterministic (same seed → same frames); click
  classifier rules; token override layer shape.
- Repo script `scripts/dev-local.sh`: starts a local DSH (0.3.0-rc.2 from a local test
  home, e.g. `~/LDEV/dsh-steen-ui-test`) on `127.0.0.1:3099` with the working-tree plugin
  symlinked/patched and brand-official disabled; prints the URL; stop by PID. Playwright
  check of sidebar text/logo, blank home, click animation and Barlow heading before
  handing the URL to Jaco; stop any server we start by PID when done.
- Release: tag `vX.Y.Z` on main, CI checks tag == package.json version, publishes via
  npm Trusted Publishing in STAGED mode (Jaco approves with 2FA). Upgrade = bump version,
  publish, bump ansible pin, deploy on Jaco's go.

## Left to the builder

- Exact `ctx.slots.inject` / slot contract and props for the four slots at 0.3.0-rc.2
  (read `dsh-client-ui-brand-official` + `dsh-client-ui-conversation` + `ui-sidebar`
  READMEs/source).
- Exact `--dsw-*` tokens for headings, links, primary buttons, panel fills; confirm the
  Barlow `<style>` injection and host asset route work under the 0.3.0-rc.2 loader.
- Frame extraction from `pow_punch.xml` (shape keyframes → ASCII grid, faint ink).
- Local DSH 0.3.0-rc.2 test home bootstrap and Playwright check.
