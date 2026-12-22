"use client";

import { FC } from "react";
import { usePathname } from "next/navigation";
import {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  getLocaleFromPathname,
  localizePath,
  removeLocaleFromPathname,
} from "../../../utils/localeUtils";

export interface LanguageSwitcherProps {
  label?: string;
}

// Must match LOCALE_COOKIE in utils/middlewareUtils.ts.
const LOCALE_COOKIE = "preferred_language";
const ONE_YEAR = 31536000;

// Language only, in its own language, e.g. "es-US" -> "Español", "en-US" -> "English".
function localeName(locale: string): string {
  try {
    const name = new Intl.DisplayNames([locale], { type: "language" }).of(locale.split("-")[0]);
    return name ? name.charAt(0).toUpperCase() + name.slice(1) : locale;
  } catch {
    return locale;
  }
}

// Switches the site locale. Locales are path-prefixed (the default one lives
// at the root), so switching navigates to the same page under the new locale.
// The preference cookie is written first: without it, going back to the
// default locale at an unprefixed URL would be redirected to the cookie's
// previous locale by the proxy.
const LanguageSwitcher: FC<LanguageSwitcherProps> = ({ label = "Language" }) => {
  const pathname = usePathname() || "/";
  const current = getLocaleFromPathname(pathname) ?? DEFAULT_LOCALE;

  if (SUPPORTED_LOCALES.length < 2) return null;

  const choose = (next: string) => {
    if (next === current) return;
    document.cookie = `${LOCALE_COOKIE}=${next}; max-age=${ONE_YEAR}; path=/`;
    const target = localizePath(removeLocaleFromPathname(pathname), next);
    window.location.assign(`${target}${window.location.search}${window.location.hash}`);
  };

  return (
    <div className="w-full bg-surface-inverse text-text-inverse text-xs">
      <div className="page-container py-2 flex items-center justify-end gap-2">
        <label htmlFor="language-switcher">{label}</label>
        <select
          id="language-switcher"
          value={current}
          onChange={(e) => choose(e.target.value)}
          className="appearance-none bg-surface-page text-text-primary rounded pl-3 pr-8 py-1 bg-no-repeat cursor-pointer"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%231a3a4a' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\")",
            backgroundPosition: "right 0.75rem center",
          }}
        >
          {SUPPORTED_LOCALES.map((l) => (
            <option key={l} value={l}>
              {localeName(l)}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export { LanguageSwitcher };
export default LanguageSwitcher;
