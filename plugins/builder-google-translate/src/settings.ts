import appState from "@builder.io/app-context";
import pkg from "../package.json";

/** Plugin id registered with Builder. Settings are stored under this key. */
export const PLUGIN_ID = pkg.name;

/** Id used by the upstream (hosted) plugin; checked as a fallback for migrated settings. */
const LEGACY_PLUGIN_ID = "@builder.io/plugin-google-translate";

/* eslint-disable @typescript-eslint/no-explicit-any */

/** Read a key from either a MobX map or a plain object. */
function read(source: any, key: string): any {
  if (!source) return undefined;
  if (typeof source.get === "function") return source.get(key);
  return source[key];
}

/** Convert a MobX observable (or plain value) to plain JSON. */
function plain(value: any): any {
  return value && typeof value.toJSON === "function" ? value.toJSON() : value;
}

/** The organization the editor is currently working in. */
export function getOrganization(): any {
  const user = (appState as any)?.user;
  const current = user?.organization;
  if (current?.value) return current;

  const orgs = user?.organizations;
  const match = orgs?.find?.(
    (org: any) => org?.value?.id === user?.currentOrganization
  );
  return match || current;
}

/**
 * Resolve the Google Translation API key from the plugin settings.
 * Tries this plugin's id first, then the upstream id.
 */
export function getApiKey(): string {
  const plugins = getOrganization()?.value?.settings?.plugins;
  for (const id of [PLUGIN_ID, LEGACY_PLUGIN_ID]) {
    const settings = plain(read(plugins, id));
    const apiKey = settings?.apiKey;
    if (typeof apiKey === "string" && apiKey.trim()) return apiKey.trim();
  }
  return "";
}

/** Locales enabled on the organization (the `locale` targeting attribute). */
export function getLocales(): string[] {
  const org = plain(getOrganization());
  const locales = org?.value?.customTargetingAttributes?.locale?.enum;
  return Array.isArray(locales) ? locales : [];
}
