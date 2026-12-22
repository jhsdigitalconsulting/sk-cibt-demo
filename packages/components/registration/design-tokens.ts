import { register } from "@builder.io/sdk-react";
import tailwindTheme from "../tailwind-theme.json";

export interface DesignToken {
  name: string;
  value: string;
}

export interface DesignTokens {
  colors?: DesignToken[];
  fontFamily?: DesignToken[];
  fontSize?: DesignToken[];
  spacing?: DesignToken[];
  borderRadius?: DesignToken[];
  boxShadow?: DesignToken[];
}

// Display names for the type styles defined in tailwind-theme.json.
const TYPE_STYLE_LABELS: Record<string, string> = {
  hero: "Hero",
  h1: "Heading/H1",
  "h1-1": "Heading/H1.1",
  "h1-2": "Heading/H1.2",
  h2: "Heading/H2",
  h3: "Heading/H3",
  h4: "Heading/H4",
  h5: "Heading/H5",
  "title-card": "Title/Card",
  "body-lg": "Body/Large",
  body: "Body/Medium",
  "body-placeholder": "Body/Placeholder",
  "body-sm": "Body/Small",
  "label-lg": "Label/Large",
  "label-md": "Label/Medium",
  caption: "Caption",
  overline: "Overline",
  eyebrow: "Eyebrow",
  "mono-meta": "Mono/Meta",
  "mono-label": "Mono/Label",
  "mono-number": "Mono/Number",
};

// Color System tokens for the Builder.io picker. Values are the CSS custom
// properties emitted by tailwind-color-vars.js, with the hex as a literal
// fallback so swatches stay meaningful before the stylesheet loads.
const colorGroups: Record<string, Record<string, string>> = {
  brand: tailwindTheme.colors.brand,
  neutral: tailwindTheme.colors.neutral,
  status: tailwindTheme.colors.status,
};
const colorPrimitives: Record<string, string> = {};
const primitiveTokens: DesignToken[] = [];
for (const [group, shades] of Object.entries(colorGroups)) {
  for (const [shade, hex] of Object.entries(shades)) {
    colorPrimitives[`${group}-${shade}`] = hex;
    primitiveTokens.push({
      name: `${group}/${shade}`,
      value: `var(--color-${group}-${shade}, ${hex})`,
    });
  }
}

// Semantic roles, named like the design system: "text-inverse-muted" -> "text/inverse-muted".
const roleTokens: DesignToken[] = Object.entries(tailwindTheme.colorRoles).map(
  ([role, primitive]) => ({
    name: role.replace("-", "/"),
    value: `var(--color-${role}, ${colorPrimitives[primitive]})`,
  })
);

const COLOR_TOKENS: DesignToken[] = [...roleTokens, ...primitiveTokens];

// Brand primitives as literal hex, for places that cannot use CSS variables
// (e.g. the <meta name="theme-color"> viewport value).
export const brandColors: Record<string, string> = tailwindTheme.colors.brand;

export const DEFAULT_DESIGN_TOKENS: DesignTokens = {
  // Generated from the Color System in tailwind-theme.json (semantic roles,
  // then primitives) so the editor and the code never drift apart.
  colors: COLOR_TOKENS,
  fontFamily: [
    { name: "Primary (Source Sans Pro)", value: "var(--font-primary)" },
    { name: "Secondary (Cambria)", value: "var(--font-secondary)" },
    { name: "Mono (Source Code Pro)", value: "var(--font-mono)" },
  ],

  // Generated from the shared type scale in tailwind-theme.json so the
  // editor and the code never drift apart.
  fontSize: Object.entries(tailwindTheme.fontSize).map(([key, config]) => ({
    name: TYPE_STYLE_LABELS[key] ?? key,
    value: String(config[0]),
  })),

  // 4px-base spacing scale from the CIBTvisas Design System (Spacing & Grid).
  spacing: [
    { name: "space/0", value: "0px" },
    { name: "space/2", value: "2px" },
    { name: "space/4", value: "4px" },
    { name: "space/8", value: "8px" },
    { name: "space/12", value: "12px" },
    { name: "space/16", value: "16px" },
    { name: "space/20", value: "20px" },
    { name: "space/24", value: "24px" },
    { name: "space/32", value: "32px" },
    { name: "space/40", value: "40px" },
    { name: "space/48", value: "48px" },
    { name: "space/64", value: "64px" },
    { name: "space/80", value: "80px" },
    { name: "space/96", value: "96px" },
    { name: "space/128", value: "128px" },

    // Responsive layout tokens (48 / 64 / 96 and 20 / 32 / 64 by breakpoint)
    { name: "Section rhythm", value: "var(--section-rhythm)" },
    { name: "Grid gutter", value: "var(--grid-gutter)" },
    { name: "Grid margin", value: "var(--grid-margin)" },
  ],

  borderRadius: [
    { name: "radius/0", value: "0px" },
    { name: "radius/2", value: "2px" },
    { name: "radius/4", value: "4px" },
    { name: "radius/6", value: "6px" },
    { name: "radius/8", value: "8px" },
    { name: "radius/12", value: "12px" },
    { name: "radius/full", value: "9999px" },
  ],

  boxShadow: [
    { name: "Small", value: "0 1px 2px 0 rgb(0 0 0 / 0.05)" },
    {
      name: "Default",
      value: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
    },
    {
      name: "Medium",
      value:
        "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
    },
    {
      name: "Large",
      value:
        "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
    },
    {
      name: "Extra Large",
      value:
        "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
    },
  ],
};

export interface DesignTokenOptions {
  designTokensOptional?: boolean;
}

// Function to register design tokens with Builder.io
export function registerDesignTokens(
  tokens: Partial<DesignTokens> = DEFAULT_DESIGN_TOKENS,
  options: DesignTokenOptions = { designTokensOptional: true }
) {
  register("editor.settings", {
    designTokens: tokens,
    ...options,
  });
}