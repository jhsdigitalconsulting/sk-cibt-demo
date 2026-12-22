import { FC } from "react";
import { contrast, level } from "./contrast";
import { SwatchGrid } from "./SwatchGrid";
import { colorGroups, roleAlias, roleHex } from "./tokens";

// Color System section of the design kit. Everything shown is read from
// tailwind-theme.json (primitives in `colors`, aliases in `colorRoles`), so the
// page can never drift from the tokens.

const PRIMITIVE_GROUPS = [
  { title: "Primitives — Brand", group: "brand" },
  { title: "Primitives — Neutral", group: "neutral" },
  { title: "Primitives — Status", group: "status" },
] as const;

const ROLE_GROUPS = [
  { title: "Semantic — Text", prefix: "text" },
  { title: "Semantic — Surface", prefix: "surface" },
  { title: "Semantic — Border", prefix: "border" },
  { title: "Semantic — Action", prefix: "action" },
  { title: "Semantic — Feedback", prefix: "feedback" },
];

// Pairings from the "Accessibility — verified pairings" frame.
// `pnpm check:colors` asserts the same list.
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
        swatches={Object.entries(colorGroups[group]).map(([shade, hex]) => ({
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

    <h3 className="mb-4 text-theme-heading">
      Accessibility — verified pairings (WCAG 2.2 AA)
    </h3>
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
