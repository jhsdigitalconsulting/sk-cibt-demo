import { FC } from "react";
import Link from "next/link";
import { resolveLinkHref } from "../../../utils/links";
import { FooterLink } from "./FooterLinkGroup";

interface FooterBottomBarProps {
  copyright: string;
  legalLinks?: FooterLink[];
}

const FooterBottomBar: FC<FooterBottomBarProps> = ({ copyright, legalLinks }) => {
  const links = legalLinks || [];
  return (
    <div className="mt-10 flex flex-col gap-3 border-t border-neutral-white/15 pt-6 text-xs text-theme-text lg:flex-row lg:items-center lg:justify-between">
      <p className="m-0 opacity-80">{copyright}</p>
      {links.length > 0 && (
        <ul style={{ listStyle: "none" }} className="m-0 flex flex-wrap items-center gap-x-2 gap-y-1 p-0 opacity-80">
          {links.map((item, i) => (
            <li key={`${item.text}-${i}`} className="mb-0 flex list-none items-center gap-2">
              {i > 0 && <span aria-hidden="true">·</span>}
              <Link href={resolveLinkHref(item.link, "#")} className="text-theme-text hover:underline">
                {item.text}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default FooterBottomBar;
