// Steen token overrides (light + dark), duplicated in lib/client.js for the
// no-build client half; test/theme.test.mjs keeps the two copies equal.
export const STEEN_TOKEN_OVERRIDES = {
  "--dsw-alias-label-primary": { light: "#036082", dark: "#AAE0F5" },
  "--dsw-alias-label-secondary": { light: "#036082", dark: "#AAE0F5" },
  "--dsw-alias-state-business-primary": { light: "#1DAAE2", dark: "#1DAAE2" },
  "--dsw-alias-border-l1": { light: "#E4E7EA", dark: "#E4E7EA" },
  "--dsw-font-family-brand": { light: '"Barlow", Arial, sans-serif', dark: '"Barlow", Arial, sans-serif' },
};
