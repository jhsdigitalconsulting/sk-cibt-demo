import { FC } from "react";
import tailwindTheme from "../../../tailwind-theme.json";

// Color System section of the Design Kit Overview. Everything shown here is
// read from tailwind-theme.json (primitives in `colors`, aliases in
// `colorRoles`), so the page can never drift from the tokens.

interface Swatch {
  name: string;
  cssVar: string;
  hex: string;
  alias?: string;
}

const PRIMITIVE_GROUPS: { title: string; group: "brand" | "neutral" | "status" }[] = [
  { title: "Primitives — Brand", group: "brand" },
  { title: "Primitives — Neutral", group: "neutral" },
  { title: "Primitives — Status", group: "status" },
];

const ROLE_GROUPS = [
  { title: "Semantic — Text", prefix: "text" },
  { title: "Semantic — Surface", prefix: "surface" },
  { title: "Semantic — Border", prefix: "border" },
  { title: "Semantic — Action", prefix: "action" },
  { title: "Semantic — Feedback", prefix: "feedback" },
];

// Pairings from the "Accessibility — verified pairings" frame. `pnpm check:colors`
// asserts the same list in CI-friendly form.
const PAIRINGS = [
  { fg: "text-primary", bg: "surface-page", sample: "Your visa, handled" },
  { fg: "text-muted", bg: "surface-page", sample: "Updated 2 minutes ago" },
  { fg: "text-link", bg: "surface-page", sample: "View requirements" },
  { fg: "text-brand", bg: "surface-page", sample: "Expedited service" },
  { fg: "text-inverse", bg: "surface-inverse", sample: "Corporate solutions" },
  { fg: "text-inverse-muted", bg: "surface-inverse", sample: "Offices in 60+ countries" },
  { fg: "action-primary-text", bg: "action-primary-bg", sample: "Start My Application" },
  { fg: "action-secondary-text", bg: "action-secondary-bg", sample: "Check Requirements" },
  { fg: "feedback-success-text", bg: "feedback-success-bg", sample: "Application submitted" },
  { fg: "feedback-warning-text", bg: "feedback-warning-bg", sample: "Passport expires soon" },
  { fg: "feedback-error-text", bg: "feedback-error-bg", sample: "Photo does not meet specs" },
  { fg: "feedback-info-text", bg: "feedback-info-bg", sample: "Processing takes 7–10 days" },
];

const primitiveHex: Record<string, string> = {};
for (const group of ["brand", "neutral", "status"] as const) {
  for (const [shade, hex] of Object.entries(tailwindTheme.colors[group])) {
    primitiveHex[`${group}-${shade}`] = hex;
  }
}
const roleAlias: Record<string, string> = tailwindTheme.colorRoles;
const roleHex = (role: string) => primitiveHex[roleAlias[role]];

const channel = (v: number) => {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const luminance = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return (
    0.2126 * channel((n >> 16) & 255) +
    0.7152 * channel((n >> 8) & 255) +
    0.0722 * channel(n & 255)
  );
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const level = (ratio: number) =>
  ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : "below AA";

// Label text on a swatch: white or near-black, whichever reads better.
const labelClass = (hex: string) =>
  contrast(hex, primitiveHex["neutral-white"]) >=
  contrast(hex, primitiveHex["neutral-900"])
    ? "text-text-inverse"
    : "text-text-primary";

const SwatchCard: FC<{ swatch: Swatch }> = ({ swatch }) => {
  const vsWhite = contrast(swatch.hex, primitiveHex["neutral-white"]);
  return (
    <div>
      <div
        className="mb-2 flex h-16 items-end rounded-md border border-border-subtle p-2"
        style={{ backgroundColor: `var(${swatch.cssVar})` }}
      >
        <span className={`text-caption font-semibold ${labelClass(swatch.hex)}`}>
          {vsWhite.toFixed(2)}:1 · {level(vsWhite)}
        </span>
      </div>
      <div className="text-label-md text-theme-text">{swatch.name}</div>
      <div className="font-mono text-mono-meta text-theme-text-muted">
        {swatch.alias ? `→ ${swatch.alias.replace("-", "/")}` : swatch.hex}
      </div>
    </div>
  );
};

const SwatchGrid: FC<{ title: string; swatches: Swatch[] }> = ({ title, swatches }) => (
  <div className="mb-8">
    <h3 className="mb-4 text-theme-heading">{title}</h3>
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
      {swatches.map((swatch) => (
        <SwatchCard key={swatch.name} swatch={swatch} />
      ))}
    </div>
  </div>
);

export const ColorSystem: FC = () => (
  <section className="mb-12">
    <h2 className="mb-2 text-theme-heading">Color System</h2>
    <p className="mb-8 text-theme-text-muted">
      Primitives are the raw values; semantic roles give each one a job and are
      what components and themes reference. Ratios are against white.
    </p>

    {PRIMITIVE_GROUPS.map(({ title, group }) => (
      <SwatchGrid
        key={group}
        title={title}
        swatches={Object.entries(tailwindTheme.colors[group]).map(([shade, hex]) => ({
          name: `${group}/${shade}`,
          cssVar: `--color-${group}-${shade}`,
          hex,
        }))}
      />
    ))}

    {ROLE_GROUPS.map(({ title, prefix }) => (
      <SwatchGrid
        key={prefix}
        title={title}
        swatches={Object.keys(roleAlias)
          .filter((role) => role.startsWith(`${prefix}-`))
          .map((role) => ({
            name: role.replace("-", "/"),
            cssVar: `--color-${role}`,
            hex: roleHex(role),
            alias: roleAlias[role],
          }))}
      />
    ))}

    <h3 className="mb-4 text-theme-heading">Accessibility — verified pairings (WCAG 2.2 AA)</h3>
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {PAIRINGS.map(({ fg, bg, sample }) => {
        const ratio = contrast(roleHex(fg), roleHex(bg));
        return (
          <div key={`${fg}-${bg}`}>
            <div
              className="rounded-md border border-border-subtle px-4 py-3 text-body-lg"
              style={{
                color: `var(--color-${fg})`,
                backgroundColor: `var(--color-${bg})`,
              }}
            >
              {sample}
            </div>
            <div className="mt-1 font-mono text-mono-meta text-theme-text-muted">
              {fg.replace("-", "/")} on {bg.replace("-", "/")} — {ratio.toFixed(2)}:1 {level(ratio)}
            </div>
          </div>
        );
      })}
    </div>
  </section>
);

export default ColorSystem;
