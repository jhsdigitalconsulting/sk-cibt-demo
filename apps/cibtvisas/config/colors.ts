import type { DesignToken } from "@repo/components";

// App-owned color palette surfaced in the Builder.io editor's design-token
// picker. Edit this list to change the colors this app exposes — the package
// only provides the non-color metric tokens (spacing, radius, etc.) as a
// default. Values reference CSS custom properties with literal fallbacks so
// the swatches stay meaningful even before a theme loads.
export const appColors: DesignToken[] = [
  // CIBTvisas palette
  { name: "Navy", value: "var(--cibt-navy, #0f3a47)" },
  { name: "Cream", value: "var(--cibt-cream, #f6f1e6)" },
  { name: "White", value: "var(--primary-light, #ffffff)" },
  { name: "Crimson", value: "var(--cibt-crimson, #b3262d)" },
  { name: "Teal", value: "var(--cibt-teal, #1f7a9a)" },
  { name: "Green", value: "var(--cibt-green, #2f8f5b)" },
  { name: "Amber", value: "var(--cibt-amber, #c98a12)" },
  { name: "Slate", value: "var(--secondary-dark, #4b5d64)" },
];
