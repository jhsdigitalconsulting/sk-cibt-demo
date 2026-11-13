# CIBTvisas Demo Homepage Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a CIBTvisas demo homepage in the Builder.io-powered site so a sales audience can see pages assembled from reusable, editor-controlled components.

**Architecture:** Reuse existing components (`Header`, `Footer`, `Banner100`, `Headline`, `Columns`, `Button`) and add eight new self-contained components that follow `packages/components/COMPONENT_PATTERN.md`. A CIBTvisas theme (palette and serif heading font) is applied at the app layer. The home page entry in Builder.io is seeded from `scripts/seed-builder.mjs` so editors can then change it visually. Forms are clickable mocks with canned results; nothing is submitted.

**Tech Stack:** Next.js 16 App Router, React 19, Builder.io Gen 2 SDK (`@builder.io/sdk-react`), Tailwind CSS, Storybook 9 (`@storybook/nextjs-vite`), pnpm 9.15.4, Turborepo.

**Spec:** Approved wireframe artifact "CIBTvisas Homepage Wireframe" (https://claude.ai/artifact/7giWcLGfEfzzesLKjEtDFS, Version 5; source `/private/tmp/claude-501/-Users-johnhschneider-dev-sk-sk-cibt-demo/04230795-b4c4-4afb-bdbe-01907ab6b404/scratchpad/cibt-homepage-wireframe.html`). The Figma file (`vK3sjsjtVSQI7tJtrjPJaP`) could not be read (no edit access); colors, fonts and spacing are judged from screenshots.

## Global Constraints

- Use `pnpm` only. Never `npm` or `yarn`.
- After every code change run `pnpm build`; after each task `pnpm lint` must be clean. Final gate: `pnpm build`, `pnpm lint`, `pnpm build:storybook` all green.
- Every component lives in `packages/components/components/{category}/{Name}/` with `index.tsx` (component + `Props`, named and default export), `{Name}.builder.registration.tsx` (exports `registration: RegisteredComponent[]`, uses `withImage()` and bundles from `registry/shared.ts`), and a co-located `{Name}.stories.tsx`.
- Wire each registered component into `registry/{category}.ts`, add its `name` to `packages/components/registration/insert-menus.ts`, and export its folder from `packages/components/index.ts`.
- Stories import from `./index` and `@storybook/nextjs-vite`; never from `@repo/components`; sibling components by relative path.
- Every link field is `type: "CMSLink"`, typed `LinkValue`, resolved with `resolveLinkHref(link, fallback)` from `packages/components/utils/links.ts`. Default value `{ type: "url", href: "#" }`.
- Default images are `placehold.co` URLs ending in `.png`.
- No `Math.random()` (or anything else) that can cause a hydration mismatch.
- Interfaces are simple: no `Omit`, `NonNullable`, or other utility-type notation.
- A component over ~100 lines with sub-components goes in its folder with the primary component and `Props` in `index.tsx`.
- Never print or commit secrets (`PRIVATE_KEY` etc.). Do not commit unless the user asks.
- Seeding writes to the user's Builder.io space: confirm with the user immediately before running it.

## Review Focus

- Builder passes `""` for unset inputs, bypassing JS default params: every optional string/image/link prop must coalesce with `||` (a blank image never reaches `next/image`).
- Empty repeatable lists (no stats, no checklist bullets, no table rows): the component renders nothing broken, no empty wrapper or console error.
- Narrow phone width (~375px): grids stack to one column, the comparison table scrolls inside its own container, no horizontal page scroll.
- `FeatureRow` with `reverse` and no number badge (client portal) still lays out correctly and keeps the image full height.
- Link inputs holding legacy plain strings or `{type:"model"}` links resolve through `resolveLinkHref` and do not render as `undefined`.

---

## File Structure

| Path (under `packages/components/components/`) | Responsibility |
|---|---|
| `ui/Stat/` | One statistic: serif number + label |
| `ui/Step/` | One timeline step: numbered square, title, body |
| `ui/MockSelectForm/` | Select fields, optional add-on checkboxes, submit button, canned result |
| `ui/ComparisonTable/` | Two-column comparison with a highlighted column |
| `cta/FeatureRow/` | Image + eyebrow, heading, copy, checklist, link, optional number badge and children slot |
| `cta/DestinationCard/` | Photo card with two pills, country, price, Apply button |
| `cta/ArticleCard/` | Photo, tag chip, title, excerpt, date, Read More link |
| `navigation/UtilityBar/` | Right-aligned dark strip above the header (client portal link) |

Also modified: `registry/{ui,cta,navigation}.ts`, `registration/insert-menus.ts`, `index.ts`, `apps/cibtvisas/styles/themes/*.css`, `apps/cibtvisas/app/layout.tsx`, `apps/cibtvisas/config/colors.ts`, `packages/components/tailwind-theme.json` (only if a token is shared), `scripts/seed-builder.mjs`.

---

### Task 1: CIBTvisas theme, palette and serif font

**Files:**
- Modify: `apps/cibtvisas/styles/globals.css`, `apps/cibtvisas/styles/themes/{light,dark,accent}.css`, `apps/cibtvisas/config/colors.ts`, `apps/cibtvisas/app/layout.tsx`, `apps/cibtvisas/tailwind.config.js`
- Read first: `docs/DESIGN_PATTERNS.md` (theming section), `packages/components/tailwind-theme.json`

**Interfaces:**
- Produces: CSS variables `--cibt-navy`, `--cibt-cream`, `--cibt-crimson`, `--cibt-teal`, `--cibt-green`, `--cibt-amber`; font variable `--font-serif`; Tailwind classes `font-serif`, `bg-cibt-navy`, `bg-cibt-cream`, `text-cibt-crimson`, etc. Existing `--theme-*` variables are remapped so `light` = white/cream, `dark` = navy, buttons = crimson. Later tasks use these classes and variables only; no literal hex values in components.

- [ ] **Step 1:** Define the six brand colors as variables in `globals.css` (judged from screenshots: deep teal-navy, cream, crimson, teal-blue, green, amber) and expose them as Tailwind colors in `tailwind.config.js`.
- [ ] **Step 2:** Remap `--theme-bg/-text/-heading/-btn-bg/-btn-hover-bg` in each theme file: light on white, `accent` on cream, `dark` on navy, buttons crimson.
- [ ] **Step 3:** Load a serif heading face (e.g. `Source_Serif_4` via `next/font/google`) in `layout.tsx` as `--font-serif`; keep body font humanist sans. Replace the Chameleon `themeColor` with the navy.
- [ ] **Step 4:** Update `Headline` heading styling only through the theme CSS (`font-family: var(--font-serif)` on `.theme-heading` or the existing heading hook); do not edit `Headline/index.tsx`.
- [ ] **Step 5:** Run `pnpm build` and `pnpm lint`. Expected: both pass.

---

### Task 2: `Stat` and `Step` (ui)

**Files:**
- Create: `ui/Stat/{index.tsx,Stat.builder.registration.tsx,Stat.stories.tsx}`, `ui/Step/{index.tsx,Step.builder.registration.tsx,Step.stories.tsx}`
- Modify: `registry/ui.ts`, `registration/insert-menus.ts` (ui group), `packages/components/index.ts`

**Interfaces:**
- Produces:
  - `export interface StatProps extends Themeable { value: string; label: string }` → registered as `Stat`, defaults `"10M+"` / `"Applications processed"`.
  - `export interface StepProps extends Themeable { number: number; title: string; body: string; isLast?: boolean }` → registered as `Step`; the navy rounded number square, with a connecting line below unless `isLast`.

- [ ] **Step 1:** Create `Stat`: serif value (large), small label beneath, centered; render nothing if both are blank. Register with `themeableInputs`, `value`, `label` string inputs.
- [ ] **Step 2:** Create `Step`: navy rounded square holding `number`, title (semibold), body (muted); vertical connector line absolutely positioned and hidden when `isLast`. Register with `number` (number), `title`, `body` (longText), `isLast` (boolean).
- [ ] **Step 3:** Write both stories (Default, plus `Step` as the last item). Imports from `./index` only.
- [ ] **Step 4:** Add `...stat`, `...step` to `registry/ui.ts`; add `{ name: "Stat" }`, `{ name: "Step" }` to the ui insert menu; export both folders in `index.ts`.
- [ ] **Step 5:** Run `pnpm build`, `pnpm lint`. Expected: pass.

---

### Task 3: `MockSelectForm` (ui)

**Files:**
- Create: `ui/MockSelectForm/{index.tsx,MockSelectForm.builder.registration.tsx,MockSelectForm.stories.tsx}`, plus `ui/MockSelectForm/ResultPanel.tsx` if `index.tsx` passes ~100 lines
- Modify: `registry/ui.ts`, insert-menus (ui), `index.ts`

**Interfaces:**
- Produces:
  - `export interface MockSelectField { label: string; placeholder: string; options: string }` (`options` is a comma-separated string, parsed in the component).
  - `export interface MockAddOn { label: string }`.
  - `export interface MockSelectFormProps extends Themeable { title?: string; fields: MockSelectField[]; addOns?: MockAddOn[]; buttonLabel: string; buttonOutlined?: boolean; resultText: string; layout?: "card" | "inline" }`.
  - Registered as `MockSelectForm`. Hero seed: 4 fields, button "Check Requirements", `layout: "card"`. Estimator seed: 3 fields + 3 add-ons, button "Get Estimate", `buttonOutlined: true`, `layout: "inline"`.

- [ ] **Step 1:** Implement with client state. Component is `"use client"`. Clicking the button shows `resultText` in an `aria-live="polite"` region; `preventDefault` so nothing submits; all selects `required`-styled with the red asterisk shown in the label.
- [ ] **Step 2:** Add-ons render as labelled checkboxes under an "ADD-ONS:" caption, only when `addOns` has entries.
- [ ] **Step 3:** Registration: `fields` and `addOns` are `type: "list"` with sub-fields; defaults match the hero seed. `resultText` default: "Demo only: in production this shows your country-specific requirements."
- [ ] **Step 4:** Stories: `HeroCard`, `Estimator`, `EmptyFields` (no fields → just the button, no crash).
- [ ] **Step 5:** Wire barrel, insert menu, export. Run `pnpm build`, `pnpm lint`. Expected: pass.

---

### Task 4: `ComparisonTable` (ui)

**Files:**
- Create: `ui/ComparisonTable/{index.tsx,ComparisonTable.builder.registration.tsx,ComparisonTable.stories.tsx}`
- Modify: barrel, insert-menus, `index.ts`

**Interfaces:**
- Produces:
  - `export interface ComparisonRow { label: string; otherValue: string; ourValue: string }` — values `"yes"` / `"no"` render ✓ / ✕ icons; any other text renders as amber text.
  - `export interface ComparisonTableProps extends Themeable { otherHeading: string; ourHeading: string; rows: ComparisonRow[] }`. Registered as `ComparisonTable`; the second column is highlighted with a green top rule and green check circles.

- [ ] **Step 1:** Implement with a semantic `<table>` inside an `overflow-x-auto` wrapper; headings in `<th scope="col">`. Icons are inline SVG with `aria-label` ("Yes"/"No").
- [ ] **Step 2:** Registration with `rows` list; seed the six rows from the wireframe (document review ✕/✓; appointment ✕/✓; "You figure it out"/✓; "Pick up in person"/✓; "No"/✓; "Fees vary"/✓).
- [ ] **Step 3:** Stories: `Default`, `NoRows` (renders headers only, no crash).
- [ ] **Step 4:** Wire barrel, insert menu, export. Run `pnpm build`, `pnpm lint`. Expected: pass.

---

### Task 5: `FeatureRow` (cta)

**Files:**
- Create: `cta/FeatureRow/{index.tsx,FeatureRow.builder.registration.tsx,FeatureRow.stories.tsx}`, `cta/FeatureRow/Checklist.tsx`
- Modify: `registry/cta.ts`, insert-menus (cta), `index.ts`

**Interfaces:**
- Consumes: `Button` (`../../ui/Button`), `resolveLinkHref`, `ThemeProvider`.
- Produces: `export interface FeatureRowProps extends Themeable { eyebrow?: string; heading: string; body: string; checklist?: ChecklistItem[]; linkLabel?: string; link?: LinkValue; image: string; imageAlt?: string; reverse?: boolean; badgeNumber?: string; badgeColor?: "crimson" | "navy"; fullHeightImage?: boolean; children?: React.ReactNode }` and `export interface ChecklistItem { text: string }`. Registered as `FeatureRow` with `canHaveChildren: true` (children render under the checklist, used for the portal email form).

- [ ] **Step 1:** Implement a two-column grid (stacks below `md`); `reverse` swaps sides; the crimson dash eyebrow; heading via `Headline`; image via `next/image` with `fill` and the `||` coalescing fallback to a placehold.co `.png`; corner badge only when `badgeNumber` is set.
- [ ] **Step 2:** `Checklist.tsx`: green check circle + text per item; renders nothing when empty.
- [ ] **Step 3:** Link renders as a crimson text link "label →" using `resolveLinkHref(link, "#")`; omitted when no label.
- [ ] **Step 4:** Registration: `link` is `type: "CMSLink"` with default `{ type: "url", href: "#" }`; `image` is `type: "file"` (placehold.co `.png` default); `children` input `type: "uiBlocks"` hidden, as `Banner100`'s `content`.
- [ ] **Step 5:** Stories: `Default`, `Reversed`, `PortalNoBadge` (with a child), `NoChecklist`.
- [ ] **Step 6:** Wire barrel, insert menu, export. Run `pnpm build`, `pnpm lint`. Expected: pass.

---

### Task 6: `DestinationCard` and `ArticleCard` (cta)

**Files:**
- Create: `cta/DestinationCard/{index.tsx,DestinationCard.builder.registration.tsx,DestinationCard.stories.tsx}`, `cta/ArticleCard/{index.tsx,ArticleCard.builder.registration.tsx,ArticleCard.stories.tsx}`
- Modify: `registry/cta.ts`, insert-menus (cta), `index.ts`

**Interfaces:**
- Produces:
  - `export interface DestinationCardProps extends Themeable { country: string; fromPrice: string; image: string; pillLeft: string; pillRight: string; buttonLabel?: string; link?: LinkValue }` → `DestinationCard`. Seeds: India $242, China $515, United Kingdom $60, Saudi Arabia $319, Brazil $288, Vietnam $223; `pillLeft` "eVisa available", `pillRight` "8+ days".
  - `export interface ArticleCardProps extends Themeable { tag: string; title: string; excerpt: string; date: string; image: string; link?: LinkValue }` → `ArticleCard`. Date is a plain string (no `Date` formatting at render, avoiding timezone hydration drift).

- [ ] **Step 1:** `DestinationCard`: photo background with dark gradient overlay for legibility, white pill and dark pill at top, serif country name, "From $X", white "Apply Now →" button via `resolveLinkHref`. Pills do not wrap (`whitespace-nowrap`), fixing the UK-card slip in the screenshots.
- [ ] **Step 2:** `ArticleCard`: photo, tag chip, serif title, excerpt, date, "Read More →" link.
- [ ] **Step 3:** Registrations with CMSLink inputs and placehold.co `.png` defaults; both include `withImage()`.
- [ ] **Step 4:** Stories: one `Default` each, and `LongTitle` for `ArticleCard` (title wraps cleanly).
- [ ] **Step 5:** Wire barrels, insert menu, exports. Run `pnpm build`, `pnpm lint`. Expected: pass.

---

### Task 7: `UtilityBar` (navigation)

**Files:**
- Create: `navigation/UtilityBar/{index.tsx,UtilityBar.builder.registration.tsx,UtilityBar.stories.tsx}`
- Modify: `registry/navigation.ts`, insert-menus (navigation), `index.ts`

**Interfaces:**
- Produces: `export interface UtilityBarProps extends Themeable { label: string; link?: LinkValue }` → `UtilityBar`: right-aligned dark strip with a lock icon and "Access Your Client Portal ▾". The existing `Header` has no utility strip, so this sits above it inside the header symbol (resolved by `SiteHeader`); `Header` is not modified.

- [ ] **Step 1:** Implement a full-width navy strip, content right-aligned in the same `max-w-[1200px]` container as `Header`; lock icon is inline SVG.
- [ ] **Step 2:** Register with `label` default "Access Your Client Portal" and a CMSLink `link`; story `Default`.
- [ ] **Step 3:** Wire barrel, insert menu, export. Run `pnpm build`, `pnpm lint`. Expected: pass.
- [ ] **Step 4:** Confirm `Header` nav items (Visas, Passports, Document Services, For Business, Travel Resources, Why CIBT, Order Status) and a teal "Sign In" button can be expressed with the Builder `navigation` model plus the existing `Header` props. If the Sign In button cannot be expressed, add an optional `ctaLabel`/`ctaLink` pair to `Header` (touching `Header/index.tsx` and its registration only) and add a story.

---

### Task 8: Seed the home page blocks

**Files:**
- Modify: `scripts/seed-builder.mjs` (`HOME_PAGE_BLOCKS` near line 542; `ensureHomePage()` near line 1254), header symbol seed if it is defined there (`ensureSymbol` near line 1112)

**Interfaces:**
- Consumes: component names and prop names from Tasks 2–7 exactly as defined; `urlLink(href)` returns `{ type: "url", href }`.
- Produces: a home page whose blocks, in order, are: `Banner100` (hero, children `Headline` + `MockSelectForm` card) → stats `Columns` with five `Stat` → services (`Headline` + four `FeatureRow`) → destinations (navy band: `Headline`, six `DestinationCard`, `Button` "View all Countries") → estimator (`Headline` + `MockSelectForm` inline) → steps (`Columns`: `Headline`, five `Step`) → why (navy band: `Columns`: `Headline` + phone, `ComparisonTable`) → portal (`FeatureRow` no badge, email `MockSelectForm`/input child, "Request a Consultation →") → articles (`Headline`, three `ArticleCard`, outlined `Button` "Browse all Guides & Updates"). Header symbol: `UtilityBar` + `Header`; footer symbol: the existing `Footer` with the wireframe's columns.

- [ ] **Step 1:** Replace `HOME_PAGE_BLOCKS` with the CIBTvisas blocks using the exact copy from the wireframe (headlines, bullets, prices, steps, article titles and dates). Every link uses `urlLink(...)`; every image is a placehold.co `.png` URL.
- [ ] **Step 2:** Run `node --check scripts/seed-builder.mjs`. Expected: no syntax errors.
- [ ] **Step 3:** **Ask the user for confirmation** that the seed may write to their Builder space (it PATCHes the existing home "page" entry), then run `pnpm --filter cibtvisas init:builder`. Expected: the script logs the home page as updated; no secret is printed.

---

### Task 9: Verification and visual check

**Files:** none (verification only; fixes go to the owning task's files)

- [ ] **Step 1:** Run `pnpm build`, `pnpm lint`, `pnpm build:storybook`. Expected: all green.
- [ ] **Step 2:** Run `pnpm dev:cibtvisas`; open `http://localhost:3000` in the browser tool; take a full-page screenshot at 1440px and at 390px.
- [ ] **Step 3:** Compare to the approved wireframe section by section (11 sections, order as listed in the spec). Check: no horizontal scroll at 390px, no hydration warnings in the console, mock forms show their canned result on click, comparison table scrolls inside its container.
- [ ] **Step 4:** Fix any mismatch in the owning component; re-run Step 1 after each fix.
- [ ] **Step 5:** Report status to the user, including that Figma tokens were judged by eye and can be reconciled if edit access is granted.

---

## Self-Review

- **Spec coverage:** header (T7), hero + estimator forms (T3, T8), stats (T2), services (T5), destinations (T6), steps (T2), why-choose (T4), portal (T5), articles (T6), footer (T8, existing `Footer`), theme (T1), verification (T9). No gaps.
- **Type consistency:** prop names in T8 match T2–T7 definitions; `LinkValue` and `resolveLinkHref` are used identically everywhere.
- **Proportion:** the plan states interfaces and values rather than component bodies.
- **Open items (my calls, flagged):** estimator add-on labels are my placeholder wording (the screenshot repeats one line); `UtilityBar` is a new component rather than extending `Header`; the serif face is a guess pending Figma access.
