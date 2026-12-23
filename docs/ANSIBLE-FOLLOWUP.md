# Ansible follow-up (separate repo: elektriciteit-steen/ansible)

Not part of this repo's v0 PR. When the package is published:

- `roles/dsh_assistant/defaults/main.yml`: add a per-assistant flag `dsh_steen_ui: false`
  (off by default), enabled for `dsh-jaco` first.
- When enabled: install `@jaco-tech/dsh-steen-ui` at a pinned version into the profile's
  `node_modules`, and add to the profile's `cordis.patch.yml`:

  ```yaml
  - insert:
      - id: steen-ui
        name: '@jaco-tech/dsh-steen-ui'
  - id: ui-brand-official
    disabled: true
  ```

- Deploy to `dsh-jaco` only on Jaco's go.

## Notifications (tab title and browser notification)

Needs only the new package version, no extra patch row, flag or Host setting:

- bump the `@jaco-tech/dsh-steen-ui` pin in the DSH install's `package.json` and lockfile;
- the assistant must be served over HTTPS (browsers refuse notifications otherwise), and a
  `Permissions-Policy` header on the proxy, if any, must not disable `notifications`;
- each user turns it on once per browser: Settings, General, Notifications.
