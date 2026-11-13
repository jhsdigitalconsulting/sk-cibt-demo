import { FC } from "react";
import Link from "next/link";
import { LinkValue } from "@repo/types";
import { resolveLinkHref } from "../../../utils/links";

export interface FooterLink {
  text: string;
  link?: LinkValue;
}

export interface FooterLinkGroupData {
  heading: string;
  links?: FooterLink[];
}

interface FooterLinkGroupProps {
  group: FooterLinkGroupData;
}

const FooterLinkGroup: FC<FooterLinkGroupProps> = ({ group }) => {
  const links = group.links || [];
  return (
    <div>
      <h2 className="mb-4 font-serif text-xs font-semibold uppercase tracking-[0.15em] text-theme-text opacity-70">
        {group.heading}
      </h2>
      <ul style={{ listStyle: "none" }} className="m-0 flex flex-col gap-2 p-0 text-sm">
        {links.map((item, i) => (
          <li key={`${item.text}-${i}`} className="mb-0 list-none">
            <Link
              href={resolveLinkHref(item.link, "#")}
              className="text-theme-text hover:underline"
            >
              {item.text}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default FooterLinkGroup;
