import tailwindTheme from "../../../tailwind-theme.json";

// Color tokens as read from tailwind-theme.json (the single source of truth).

export interface Swatch {
  name: string;
  cssVar: string;
  hex: string;
  alias?: string;
}

export const colorGroups = {
  brand: tailwindTheme.colors.brand,
  neutral: tailwindTheme.colors.neutral,
  status: tailwindTheme.colors.status,
};

// "brand-crimson" -> "#a51e22"
export const primitiveHex: Record<string, string> = {};
for (const [group, shades] of Object.entries(colorGroups)) {
  for (const [shade, hex] of Object.entries(shades)) {
    primitiveHex[`${group}-${shade}`] = hex;
  }
}

// "text-primary" -> "neutral-900"
export const roleAlias: Record<string, string> = tailwindTheme.colorRoles;

export const roleHex = (role: string) => primitiveHex[roleAlias[role]];
