"use client";

import { FC, ReactNode } from "react";
import {
  Blocks,
  type BuilderBlock,
  type BuilderContextInterface,
} from "@builder.io/sdk-react";
import { Themeable, Alignable, Heroic, Opaque, Stylable } from "@repo/types";
import {
  alignmentClasses,
  childrenAlignmentClasses,
} from "@repo/types/design-kit/alignable";
import { ThemeProvider } from "../../common/ThemeProvider";
import { Headline } from "../../ui/Headline";
import { hasMeaningfulContent } from "../../../utils/content";

interface TileContentProps
  extends Themeable,
    Alignable,
    Heroic,
    Opaque,
    Stylable {
  eyebrow?: string;
  subheadline?: string;
  subheadlineLevel?: "h2" | "h3" | "h4" | "h5" | "h6";
  /** Legacy rich text description. Superseded by `body`, still rendered if set. */
  content?: string;
  /** Editor-owned region: Text blocks that can be edited inline on the canvas. */
  body?: { blocks: BuilderBlock[] };
  builderBlock?: BuilderBlock;
  builderContext?: BuilderContextInterface;
  children?: ReactNode;
}

const TileContent: FC<TileContentProps> = ({
  eyebrow,
  headline,
  subheadline,
  subheadlineLevel,
  isHero = false,
  content = "",
  body,
  builderBlock,
  builderContext,
  alignment = "center",
  theme = "light",
  inheritTheme = false,
  className = "",
  children,
  maskOpacity = 0.3,
}) => {

  const tileContent = (
    <section
      className={`component-tile relative flex flex-col ${alignmentClasses[alignment]} bg-theme-bg ${maskOpacity > 0 ? 'text-text-inverse' : 'text-theme-text'} ${className}`}
    >
      {/* Overlay mask - only show if opacity > 0 */}
      {maskOpacity > 0 && (
        <div
          className="absolute inset-0 bg-neutral-900 rounded-xl pointer-events-none"
          style={{ opacity: maskOpacity }}
        />
      )}
      {/* Content with relative positioning to appear above mask */}
      <div className="relative z-10">
        {eyebrow && hasMeaningfulContent(eyebrow) && (
          <p className="text-base font-medium text-theme-heading-alt uppercase tracking-wide">
            {eyebrow}
          </p>
        )}
        {/* Title */}
        {headline && <Headline level="h2" isHero={isHero}>{headline}</Headline>}
        {subheadline && hasMeaningfulContent(subheadline) && (
          <Headline level={subheadlineLevel}>{subheadline}</Headline>
        )}
        {/* Description: Text blocks the editor edits inline on the canvas */}
        {builderBlock && body?.blocks && (
          <Blocks
            parent={builderBlock.id}
            path="component.options.body.blocks"
            blocks={body.blocks}
            context={builderContext}
            className="w-full"
          />
        )}
        {/* Legacy description (content saved before `body` existed) */}
        {hasMeaningfulContent(content) && (
          <div
            className={`${maskOpacity > 0 ? "text-text-inverse" : "text-theme-text"}`}
            dangerouslySetInnerHTML={{ 
              __html: typeof content === 'string' ? content : String(content || '') 
            }}
          />
        )}

        {/* Children (Buttons) */}
        {children && (
          <div
            className={`flex flex-col sm:flex-row w-full ${childrenAlignmentClasses[alignment]}`}
          >
            {children}
          </div>
        )}
      </div>
    </section>
  );

  // Only wrap in ThemeProvider if we have an explicit theme and inheritTheme is false
  if (!inheritTheme && theme) {
    return (
      <ThemeProvider
        theme={theme}
        inheritTheme={false}
      >
        {tileContent}
      </ThemeProvider>
    );
  }
  return tileContent;
};

export { TileContent };
export default TileContent;