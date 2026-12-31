import { FC } from "react";
import { Heroic } from "@repo/types";

interface HeadlineProps extends Pick<Heroic, "isHero"> {
  className?: string;
  level?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  /** Headline text. May hold rich text HTML from the editor. */
  text?: string;
}

// Rich text editors wrap content in a <p>, which is not valid in a heading.
const stripWrapper = (html: string) => html.replace(/^<p[^>]*>|<\/p>$/g, "");

const Headline: FC<HeadlineProps> = ({
  isHero = false,
  level = "h3",
  className = "",
  text,
}) => {
  if (!text) return null;

  const HeadingTag = isHero ? "h1" : level;

  return (
    <HeadingTag
      className={className}
      dangerouslySetInnerHTML={{ __html: stripWrapper(text) }}
    />
  );
};

export { Headline };
export default Headline;
