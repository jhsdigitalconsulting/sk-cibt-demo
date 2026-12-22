#!/usr/bin/env node
// WCAG 2.2 AA contrast check for the CIBTvisas color system.
//
//   pnpm check:colors
//
// Resolves every theme's --theme-* variables (apps/cibtvisas/styles/themes/*.css)
// down to hex through the semantic roles and primitives in
// packages/components/tailwind-theme.json, then checks the text / background
// pairings each theme produces (4.5:1 for text, 3:1 for non-text UI), plus the
// verified pairings from the Figma Color System frame. Exits 1 on any failure.
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const tokens = JSON.parse(
  readFileSync(join(root, "packages/components/tailwind-theme.json"), "utf8")
);
const themesDir = join(root, "apps/cibtvisas/styles/themes");

// --- token resolution -------------------------------------------------------
const primitives = {};
for (const group of ["brand", "neutral", "status"]) {
  for (const [name, hex] of Object.entries(tokens.colors[group])) {
    primitives[`${group}-${name}`] = hex;
  }
}
const roleHex = (role) => primitives[tokens.colorRoles[role]];

// `--color-text-primary` -> hex, or null when it is not a color token
function colorVarToHex(name) {
  const key = name.replace(/^--color-/, "");
  if (tokens.colorRoles[key]) return roleHex(key);
  return primitives[key] ?? null;
}

// --- WCAG math --------------------------------------------------------------
const channel = (v) => {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const luminance = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return (
    0.2126 * channel((n >> 16) & 255) +
    0.7152 * channel((n >> 8) & 255) +
    0.0722 * channel(n & 255)
  );
};
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// --- theme parsing ----------------------------------------------------------
const rootVars = {};
const rootCss = readFileSync(
  join(root, "apps/cibtvisas/styles/globals.css"),
  "utf8"
);
for (const [, k, v] of rootCss.matchAll(/(--theme-[\w-]+):\s*([^;]+);/g)) {
  if (!(k in rootVars)) rootVars[k] = v.trim();
}

function parseTheme(file) {
  const css = readFileSync(join(themesDir, file), "utf8");
  const vars = { ...rootVars };
  const block = css.match(/\{([^}]*)\}/)?.[1] ?? "";
  for (const [, k, v] of block.matchAll(/(--theme-[\w-]+):\s*([^;]+);/g)) {
    vars[k] = v.trim();
  }
  return vars;
}

// Resolve a --theme-* variable to hex. color-mix() washes (transparent themes)
// resolve to their base color; the backdrop is assumed per theme below.
function resolve(vars, name, depth = 0) {
  const value = vars[name];
  if (!value || depth > 5) return null;
  const mix = value.match(/color-mix\(in srgb,\s*var\((--[\w-]+)\)/);
  const ref = (mix ?? value.match(/var\((--[\w-]+)\)/))?.[1];
  if (!ref) return /^#[0-9a-f]{6}$/i.test(value) ? value : null;
  return ref.startsWith("--theme-")
    ? resolve(vars, ref, depth + 1)
    : colorVarToHex(ref);
}

// Themes whose --theme-bg is a translucent wash: contrast is measured against
// the page behind it, which we assume is white (light) or near-black (dark).
const BACKDROP = {
  "transparent-light": roleHex("surface-page"),
  "transparent-dark": roleHex("surface-inverse-deep"),
};
// Themes painted with a gradient: check against both stops.
const GRADIENT_STOPS = {
  gradient: [primitives["brand-crimson"], primitives["brand-crimson-deep"]],
};

const TEXT = 4.5;
const UI = 3;

const failures = [];
let checked = 0;

function check(label, fg, bg, min) {
  checked += 1;
  if (!fg || !bg) {
    failures.push(`${label}: could not resolve (${fg} on ${bg})`);
    return;
  }
  const r = ratio(fg, bg);
  const ok = r >= min;
  console.log(
    `${ok ? "PASS" : "FAIL"}  ${r.toFixed(2).padStart(5)}:1  (min ${min})  ${label}`
  );
  if (!ok) failures.push(`${label}: ${r.toFixed(2)}:1 < ${min}:1`);
}

for (const file of readdirSync(themesDir).filter((f) => f.endsWith(".css"))) {
  const theme = file.replace(".css", "");
  const vars = parseTheme(file);
  const hex = (n) => resolve(vars, n);
  const bgs = GRADIENT_STOPS[theme] ?? [BACKDROP[theme] ?? hex("--theme-bg")];
  console.log(`\n# ${theme}`);

  for (const bg of bgs) {
    const at = bgs.length > 1 ? ` on ${bg}` : "";
    const t = (n, min = TEXT) =>
      check(`${theme}: ${n}${at}`, hex(`--theme-${n}`), bg, min);
    t("text");
    t("heading");
    t("heading-alt");
    t("text-muted");
    t("link");
    t("link-hover");
    t("btn-outlined-text");
    t("btn-outlined-border", UI);
    t("focus", UI);
    t("btn-bg", UI);
  }
  check(`${theme}: text-alt on bg-alt`, hex("--theme-text-alt"), hex("--theme-bg-alt"), TEXT);
  check(`${theme}: btn-text on btn-bg`, hex("--theme-btn-text"), hex("--theme-btn-bg"), TEXT);
  check(`${theme}: btn-hover-text on btn-hover-bg`, hex("--theme-btn-hover-text"), hex("--theme-btn-hover-bg"), TEXT);
  check(`${theme}: btn-outlined-hover-text on btn-outlined-hover-bg`, hex("--theme-btn-outlined-hover-text"), hex("--theme-btn-outlined-hover-bg"), TEXT);
}

// Verified pairings from the Figma "Accessibility - verified pairings" section.
console.log("\n# design-system pairings");
const role = (r) => roleHex(r);
const pairs = [
  ["text-primary", "surface-page"],
  ["text-secondary", "surface-page"],
  ["text-muted", "surface-page"],
  ["text-link", "surface-page"],
  ["text-brand", "surface-page"],
  ["text-primary", "surface-raised"],
  ["text-primary", "surface-sunken"],
  ["text-primary", "surface-accent-subtle"],
  ["text-inverse", "surface-inverse"],
  ["text-inverse-muted", "surface-inverse"],
  ["text-inverse", "surface-brand"],
  ["action-primary-text", "action-primary-bg"],
  ["action-primary-text", "action-primary-bg-hover"],
  ["action-secondary-text", "action-secondary-bg"],
  ["action-secondary-text", "action-secondary-bg-hover"],
  ["feedback-success-text", "feedback-success-bg"],
  ["feedback-warning-text", "feedback-warning-bg"],
  ["feedback-error-text", "feedback-error-bg"],
  ["feedback-info-text", "feedback-info-bg"],
  ["feedback-success-text", "surface-page"],
  ["feedback-warning-text", "surface-page"],
  ["feedback-error-text", "surface-page"],
  ["feedback-info-text", "surface-page"],
];
for (const [fg, bg] of pairs) check(`${fg} on ${bg}`, role(fg), role(bg), TEXT);
check("border-interactive on surface-page (WCAG 1.4.11)", role("border-interactive"), role("surface-page"), UI);
check("border-focus on surface-page (WCAG 1.4.11)", role("border-focus"), role("surface-page"), UI);

console.log(`\n${checked} pairings checked, ${failures.length} failed.`);
if (failures.length) {
  console.error("\n" + failures.join("\n"));
  process.exit(1);
}
