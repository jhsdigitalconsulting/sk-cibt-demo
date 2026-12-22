import { DEFAULT_DESIGN_TOKENS, type DesignToken } from "@repo/components";

// Color tokens surfaced in the Builder.io editor's design-token picker.
//
// They are generated from the Color System in
// packages/components/tailwind-theme.json (semantic roles first, then the
// brand / neutral / status primitives). To expose a different set for this
// app, replace this with an explicit list of { name, value } tokens that
// reference the --color-* custom properties.
export const appColors: DesignToken[] = DEFAULT_DESIGN_TOKENS.colors ?? [];
