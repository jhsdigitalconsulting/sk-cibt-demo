"use client";

import Image from "next/image";
import Link from "next/link";
import { getNavItems } from "../../../utils/navigation";
import { LinkValue, ModelReference, Navigation, SocialNetwork, Themeable } from "@repo/types";
import { resolveLinkHref } from "../../../utils/links";
import { socialNetworkIconStyles, SocialNetworkName } from "@repo/types/social";
import { useSiteContext } from "../../../contexts/SiteContextProvider";
import FooterLinkGroup, { FooterLink, FooterLinkGroupData } from "./FooterLinkGroup";
import FooterBottomBar from "./FooterBottomBar";

interface FooterProps extends Themeable {
  logo?: string;
  navigation?: ModelReference;
  socialNetworks?: SocialNetwork[];
  wordmarkPrimary?: string;
  wordmarkSecondary?: string;
  tagline?: string;
  phone?: string;
  languageLabel?: string;
  linkGroups?: FooterLinkGroupData[];
  clientsHeading?: string;
  clientsButtonLabel?: string;
  clientsButtonLink?: LinkValue;
  clientsCaption?: string;
  legalLinks?: FooterLink[];
}

const defaultNavAttributes = {
  ownerId: "",
  lastUpdateBy: null,
  createdDate: 0,
  id: "default",
  "@version": 1,
  name: "Default Footer Navigation",
  modelId: "navigation",
  published: "published",
  priority: 0,
  query: [],
  lastUpdated: 0,
  firstPublished: 0,
  testRatio: 0,
  createdBy: "",
  lastUpdatedBy: "",
};

const defaultFooterNav: Navigation = {
  data: {
    level1: [
      { text: "Terms of Service", href: "/terms" },
      { text: "Privacy Policy", href: "/privacy" },
      { text: "Contact Us", href: "/contact" },
    ],
  },
  ...defaultNavAttributes,
};

const Footer = ({
  inheritTheme = false,
  theme = "dark",
  navigation,
  socialNetworks,
  logo,
  wordmarkPrimary,
  wordmarkSecondary,
  tagline,
  phone,
  languageLabel,
  linkGroups,
  clientsHeading,
  clientsButtonLabel,
  clientsButtonLink,
  clientsCaption,
  legalLinks,
}: FooterProps) => {
  const { siteContext } = useSiteContext();

  // An unset logo binds to the Site context's logo, then a placeholder. The
  // Builder SDK passes "" for an unset input, so coalesce with `||`.
  const logoSrc =
    logo ||
    siteContext?.data?.logo ||
    "https://placehold.co/400x100.png?text=Logo";

  const socialNav = socialNetworks || siteContext?.data?.socialNetworks || [];

  // Get navigation items with fallback
  const navItems = getNavItems(navigation, defaultFooterNav);

  const orgName = siteContext?.data?.organization?.name || siteContext?.data?.siteName || "";
  const copyright = `© ${new Date().getFullYear()} ${orgName}. All rights reserved.`;

  // Multi-column layout: used when link groups are configured. Otherwise the
  // original centered logo + nav row renders (kept for other sites).
  if (linkGroups && linkGroups.length > 0) {
    const hasClients = Boolean(clientsHeading || clientsButtonLabel);
    return (
      <footer data-theme={theme} className="py-12 font-sans bg-theme-bg text-theme-text">
        <div className="mx-auto w-full max-w-[1200px] px-4">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_repeat(5,1fr)] lg:gap-8">
            <div className="flex flex-col gap-4">
              <Link href="/" className="block">
                {wordmarkPrimary || wordmarkSecondary ? (
                  <span className="font-serif text-4xl font-semibold leading-none">
                    <span className="text-cibt-crimson">{wordmarkPrimary}</span>
                    <span className="text-white">{wordmarkSecondary}</span>
                  </span>
                ) : (
                  <div className="relative h-[60px] w-40">
                    <Image
                      src={logoSrc}
                      alt={`${siteContext?.data?.siteName ?? ""} Logo`}
                      fill
                      sizes="160px"
                      style={{ objectFit: "contain", objectPosition: "left center" }}
                      priority={false}
                    />
                  </div>
                )}
              </Link>
              {tagline && <p className="m-0 max-w-[260px] text-sm opacity-90">{tagline}</p>}
              {phone && <p className="m-0 text-sm font-bold">{phone}</p>}
              {languageLabel && (
                <button
                  type="button"
                  className="inline-flex w-fit items-center gap-2 bg-transparent p-0 text-sm text-theme-text"
                >
                  <span aria-hidden="true">🇺🇸</span>
                  <span className="underline">{languageLabel}</span>
                  <span aria-hidden="true">⌄</span>
                </button>
              )}
            </div>
            {linkGroups.map((group, i) => (
              <FooterLinkGroup key={`${group.heading}-${i}`} group={group} />
            ))}
            {hasClients && (
              <div>
                {clientsHeading && (
                  <h2 className="mb-4 font-serif text-xs font-semibold uppercase tracking-[0.15em] opacity-70">
                    {clientsHeading}
                  </h2>
                )}
                {clientsButtonLabel && (
                  <Link
                    href={resolveLinkHref(clientsButtonLink, "#")}
                    className="inline-block rounded-lg bg-white px-4 py-3 text-center text-sm font-semibold text-cibt-navy hover:opacity-90"
                  >
                    {clientsButtonLabel}
                  </Link>
                )}
                {clientsCaption && <p className="mt-3 text-xs opacity-80">{clientsCaption}</p>}
              </div>
            )}
          </div>
          <FooterBottomBar copyright={copyright} legalLinks={legalLinks} />
        </div>
      </footer>
    );
  }

  return (
    <footer
      data-theme={theme}
      className="py-12 font-sans bg-theme-bg"
    >
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center space-y-8">
          {/* Logo */}
          <Link href="/" className="block">
            <div className="relative w-40 md:w-[200px] h-[60px]">
              <Image
                src={logoSrc}
                alt={`${siteContext?.data?.siteName} Logo`}
                fill
                sizes="(min-width: 768px) 200px, 160px"
                style={{ objectFit: "contain" }}
                priority={false}
              />
            </div>
          </Link>

          {/* Logo and Navigation Row */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-8 mb-8">
            <nav>
              <div className="flex flex-wrap justify-center gap-6 text-sm">
                {navItems.map((item) => (
                  <div className="disc-none" key={item.text}>
                    <Link
                      className="hover:text-theme-link text-theme-text"
                      href={resolveLinkHref(item.href, "/")}
                    >
                      {item.text}
                    </Link>
                  </div>
                ))}
              </div>
            </nav>
          </div>

          {/* Social Media Icons */}
          {socialNav && socialNav.length > 0 && (
            <div className="flex justify-center space-x-6 mb-8">
              {socialNav.map((social: SocialNetwork) => {
                const iconClass =
                  socialNetworkIconStyles[social.name as SocialNetworkName];
                if (!iconClass) return null; // Skip if network not supported

                return (
                  <a
                    key={social.name}
                    href={resolveLinkHref(social.href)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-theme-link text-theme-text"
                  >
                    <span className="sr-only">{social.name}</span>
                    <i className={`${iconClass} h-6 w-6 text-2xl`} />
                  </a>
                );
              })}
            </div>
          )}

          {/* Copyright */}
          <div className="text-sm text-theme-text">
            © {new Date().getFullYear()} {siteContext?.data?.organization?.name}. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
};

export { Footer };
export default Footer;
