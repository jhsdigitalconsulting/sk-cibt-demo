import { FC } from "react";
import Image from "next/image";
import { LinkValue } from "@repo/types";
import { resolveLinkHref, shouldOpenInNewTab } from "../../../utils/links";

export interface ArticleCardProps {
  tag: string;
  title: string;
  excerpt: string;
  date: string;
  image: string;
  link?: LinkValue;
}

const getImageUrl = (file: unknown): string => {
  if (!file) return "";
  if (typeof file === "string") return file;
  const f = file as { url?: string };
  return f.url || "";
};

const ArticleCard: FC<ArticleCardProps> = ({ tag, title, excerpt, date, image, link }) => {
  const imageUrl = getImageUrl(image);
  const href = resolveLinkHref(link);
  const newTab = shouldOpenInNewTab(link) ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return (
    <article className="bg-white text-cibt-navy rounded-xl overflow-hidden flex flex-col h-full border border-gray-200">
      <div className="relative aspect-[16/9] w-full">
        {imageUrl && (
          <Image
            src={imageUrl}
            alt={title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 380px"
          />
        )}
      </div>
      <div className="p-5 flex flex-col gap-2 flex-grow min-w-0">
        <span className="text-xs font-semibold tracking-wider uppercase text-cibt-crimson">{tag}</span>
        <h4 className="!my-0 text-lg font-semibold break-words">
          <a href={href} {...newTab} className="hover:underline">
            {title}
          </a>
        </h4>
        <p className="!my-0 text-sm text-gray-600">{excerpt}</p>
        <time className="mt-auto pt-2 text-xs text-gray-500">{date}</time>
      </div>
    </article>
  );
};

export { ArticleCard };
export default ArticleCard;
