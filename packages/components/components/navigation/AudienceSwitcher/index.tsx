"use client";

import { FC, useEffect, useState } from "react";
import { setClientUserAttributes } from "@builder.io/sdk-react";

export interface AudienceSwitcherProps {
  label?: string;
  businessLabel?: string;
  personalLabel?: string;
  allLabel?: string;
}

type Audience = "" | "business" | "personal";

const COOKIE_NAME = "builder.userAttributes";

function readAudience(): Audience {
  try {
    const match = document.cookie
      .split("; ")
      .find((c) => c.startsWith(`${COOKIE_NAME}=`));
    if (!match) return "";
    const attrs = JSON.parse(decodeURIComponent(match.slice(COOKIE_NAME.length + 1)));
    return attrs.audience === "business" || attrs.audience === "personal" ? attrs.audience : "";
  } catch {
    return "";
  }
}

// Lets a visitor (or demo presenter) pick an audience segment. The value is
// written to the `audience` Builder targeting attribute, which Personalization
// Containers evaluate in the browser, so the page re-renders without a reload.
const AudienceSwitcher: FC<AudienceSwitcherProps> = ({
  label = "I'm browsing as:",
  businessLabel = "Business",
  personalLabel = "Personal",
  allLabel = "Everyone",
}) => {
  const [audience, setAudience] = useState<Audience>("");

  useEffect(() => {
    setAudience(readAudience());
  }, []);

  const choose = (next: Audience) => {
    setAudience(next);
    // The SDK persists to the `builder.userAttributes` cookie and notifies
    // mounted Personalization Containers.
    setClientUserAttributes({ audience: next || undefined });
  };

  const options: { value: Audience; text: string }[] = [
    { value: "", text: allLabel },
    { value: "business", text: businessLabel },
    { value: "personal", text: personalLabel },
  ];

  return (
    <div className="w-full bg-cibt-navy text-white text-xs">
      <div className="max-w-[1200px] mx-auto px-4 py-2 flex items-center justify-end gap-3">
        <span id="audience-switcher-label">{label}</span>
        <div role="group" aria-labelledby="audience-switcher-label" className="inline-flex rounded overflow-hidden border border-white/40">
          {options.map((o) => (
            <button
              key={o.value || "all"}
              type="button"
              aria-pressed={audience === o.value}
              onClick={() => choose(o.value)}
              className={`px-3 py-1 ${audience === o.value ? "bg-white text-cibt-navy font-semibold" : "hover:bg-white/20"}`}
            >
              {o.text}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export { AudienceSwitcher };
export default AudienceSwitcher;
