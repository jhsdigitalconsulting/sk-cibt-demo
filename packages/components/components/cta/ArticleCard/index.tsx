import { FC } from "react";
import Image from "next/image";
import type { Article, LinkValue, ModelReference } from "@repo/types";
import { hasLinkHref, resolveLinkHref, shouldOpenInNewTab } from "../../../utils/links";

// Every content field is an optional override. When `article` references an
// entry of the `article` model, any field left empty is filled from that entry.
export interface ArticleCardProps {
  article?: ModelReference;
  tag?: string;
  title?: string;
  excerpt?: string;
  date?: string;
  image?: string;
  link?: LinkValue;
}

// Shown only while the card has no article reference, so a freshly dragged-on
// card previews sensibly. They live here, not in the Builder registration,
// because registration defaults get saved into the content and would then have
// to be cleared by hand before a reference could take effect.
const PLACEHOLDER = {
  tag: "TRAVEL GUIDE",
  title: "Article title goes here",
  excerpt: "A short summary of the article.",
  date: "March 4, 2026",
  image: "https://placehold.co/600x400/EEE/5ce1e6.png",
};

// Fixed locale + UTC keeps server and client output identical (no hydration
// mismatch) and stops the date shifting a day with the viewer's timezone.
const formatPublishDate = (publishDate: string | undefined): string => {
  if (!publishDate) return "";
  const parsed = new Date(publishDate);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
};

const getImageUrl = (file: unknown): string => {
  if (!file) return "";
  if (typeof file === "string") return file;
  const f = file as { url?: string };
  return f.url || "";
};

const ArticleCard: FC<ArticleCardProps> = ({
  article,
  tag: tagOverride,
  title: titleOverride,
  excerpt: excerptOverride,
  date: dateOverride,
  image: imageOverride,
  link: linkOverride,
}) => {
  // `article` is either a reference (content in `.value`, only populated when
  // the page was fetched with enrich: true) or an article entry bound directly,
  // e.g. `state.resultsItem` from a Builder data query (content in `.data`).
  const source = article as { value?: Article; data?: Article["data"] } | undefined;
  const data = source?.value?.data ?? source?.data;

  const fallback = article?.id ? undefined : PLACEHOLDER;

  const tag = tagOverride || data?.subtitle || fallback?.tag || "";
  const title = titleOverride || data?.title || fallback?.title || "";
  const excerpt = excerptOverride || data?.excerpt || fallback?.excerpt || "";
  const date = dateOverride || formatPublishDate(data?.publishDate) || fallback?.date || "";
  const imageUrl = getImageUrl(imageOverride || data?.image || fallback?.image);

  // A link override wins; otherwise link to the referenced article, resolved
  // through /dynamiclink so it survives handle changes.
  const referenceLink: LinkValue | undefined = article?.id
    ? {
        type: "model",
        model: article.model || "article",
        referenceId: article.id,
        href: data?.handle ? `/blogs/${data.handle}` : "#",
      }
    : undefined;
  const link = hasLinkHref(linkOverride) ? linkOverride : referenceLink || linkOverride;
  const href = resolveLinkHref(link);
  const newTab = shouldOpenInNewTab(link) ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return (
    <article className="bg-surface-page text-text-primary rounded-xl overflow-hidden flex flex-col h-full border border-border-subtle shadow-sm">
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
          <span className="w-fit rounded bg-surface-sunken px-2 py-1 text-xs font-medium text-text-secondary">
            {tag}
          </span>
        )}
        <h4 className="!my-0 text-xl font-bold leading-snug break-words">
          <a href={href} {...newTab} className="text-inherit hover:underline">
            {title}
          </a>
        </h4>
        <p className="!my-0 line-clamp-2 text-sm leading-relaxed text-text-muted">{excerpt}</p>
        <div className="mt-auto flex items-center justify-between border-t border-border-subtle pt-4">
          <time className="text-xs font-medium text-text-muted">{date}</time>
          <a
            href={href}
            {...newTab}
            className="inline-flex items-center gap-2 text-sm font-semibold text-text-brand hover:underline"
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
