import { FC, ReactNode } from "react";
import Image from "next/image";
import {
  Blocks,
  type BuilderBlock,
  type BuilderContextInterface,
} from "@builder.io/sdk-react";
import { LinkValue } from "@repo/types";
import { resolveLinkHref, shouldOpenInNewTab } from "../../../utils/links";
import Checklist, { ChecklistItem } from "./Checklist";

export type { ChecklistItem };

export interface FeatureRowProps {
  eyebrow?: string;
  heading: string;
  body: string;
  checklist?: ChecklistItem[];
  linkLabel?: string;
  link?: LinkValue;
  image: string;
  imageAlt?: string;
  reverse?: boolean;
  badgeNumber?: string;
  badgeColor?: "crimson" | "navy";
  fullHeightImage?: boolean;
  content?: { blocks: BuilderBlock[] };
  builderBlock?: BuilderBlock;
  builderContext?: BuilderContextInterface;
  children?: ReactNode;
}

const getImageUrl = (file: unknown): string => {
  if (!file) return "";
  if (typeof file === "string") return file;
  const f = file as { url?: string };
  return f.url || "";
};

const FeatureRow: FC<FeatureRowProps> = ({
  eyebrow,
  heading,
  body,
  checklist = [],
  linkLabel,
  link,
  image,
  imageAlt,
  reverse = false,
  badgeNumber,
  badgeColor = "crimson",
  fullHeightImage = false,
  content,
  builderBlock,
  builderContext,
  children,
}) => {
  const imageUrl = getImageUrl(image);
  const href = resolveLinkHref(link);
  const newTab = shouldOpenInNewTab(link) ? { target: "_blank", rel: "noopener noreferrer" } : {};
  const badgeBg = badgeColor === "navy" ? "bg-theme-bg-alt text-theme-text-alt" : "bg-theme-btn-bg text-theme-btn-text";
  const hasChildren = !!(builderBlock && content?.blocks && content.blocks.length > 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center py-8">
      <div className={`min-w-0 ${reverse ? "lg:order-2" : ""}`}>
        <div className="flex items-start gap-4">
          {badgeNumber && (
            <span
              aria-hidden="true"
              className={`shrink-0 w-10 h-10 rounded-full ${badgeBg} flex items-center justify-center font-semibold`}
            >
              {badgeNumber}
            </span>
          )}
          <div className="min-w-0 flex flex-col gap-3">
            {eyebrow && (
              <span className="text-xs font-semibold tracking-wider uppercase text-theme-heading-alt">
                {eyebrow}
              </span>
            )}
            <h3 className="!my-0">{heading}</h3>
            <p className="!my-0 text-theme-text-muted">{body}</p>
            <Checklist items={checklist} />
            {linkLabel && (
              <a href={href} {...newTab} className="font-medium text-theme-link hover:underline">
                {linkLabel} →
              </a>
            )}
            {hasChildren ? (
              <Blocks
                parent={builderBlock!.id}
                path="component.options.content.blocks"
                blocks={content!.blocks}
                context={builderContext}
              />
            ) : (
              children
            )}
          </div>
        </div>
      </div>
      <div
        className={`relative w-full overflow-hidden rounded-xl ${fullHeightImage ? "aspect-[4/5]" : "aspect-[4/3]"} ${reverse ? "lg:order-1" : ""}`}
      >
        {imageUrl && (
          <Image
            src={imageUrl}
            alt={imageAlt || heading}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 560px"
          />
        )}
      </div>
    </div>
  );
};

export { FeatureRow };
export default FeatureRow;
