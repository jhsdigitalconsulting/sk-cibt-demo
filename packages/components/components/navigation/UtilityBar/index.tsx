import { FC } from "react";
import { LinkValue } from "@repo/types";
import { resolveLinkHref, shouldOpenInNewTab } from "../../../utils/links";

export interface UtilityBarProps {
  label: string;
  link?: LinkValue;
}

const UtilityBar: FC<UtilityBarProps> = ({ label, link }) => {
  if (!label) return null;
  const href = resolveLinkHref(link);
  const newTab = shouldOpenInNewTab(link) ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return (
    <div className="w-full bg-surface-inverse text-text-inverse text-xs">
      <div className="page-container py-2 flex justify-end">
        <a href={href} {...newTab} className="inline-flex items-center gap-2 hover:underline">
          <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 1 1 6 0v3H9z" />
          </svg>
          {label}
        </a>
      </div>
    </div>
  );
};

export { UtilityBar };
export default UtilityBar;
