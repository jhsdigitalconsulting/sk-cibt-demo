// Emits the CIBTvisas color tokens as CSS custom properties on :root, straight
// from tailwind-theme.json, so the palette has ONE source of truth:
//
//   primitives  colors.brand / colors.neutral / colors.status
//               -> --color-brand-crimson: #a51e22; --color-neutral-900: #121212 ...
//   semantic    colorRoles (role -> primitive)
//               -> --color-text-primary: var(--color-neutral-900) ...
//
// The theme CSS files (apps/*/styles/themes) map the --theme-* variables onto
// the semantic --color-* roles; nothing outside this JSON should repeat a hex.
const sharedTheme = require("./tailwind-theme.json");

const PRIMITIVE_GROUPS = ["brand", "neutral", "status"];

// A plain `{ handler }` object is a valid Tailwind plugin; avoiding
// `require("tailwindcss/plugin")` keeps this package free of a tailwindcss
// dependency (pnpm would not resolve it from here).
function handler({ addBase }) {
  const vars = {};

  for (const group of PRIMITIVE_GROUPS) {
    for (const [name, hex] of Object.entries(sharedTheme.colors[group])) {
      vars[`--color-${group}-${name}`] = hex;
    }
  }

  for (const [role, primitive] of Object.entries(sharedTheme.colorRoles)) {
    vars[`--color-${role}`] = `var(--color-${primitive})`;
  }

  addBase({ ":root": vars });
}

module.exports = { handler };
