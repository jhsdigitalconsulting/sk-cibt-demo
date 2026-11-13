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
    <article className="bg-white text-cibt-navy rounded-xl overflow-hidden flex flex-col h-full border border-gray-200 shadow-sm">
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
      <div className="p-5 flex flex-col gap-3 flex-grow min-w-0">
        {tag && (
          <span className="w-fit rounded bg-gray-100 px-2 py-1 text-xs font-medium text-gray-700">
            {tag}
          </span>
        )}
        <h4 className="!my-0 text-xl font-bold leading-snug break-words">
          <a href={href} {...newTab} className="text-inherit hover:underline">
            {title}
          </a>
        </h4>
        <p className="!my-0 line-clamp-2 text-sm leading-relaxed text-gray-600">{excerpt}</p>
        <div className="mt-auto flex items-center justify-between border-t border-gray-200 pt-4">
          <time className="text-xs font-medium text-gray-600">{date}</time>
          <a
            href={href}
            {...newTab}
            className="inline-flex items-center gap-2 text-sm font-semibold text-cibt-crimson hover:underline"
          >
            Read More
            <i className="fa-solid fa-arrow-right text-xs" aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
};

export { ArticleCard };
export default ArticleCard;
