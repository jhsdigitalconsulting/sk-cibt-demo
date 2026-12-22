# Design Patterns & Standards

> **Audience:** AI coding agents and human contributors working in this repo.
> **Status:** Authoritative. When this document and a stale comment disagree, this document wins — but **always verify against the actual file** before acting (paths and APIs evolve).
> **Companion docs:** [`CLAUDE.md`](../CLAUDE.md) (project + global rules), [`packages/components/COMPONENT_PATTERN.md`](../packages/components/COMPONENT_PATTERN.md) (component checklist), [`docs/vercel-miu-audit.md`](./vercel-miu-audit.md) (MIU optimization source of truth).

This guide makes the conventions in this codebase **explicit and prescriptive**. Each section states the pattern, shows the real implementation, and lists hard rules. Treat the rules as non-negotiable unless the user instructs otherwise.

---

## 0. Ground rules (read first)

These apply to **every** change, no matter how small.

1. **Package manager is pnpm** (`pnpm@9.15.4`). Never run `npm` or `yarn`. Workspace commands: `pnpm --filter cibtvisas <cmd>`.
2. **After any code change, build and lint must pass.** Run `pnpm build` and `pnpm lint` (and `pnpm build:storybook` if you touched components/stories). Fix every error before declaring done.
3. **Do NOT bump app/package versions in PRs.** The release branch is gone; `develop` merges directly into `main`.
4. **Default images use placehold.co with an explicit `.png` extension** (e.g. `https://placehold.co/600x400.png`). Never omit the extension.
5. **Never use `Math.random()` (or other nondeterministic values) in render output** — it causes React hydration mismatches. If you need a stable id, derive it deterministically or use `useId`.
6. **Keep interfaces simple.** Define props with plain fields. Do **not** use `Omit`, `Pick`, `NonNullable`, mapped types, or other complex TS notation in component prop interfaces. (The one sanctioned exception is the centralized cast in `registry/shared.ts` — see §6.)
7. **Components over ~100 lines** with subcomponents/helpers must be split into a folder: primary component + `Props` in `index.tsx`, helpers in sibling files.
8. **This is a Turborepo + pnpm workspace monorepo.** Shared packages (`@repo/components`, `@repo/types`) are consumed via `transpilePackages` — there is **no separate build step** for them.

---

## 1. Architecture at a glance

```
builder-app-router-template/
├─ apps/
│  ├─ cibtvisas/            # Next.js 16 App Router app (the deployed site)
│  └─ storybook/        # Storybook 9 (@storybook/nextjs-vite)
├─ packages/
│  ├─ components/       # @repo/components — shared component library + Builder registry
│  └─ types/            # @repo/types — shared TS types + design-kit input bundles
├─ turbo.json           # task pipeline
└─ pnpm-workspace.yaml
```

- **Next.js 16 App Router**, **React 19**, React Server Components by default.
- **Builder.io Gen 2 SDK** (`@builder.io/sdk-react`): server-side `fetchOneEntry` / `fetchEntries`, rendered with `<Content>`.
- **Tailwind CSS** driven by a shared token source (`packages/components/tailwind-theme.json`).
- **TypeScript everywhere.**

### App Router layout (`apps/cibtvisas/app/`)
| Path | Purpose |
|------|---------|
| `layout.tsx` | Root layout |
| `[[...page]]/page.tsx` | Catch-all rendering Builder.io `page` content (ISR) |
| `blogs/`, `blogs/[handle]/` | Blog list + article routes |
| `section-editors/` | Builder.io section editing routes |
| `not-found.tsx` | 404 |
| `sitemap.ts` | Dynamic sitemap (daily ISR) |
| `proxy.ts` | **Next.js 16 proxy** (replaces legacy `middleware.ts`) — i18n + error redirects + deployment protection |

> **Next 16 note:** the request-time interceptor is `proxy.ts` exporting a `proxy()` function, **not** `middleware.ts`. Do not reintroduce `middleware.ts`.

---

## 2. Theming

The theme system is **CSS custom properties cascaded by a `data-theme` attribute**, with a React context for components that need to read the active theme.

### 2.1 The three layers

1. **Color tokens** — defined once in `packages/components/tailwind-theme.json` and emitted as CSS custom properties on `:root` by the `tailwind-color-vars.js` Tailwind plugin (registered in every app's Tailwind config). Primitives are `--color-brand-*`, `--color-neutral-*`, `--color-status-*`; semantic roles are `--color-text-*`, `--color-surface-*`, `--color-border-*`, `--color-action-*`, `--color-feedback-*` (see §2.6). **There is no hex in `globals.css`** — the old `--primary-dark`, `--accent-purple`, … variables remain only as deprecated aliases onto the new roles so saved Builder.io content keeps resolving.

2. **Theme-aware slots** — each theme file maps a semantic role onto a `--theme-*` slot. Example, `apps/cibtvisas/styles/themes/light.css`:
   ```css
   [data-theme="light"],
   [data-theme] [data-theme="light"] {
     --theme-bg: var(--color-surface-page);
     --theme-text: var(--color-text-primary);
     --theme-heading: var(--color-text-primary);
     --theme-heading-alt: var(--color-text-brand);
     --theme-text-muted: var(--color-text-muted);
     --theme-link: var(--color-text-link);
     --theme-btn-bg: var(--color-action-primary-bg);
     --theme-btn-text: var(--color-action-primary-text);
   }
   ```
   The double selector (`[data-theme] [data-theme="light"]`) lets themes **nest** — a `light` block inside a `dark` block re-resolves correctly.

3. **Tailwind utility classes** map to those variables. Use `bg-theme-bg`, `text-theme-text`, `text-theme-heading`, etc. — never hardcode colors in components.

---

### 2.2 The six themes
`light`, `dark`, `accent`, `gradient`, `transparent-light`, `transparent-dark`.
All are imported at the top of `globals.css` (CSS `@import` must precede other rules — Turbopack enforces this). The canonical list lives in `@repo/types`:

```ts
// packages/types/design-kit/themeable.ts
export const standardThemes = [
  "light", "dark", "accent", "gradient", "transparent-light", "transparent-dark",
] as const;
export type Theme = (typeof standardThemes)[number];
```

### 2.3 `Themeable` and theme inheritance
Themeable components extend the `Themeable` interface (kept deliberately simple):
```ts
export interface Themeable {
  theme?: Theme;
  maskOpacity?: number;
  inheritTheme?: boolean;
}
```

`ThemeProvider` resolves the theme, sets `data-theme`, applies base classes, and provides context:
```tsx
// packages/components/components/common/ThemeProvider/index.tsx  ("use client")
export const ThemeProvider: React.FC<ThemeProviderProps> = ({
  children, theme, inheritTheme = false, className = "",
}) => {
  const resolvedTheme = useResolvedTheme(theme, inheritTheme);
  return (
    <ThemeContextProvider theme={resolvedTheme} parentTheme={theme}>
      <div data-theme={resolvedTheme}
        className={`bg-theme-bg text-theme-text transition-colors duration-200 ${className}`}>
        {children}
      </div>
    </ThemeContextProvider>
  );
};
```

Resolution precedence (`hooks/useTheme.ts`):
1. `inheritTheme === true` and a context theme exists → inherit from parent.
2. Otherwise an explicit `theme` prop → use it.
3. Otherwise a context theme → inherit.
4. Final fallback → `"light"`.

### Theming rules
- **DO** style components with `--theme-*` Tailwind classes (`text-theme-text`, `bg-theme-bg`, `text-theme-heading`).
- **DO** add `theme` (+ optionally `inheritTheme`) to any new section-level component via `themeableInputs` (see §6).
- **DO** add a `[data-theme="..."]` block to **every** theme file when introducing a new `--theme-*` slot — leaving one out breaks that theme silently.
- **DON'T** hardcode hex/rgb values, or Tailwind default palette classes (`bg-white`, `text-gray-600`, `bg-black/70`, `border-red-200`…), in components. Use a `--theme-*` class or a Color System token (§2.6). A genuinely new color is added to the Figma Color System first, then to `tailwind-theme.json`.
- **DON'T** read the theme on the server; theme hooks are `"use client"`.

---

### 2.4 Spacing, radius & grid

Source of truth: the **Spacing & Grid** frame in the CIBTvisas Design System (Figma).

- **Breakpoints** (`screens` in `tailwind-theme.json`): mobile `< 768px` (`sm:`), tablet `768–1279px` (`md:`), desktop `>= 1280px` (`lg:`). Note `sm:` and `md:` are **ranges**, not min-widths: `md:` does **not** apply on desktop, so pair it with `lg:` when a style must hold from tablet up (`md:block lg:block`).
- **Spacing scale** (4px base): `space-0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128` (e.g. `p-space-16`, `gap-space-24`). These equal Tailwind's built-in steps (`p-4` = 16px), so either spelling is fine; prefer the `space-*` names when mirroring Figma. Don't introduce off-scale values (`space-2` is the only one off the 4px grid — use sparingly).
- **Corner radius** — Tailwind's defaults already match the design: `rounded-none` 0, `rounded-sm` 2, `rounded` 4 (default: inputs, cards), `rounded-md` 6, `rounded-lg` 8 (buttons, modals), `rounded-xl` 12 (editorial media only), `rounded-full` pill. One radius per element; nested radius = outer radius − padding.
- **Grid** — responsive CSS variables set on `:root` in `globals.css`:

  | Tier | Columns | Gutter | Page margin | Section rhythm |
  |---|---|---|---|---|
  | Mobile | 4 | 16px | 20px | 48px |
  | Tablet | 8 | 24px | 32px | 64px |
  | Desktop | 12 | 32px | 64px | 96px |

  - `.page-container` — centered, max 1440px (1312px content on the 1440 artboard), page margin as side padding. Use it instead of `container mx-auto px-4` / `max-w-[1200px]`.
  - `.grid-layout` — `4 / 8 / 12` column grid with the responsive gutter. Place children with `col-span-*` (e.g. `col-span-4 md:col-span-4 lg:col-span-4` for a 3-up on desktop).
  - `gap-grid-gutter`, `px-grid-margin`, and `py-section-rhythm` / `mt-section-rhythm` expose the variables as utilities.
- The scale, radius and grid tiers are rendered in **DesignKitOverview**. Builder.io editor spacing and radius tokens live in `registration/design-tokens.ts`.

**Spacing rules**
- Don't hard-code pixel paddings or margins in components — use the scale.
- Page-level horizontal padding comes from `.page-container`, never a per-component `px-4`.

---

### 2.5 Typography

Source of truth: the **Typography** frame in the CIBTvisas Design System (Figma). 21 styles (the frame's intro text says 19); sizes below are **desktop** (tablet/mobile sizes are not yet implemented — see CG-79 follow-ups).

- **Families** (`packages/components/tailwind-theme.json` → `fontFamily`, values defined as CSS variables in `globals.css`):
  - `font-serif` (`--font-secondary`): **Cambria** — Hero, H1–H2, H5. Cambria is a system font, not a web font; the stack falls back to Georgia where it is unavailable.
  - `font-sans` (`--font-primary`): **Source Sans Pro** (loaded as `Source Sans 3` via `next/font/google`) — H3–H4, body, labels. This is the page default.
  - `font-mono` (`--font-mono`): **Source Code Pro** — meta text, codes, fees and dates.
- **Type scale** (`fontSize` in `tailwind-theme.json`; each token carries size, line height, weight and letter spacing, so one class sets all of them): `text-hero`, `text-h1`, `text-h1-1`, `text-h1-2`, `text-h2`, `text-h3`, `text-h4`, `text-h5`, `text-title-card`, `text-body-lg`, `text-body`, `text-body-placeholder`, `text-body-sm`, `text-label-lg`, `text-label-md`, `text-caption`, `text-overline`, `text-eyebrow`, `text-mono-meta`, `text-mono-label`, `text-mono-number`.
- **Family is separate from size.** Pair the family class with the size class: `font-serif text-h2`, `font-mono text-mono-number`. Uppercase styles (`h5`, `overline`) also need `uppercase`.
- **Bare `h1`–`h5` and `p` elements** are styled in `globals.css` from these tokens. Prefer the semantic element; use the classes when the visual style differs from the heading level.
- Builder.io's editor font tokens (`registration/design-tokens.ts`) are generated from the same JSON — add a style in one place.
- The full scale is rendered in the **DesignKitOverview** component (Storybook: *UI / DesignKitOverview*).

**Typography rules**
- Never hard-code `text-sm`, `text-xl`, `font-bold`, or pixel sizes in components — use a type-scale token.
- Don't mix `leading-*` or `font-*` weight utilities with a type token; the token already sets line height and weight.

### 2.6 Color system

Source of truth: the **Color System** frame in the CIBTvisas Design System (Figma, node 15:2). Three layers: **primitives** (raw values) → **semantic roles** (a job for each value) → **theme slots** (`--theme-*`, §2.1).

- **Where it lives:** `packages/components/tailwind-theme.json` — `colors.brand` / `colors.neutral` / `colors.status` (hex) and `colorRoles` (role → primitive). Everything else is derived: the `:root` CSS variables (`tailwind-color-vars.js`), the Tailwind classes, the Builder.io editor tokens (`registration/design-tokens.ts`), and the Color System section of DesignKitOverview. Change a value in one place.
- **Primitives** — Brand: `crimson #a51e22`, `crimson-deep #660c19`, `coral #ff605a`, `blue #05779a`, `blue-medium #005c7c`, `blue-light #39a8da`, `blue-dark #1f3543`, `blue-pale #a7d7fd`. Neutral: `white`, `50`–`900` (`#f7f7f7` → `#121212`). Status: `success`, `warning`, `error`, `info`, each with a `-subtle` background tint.
- **Classes** — primitives: `bg-brand-crimson`, `text-neutral-600`, `border-status-error` (hex values, so opacity works: `bg-neutral-900/70`). Roles: `text-text-primary`, `bg-surface-page`, `border-border-subtle`, `bg-action-primary-bg`, `text-feedback-error-text` (CSS-variable values, no opacity modifier). Role classes are the default for components; reach for a primitive only for opacity/overlays.
- **Roles** — `text/*` (primary, secondary, muted, disabled, inverse, inverse-muted, brand, link, link-hover), `surface/*` (page, raised, sunken, inverse, inverse-deep, brand, accent-subtle), `border/*` (subtle, default, interactive, strong, focus, brand), `action/*` (primary / secondary / disabled bg, hover, text), `feedback/*` (success / warning / error / info, text + bg). The role → primitive mapping is `colorRoles`.
- **Theme mapping** — each theme file maps its `--theme-*` slots onto roles: `light` = surface/page + text/primary + crimson actions; `dark` = surface/inverse + text/inverse, white buttons; `accent` = surface/brand (crimson) + text/inverse; `gradient` = crimson → crimson-deep with the accent roles; `transparent-light` / `transparent-dark` = a 30% white / 60% near-black wash over imagery.
- **Usage constraints from the design** — `brand/coral` and `brand/blue-light` are decorative only (illustration, underline accents), **never text or a button fill**; `text/disabled` and `action/disabled-*` are exempt from AA because they are disabled; `text/link` must always be underlined (color alone fails WCAG 1.4.1 — `globals.css` underlines links inside paragraphs); `feedback/error-text` must always pair with an icon or label.
- **Legacy aliases** — `--primary-dark`, `--primary-light`, `--secondary-*`, `--accent-*`, `--primary-accent` are deprecated aliases (and `bg-primary-*` / `bg-accent-*` classes still exist). Don't use them in new code. The old `--cibt-*` palette and the `theme-injection` stylesheet were removed.
- **Contrast** — run `pnpm check:colors` (`scripts/check-color-contrast.mjs`). It resolves every theme's slots to hex and asserts 4.5:1 for text and 3:1 for non-text UI (focus ring, outlined-button border), plus the Figma "verified pairings". Re-run it whenever you touch `tailwind-theme.json` colors or a theme file. The transparent themes are measured against an assumed white / near-black backdrop — verify real imagery manually.
- The full system (primitives, roles, verified pairings) is rendered by the `ColorSystem` component (`components/ui/ColorSystem`), shown inside **DesignKitOverview** and as the standalone Storybook story *Design System / Color System*.

**Color rules**
- Components use `--theme-*` classes first, then role classes. No hex, `rgb()`, or default-palette classes (`gray-*`, `red-*`, `white`, `black`).
- Don't put coral or blue-light behind/under text; don't use `text-disabled` for live content.
- Anything that needs a literal hex (Storybook backgrounds, `<meta name="theme-color">`) imports it from `tailwind-theme.json` (e.g. `brandColors` from `@repo/components`).

---

## 3. URL redirects (`url-redirect` model)

Redirects are **content, not code**. Editors manage them in the Builder.io `url-redirect` data model; the app reads them **at build time**.

### How it works
- `apps/cibtvisas/lib/redirects.ts` → `getBuilderRedirects()` fetches every `url-redirect` entry via `fetchEntries`, flattens each entry's `redirects` list, dedupes by `urlFrom` (first wins), caps at `limit: 200`, and maps to Next's `{ source, destination, permanent }`.
- `permanentRedirect` → `true` = **308**, `false` = **307**. Default when unset is `true`.
- Wired into `next.config.ts` as `redirects: getBuilderRedirects`.
- **Fails open:** no API key, a missing model, or a network error logs and returns `[]` — never breaks the build.

```ts
// apps/cibtvisas/lib/redirects.ts (essentials)
export async function getBuilderRedirects(): Promise<NextRedirect[]> {
  const apiKey = process.env.NEXT_PUBLIC_BUILDER_API_KEY;
  if (!apiKey) return [];
  try {
    const entries = await fetchEntries({
      model: "url-redirect", apiKey,
      options: { noTargeting: true }, limit: 200,
    });
    const seen = new Set<string>();
    const redirects: NextRedirect[] = [];
    for (const entry of entries ?? []) {
      for (const rule of (entry?.data?.redirects ?? []) as UrlRedirect[]) {
        if (!rule?.urlFrom || !rule?.urlTo || seen.has(rule.urlFrom)) continue;
        seen.add(rule.urlFrom);
        redirects.push({ source: rule.urlFrom, destination: rule.urlTo, permanent: rule.permanentRedirect ?? true });
      }
    }
    return redirects;
  } catch (error) {
    console.error("Failed to load url-redirect entries from Builder.io:", error);
    return [];
  }
}
```

### Redirect rules
- **DO** add/edit redirects in Builder.io, not in code. Changes take effect on the **next deploy**.
- **DO** keep the fail-open behavior — a redirect fetch must never break a production build.
- `urlFrom`/`urlTo` pass through verbatim, so Next path syntax (`/old/:slug*`) works.
- **Graduation path:** if the site outgrows Next's ~1,024-redirect limit or needs per-domain/request-time logic, move to a `proxy.ts` approach reading a generated JSON file. Document the change here if you do.
- The model + a sample rule are provisioned by `scripts/seed-builder.mjs` (`pnpm --filter cibtvisas init:builder`).

---

## 4. Proxy, i18n & locale handling

`apps/cibtvisas/proxy.ts` is the Next 16 request interceptor. It is intentionally minimal and matcher-scoped to **minimize Edge Middleware Invocations** (see §5).

```ts
export function proxy(request: NextRequest) {
  const errorRedirect = handleErrorRedirect(request);
  if (errorRedirect) return errorRedirect;

  const hasFileExtension = /\.[^/]*$/.test(request.nextUrl.pathname);
  const response = hasFileExtension ? NextResponse.next() : handleLocale(request);
  return handleDeploymentProtection(request, response);
}
```

- Handlers (`handleLocale`, `handleErrorRedirect`, `handleDeploymentProtection`) come from `@repo/components/utils/middlewareUtils`.
- The matcher excludes `api`, `dynamiclink`, `_next/*`, `favicon.ico` and static-asset extensions, so those bypass the proxy entirely (zero MIU). **Document extensions (`.html`/`.pdf`) are deliberately NOT excluded** so legacy redirects still flow through.

### i18n model (inline localization)
- Builder **inline localization**: one entry holds localized fields. The `locale` is passed to **both** `fetchOneEntry({ locale })` and `<Content locale>`.
- Locales are ISO `language-REGION` tags (`en-US`, `de-CH`, …). `DEFAULT_LOCALE` and `SUPPORTED_LOCALES` live in `packages/components/utils/localeUtils.ts` (pure, so safe in the proxy, server and browser). **`SUPPORTED_LOCALES` is exactly the set of locales enabled in the Builder space, plus the default**: `scripts/generate-locales.mjs` rewrites `utils/enabled-locales.json` from Builder before every `pnpm dev` / `pnpm build` (fails open; the file is gitignored and also regenerated on `pnpm install`). `KNOWN_LOCALES` is only the catalog used to seed Builder. Builder locale names must be ISO tags like `de-CH`.
- Routes live under `app/[locale]/…`. The default locale (`en-US`) is **unprefixed** in public URLs (`/about`); every other locale is prefixed (`/de-CH/about`). `localizePath(path, locale)` builds public paths.
- `handleLocale` in the proxy: `/en-US/x` redirects to `/x`; wrong casing redirects to canonical casing; an explicit URL locale wins and sets the `preferred_language` cookie; an unprefixed path redirects to the preferred locale (cookie, then `Accept-Language` with language→region fallback such as `de`→`de-DE`) or, for the default locale, is rewritten to `/en-US/…`. Builder editor requests are never redirected.
- `apps/cibtvisas/lib/page-utils.ts`: `toUrlPath(segments)`, `buildLocaleAlternates()` (canonical + hreflang incl. `x-default`), `PREBUILD_LOCALES` (only `en-US` is prebuilt; other locales render on first request and are ISR-cached; add locales there to prebuild them).
- SEO: `<html lang>`, `og:locale`, canonical and hreflang alternates come from the route's locale; `sitemap.ts` emits `alternates.languages`; `/api/revalidate` revalidates every locale of a published page.

### Enabling a locale
Enable it in Builder (Space settings → Localization) and redeploy; the build picks it up. To seed Builder from the catalog:
```bash
pnpm --filter cibtvisas sync:locales                # read-only report: catalog vs Builder
pnpm --filter cibtvisas sync:locales --push --yes   # add missing catalog locales (additive upsert only)
pnpm --filter cibtvisas generate:locales            # refresh enabled-locales.json now
```
A locale disabled in Builder 404s on the site. Enabling or disabling needs a new deploy (the proxy cannot fetch the list per request).

### Proxy/i18n rules
- **DO** keep the matcher tightly scoped — every path it matches is a billable edge invocation.
- **DO** enable/disable locales in Builder, not in code.
- **DO** build internal links with `localizePath` (or `DynamicLink`/`resolveLinkHref`).
- **DON'T** reintroduce `middleware.ts`.

---

## 5. Vercel MIU (Managed Infrastructure Usage) optimization

Cost discipline is a first-class concern. The source of truth is [`docs/vercel-miu-audit.md`](./vercel-miu-audit.md). Key levers already in place — **preserve them**:

| Lever | Where | Why |
|-------|-------|-----|
| **ISR on pages** | `app/[[...page]]/page.tsx` → `export const revalidate = 300` | Serves cached HTML; editors still get instant updates via Builder preview. Must be a **literal** — segment config is statically analyzed and rejects env/runtime expressions. |
| **Daily sitemap ISR** | `app/sitemap.ts` → `export const revalidate = 86400` | `fetchEntries` is uncached in Next 16; without this every crawler hit re-runs fetches (Function Invocations + Edge Requests). |
| **Image cache TTL** | `next.config.ts` → `minimumCacheTTL: 2678400` (~31 days) | CMS/commerce image URLs are immutable per URL; caches each optimized variant instead of re-optimizing. Cuts Image Optimization transforms + Fast Data Transfer. |
| **Trimmed device sizes** | `next.config.ts` → `deviceSizes: [640,750,828,1080,1200,1920,2048]` | Drops the 3840px (4K) variant — the largest transform/transfer; 4K displays fall back cleanly to 2048px. |
| **Proxy matcher excludes static assets** | `proxy.ts` | Static files bypass the proxy → zero Edge Middleware Invocations. |
| **`React.cache()` dedup** | `lib/builder.ts` → `getSiteContext` wrapped in `cache()` | Dedupes the per-locale site-context fetch across `layout`, `generateMetadata`, and the page within one render. |

```ts
// lib/builder.ts — request-scoped dedup
export const getSiteContext = cache(
  async (locale: string = DEFAULT_LOCALE): Promise<SiteContext | null> => {
    const siteContext = await fetchOneEntry({
      model: "site-context", apiKey: BUILDER_API_KEY,
      query: { name: SITE_CONTEXT_NAME }, options: { noTargeting: true },
      enrich: true, locale,
    });
    if (!siteContext) console.error("ERROR: No site context found for name:", SITE_CONTEXT_NAME);
    return (siteContext as SiteContext | null) || null;
  }
);
```

### MIU rules
- **DO** keep `revalidate` values as literals; never compute them.
- **DO** wrap any fetch reused across `layout`/`generateMetadata`/page in `React.cache()` to dedup within a render.
- **DO** parallelize independent fetches with `Promise.all` (see `page.tsx` fetching page + site context together).
- **DON'T** add per-request Builder fetches to the proxy or to hot paths.
- **DON'T** widen the proxy matcher or restore the 4K image size without a measured reason — both directly raise MIU.
- When changing any of the above, update `docs/vercel-miu-audit.md`.

---

## 6. Components & registration

The authoritative checklist is [`packages/components/COMPONENT_PATTERN.md`](../packages/components/COMPONENT_PATTERN.md). Summary of the enforced pattern:

### 6.1 Self-contained component folders
Every component — registered or not — lives in its own folder:
```
packages/components/components/{category}/{Name}/
├─ index.tsx                          # component + `Props` interface (named + default export)
├─ {Name}.builder.registration.tsx   # ONLY if registered with Builder.io
└─ {Name}.stories.tsx                # co-located Storybook story
```
Categories: `ui/`, `layout/`, `cta/`, `navigation/`, `seo/`, `common/`.

### 6.2 The registry barrel chain
```
{Name}.builder.registration.tsx   exports `registration: RegisteredComponent[]`
        │  (imports inputs + withImage from registry/shared.ts)
        ▼
registry/{category}.ts             thin barrel — concatenates each component's `registration`
        ▼
registry/index.ts                  combines barrels into `customComponents`
        ▼
apps/cibtvisas/registry/index.ts       APP owns the final shipped list
apps/cibtvisas/registry/register.ts    APP registers insert menus + design tokens (client-only)
```

**`registry/shared.ts` is the single cast site.** The shared input bundles in `@repo/types` are declared `as const` (readonly tuples) which the SDK's mutable `Input[]` rejects. `shared.ts` widens them in exactly one place:
```ts
export type Inputs = NonNullable<RegisteredComponent["inputs"]>;
export const themeableInputs = themeableInputsRaw as unknown as Inputs;
// ...commonInputs, heroicInputs, ctaInputs, etc.
export const withImage = (): { image: string } | Record<string, never> => {
  const envImage = process.env.NEXT_DEFAULT_COMPONENT_IMAGE;
  return envImage ? { image: envImage } : {};
};
```
> This is the **only** place `as unknown as` casting of inputs is allowed. Always import `themeableInputs`, `commonInputs`, `withImage()`, etc. from `registry/shared.ts` — never re-cast in a component file.

### 6.3 Example registration
```tsx
// components/ui/Button/Button.builder.registration.tsx
import type { RegisteredComponent } from "@builder.io/sdk-react";
import { themeableInputs, withImage, type Inputs } from "../../../registry/shared";
import Button from "./index";

const buttonInputs: Inputs = [
  ...themeableInputs,
  { name: "label", type: "string", required: true, defaultValue: "Learn More", helperText: "The text content of the button" },
  { name: "href", type: "CMSLink", defaultValue: { type: "url", href: "#" }, helperText: "Where the button links to: a page or entry in Builder, or an external URL" },
];

export const registration: RegisteredComponent[] = [
  { component: Button, name: "Core:Button", hideFromInsertMenu: true, override: false, ...withImage(), inputs: buttonInputs },
  { component: Button, name: "Button", override: true, ...withImage(), inputs: buttonInputs },
];
```
> The dual `Core:Button` (hidden override) + `Button` (visible) pattern keeps Builder's built-in mapped to this component while still exposing it in the insert menu. Don't collapse such pairs.

### 6.4 Link fields: always use `CMSLink`
Every link field on a CMS model or registered component uses the **`CMSLink`** input type. This applies to component inputs, list `subFields`, shared bundles (`buttonInputs`, `ctaInputs`), and data-model fields (such as `navigation`'s `href` at every level). Never model a link as `string`, `text`, or `url`.

- **Editor:** the `@jhsdc/builder-input-types` plugin (source in `plugins/builder-input-types`, also listed in the Builder.io marketplace as CMS Link) registers the `CMSLink` editor. It must be installed in the Builder space. The seed script reminds you if it isn't.
- **Value shape:** `CMSLinkProps` from `@repo/types`:
  ```ts
  { type: "url" | "model"; href: string; model?: string; referenceId?: string; openInNewTab?: boolean }
  ```
  `type: "url"` is a literal URL. `type: "model"` references a Builder entry. It resolves at request time through `apps/cibtvisas/app/dynamiclink/[model]/[type]/[id]/route.ts`, which looks up the entry's `url` (or builds `/blogs/{handle}` for articles), so the link follows the entry when its slug changes.
- **Props:** type link props as `LinkValue` (`CMSLinkProps | string`). The string case keeps content that was saved before the conversion working.
- **Rendering:** never read `link.href` directly. Use `resolveLinkHref(link, fallback)`, `shouldOpenInNewTab(link)`, `hasLinkHref(link)` and `isExternalHref(href)` from `packages/components/utils/links.ts`, or render through `DynamicLink`.
- **Defaults and seed data:** `defaultValue: { type: "url", href: "#" }`. Seeded entries use `urlLink("/path")` in `scripts/seed-builder.mjs`.
- **Exceptions:** fields that can only ever hold an external URL or a pattern, not a link an editor picks: `socialNetworks[].href`, `url-redirect` `urlFrom`/`urlTo`, and schema.org data URLs.

```tsx
// Registration
{ name: "buttonHref", type: "CMSLink", defaultValue: { type: "url", href: "#" },
  helperText: "Where the button links to: a page or entry in Builder, or an external URL" },

// Component
interface TileProps { buttonHref?: LinkValue }
<a href={resolveLinkHref(buttonHref)}>...</a>
```

### 6.5 Insert menus & app ownership
- Component **names** are grouped into menus in `packages/components/registration/insert-menus.ts` (Navigation, UI, Layout, CTA, SEO) — but the **app** owns what actually ships and registers:
  - `apps/cibtvisas/registry/index.ts` — final `customComponents` list (start from package defaults; filter/append/override here).
  - `apps/cibtvisas/registry/register.ts` — client-only `registerEditor()` calling `register("insertMenu", ...)` and `registerDesignTokens(...)`. **Must run only in the browser** (`register` touches browser globals).

### 6.6 New-component checklist
1. Create `components/{category}/{Name}/index.tsx` with `Props` interface + named & default export.
2. If registered: add `{Name}.builder.registration.tsx` exporting `registration`, importing inputs + `withImage()` from `registry/shared.ts`.
3. If registered: spread `registration` into `registry/{category}.ts`, and add the component `name` to the matching menu group in `registration/insert-menus.ts`.
4. Add co-located `{Name}.stories.tsx`; export the folder from `packages/components/index.ts`.
5. Run `pnpm build`, `pnpm lint`, `pnpm build:storybook` — all green.
6. Prefer the `/new-component` scaffold command.

### Component rules
- **DO** keep prop interfaces in `index.tsx`, simple (no `Omit`/`Pick`/`NonNullable`).
- **DO** import inputs/`withImage` from `registry/shared.ts` only.
- **DO** give every input `helperText`.
- **DO** model every link field as `type: "CMSLink"`, type it `LinkValue`, and resolve it with `resolveLinkHref` (section 6.4).
- **DON'T** import sibling components from `@repo/components` inside a story — use relative paths (self-import breaks the Storybook build).
- **DON'T** split registration logic across the app and package incorrectly: the **package** provides defaults, the **app** owns the final list, menus, and tokens.

---

## 7. Storybook

- Stories are **co-located** with components (`{Name}.stories.tsx`), not under `apps/storybook/stories/`. The Storybook glob picks them up.
- Import `Meta`/`StoryObj` from `@storybook/nextjs-vite`. Import the component from `./index`; import siblings by relative path.
- Update stories whenever a component's interface changes.
- Build with `pnpm build:storybook`.

---

## 8. Linting & TypeScript

ESLint 9 **flat config** at `apps/cibtvisas/eslint.config.mjs`:
```js
const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  { rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-unused-vars": "warn",
  }},
  { files: ["*.config.js"], rules: { "@typescript-eslint/no-require-imports": "off" } },
  ...storybook.configs["flat/recommended"],
];
```
- `any` is **allowed** (rule off) — but prefer real types where practical.
- Unused vars are a **warning**, not an error — still clean them up.
- `*.config.js` (Tailwind/PostCSS) may use CommonJS `require`.

### Lint/TS rules
- **DO** run `pnpm lint` after changes and resolve warnings you introduced.
- **DO** keep prop interfaces simple (§0.6).
- **DON'T** add new lint rules without a reason; match the existing flat-config style.

---

## 9. Build, verify & commands

| Command | What it does |
|---------|--------------|
| `pnpm dev` | App at http://localhost:3000 |
| `pnpm build` | Build the app (excludes Storybook) |
| `pnpm build-all` | Build everything incl. Storybook |
| `pnpm lint` | Lint |
| `pnpm storybook` | Storybook at http://localhost:6006 |
| `pnpm build:storybook` | Build Storybook |
| `pnpm check:colors` | WCAG AA contrast check for every theme + the design-system pairings |
| `pnpm --filter cibtvisas init:builder` | Seed Builder models (incl. `url-redirect`) |

**Definition of done for any change:** `pnpm build` ✅, `pnpm lint` ✅, and `pnpm build:storybook` ✅ if components/stories changed.

---

## 10. Builder.io Gen 2 integration notes

- Content is fetched **on the server** with `fetchOneEntry` (single) / `fetchEntries` (list) and rendered with `<Content>`.
- Pass `apiKey`, `model`, and use `options: { noTargeting: true }` for global/locale-independent models (e.g. `site-context`, `url-redirect`).
- Use `enrich: true` and `locale` for localized content.
- Detect the editor with `isPreviewing` / `isEditing`; this repo derives server-side preview from `searchParams` (`builder.preview`, `builder.space`, `builder.overrides.preview`) in `page-utils.ts`.
- Centralize Builder constants in `lib/builder.ts` (`BUILDER_API_KEY`, `SITE_CONTEXT_NAME`).
- `generateStaticParams` enumerates `page` URLs (excluding routes with their own implementations like `/blogs`) for static generation.

### 10.1 Header & footer symbols

The site header and footer are Builder.io **symbols** chosen per site, with an optional per-page override. `components/SiteHeader.tsx` and `components/SiteFooter.tsx` resolve them in this order:

1. The page's `header` / `footer` reference (`PageData.header`, `PageData.footer`), if it is a symbol with a value.
2. The Site context's `defaultHeader` / `defaultFooter` reference (`SiteContext.data`).
3. The bare `<Header />` / `<Footer />` from `@repo/components`, with no props.

The four fields are `ModelReference` values: `page.data.header`, `page.data.footer`, `site-context.data.defaultHeader` and `site-context.data.defaultFooter`. A reference that is missing, points at a deleted symbol, or has no `value` falls through to the next step, so a page always renders a header and footer. The resolved symbol is rendered through `RenderBuilderContent` with `data={{ siteContext }}`, so bindings such as `state.siteContext.*` resolve inside it.

`components/PageShell.tsx` wraps every route (`[[...page]]`, `blogs/[handle]`, `not-found`). It renders the `flex flex-col min-h-screen` wrapper, `SiteHeader`, `<main id="main-content" role="main" className="flex-grow">{children}</main>`, then `SiteFooter`. Routes pass `siteContext` (to avoid a second fetch) and, for pages, the `headerOverride` / `footerOverride` references. `not-found` omits the overrides. Do not render `Header` or `Footer` directly in a route.

The route `/section-editors/symbol/[name]` loads a symbol by name for the Builder editor (`_` gives an empty editor canvas). Publishing a symbol calls the revalidate webhook, which revalidates the whole site layout (`revalidatePath("/", "layout")`).

Configure the revalidate webhook (with the `x-revalidate-secret` header) on the `symbol`, `site-context` and `navigation` models; publishing any of them revalidates the whole site layout.

---

## Quick reference — the rules that bite

- pnpm only; never npm/yarn.
- `pnpm build` + `pnpm lint` green before done; `build:storybook` too if components changed.
- No version bumps in PRs.
- placehold.co images need `.png`.
- No `Math.random()` in render (hydration).
- Simple prop interfaces — no `Omit`/`Pick`/`NonNullable`.
- Self-contained component folders; inputs + `withImage()` from `registry/shared.ts`.
- Theme via `--theme-*` Tailwind classes; never hardcode hex or default-palette classes (use Color System tokens, §2.6); update **all** theme files when adding a slot; run `pnpm check:colors`.
- Every link field is a `CMSLink` input; resolve with `resolveLinkHref`, never read `.href` directly.
- Redirects live in Builder's `url-redirect` model; build-time, fail-open.
- `proxy.ts` (not `middleware.ts`); keep the matcher tight for MIU.
- `revalidate` is always a literal; wrap reused fetches in `React.cache()`.
