"use client";

import { useEffect, useState } from "react";
import { fetchEntries } from "@builder.io/sdk-react";
import type { Article } from "@repo/types";

export interface ArticleQuery {
  limit: number;
  orderBy: string;
  orderDirection: string;
  subtitle?: string;
  author?: string;
}

// Loads published articles from Builder.io using the author's query settings.
// Skipped when `enabled` is false, e.g. when articles were picked by hand.
// Fails quietly to an empty list so the grid renders nothing instead of
// breaking the page.
export const useArticleQuery = (query: ArticleQuery, enabled: boolean): Article[] => {
  const [articles, setArticles] = useState<Article[]>([]);
  const { limit, orderBy, orderDirection, subtitle, author } = query;

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const filter: Record<string, string> = {};
    if (subtitle) filter["data.subtitle"] = subtitle;
    if (author) filter["data.author"] = author;
    fetchEntries({
      apiKey: process.env.NEXT_PUBLIC_BUILDER_API_KEY as string,
      model: "article",
      limit,
      fields: "id,data",
      omit: "data.blocks",
      query: filter,
      sort: { [orderBy]: orderDirection === "ascending" ? 1 : -1 },
    })
      .then((results) => {
        if (!cancelled) setArticles((results || []) as unknown as Article[]);
      })
      .catch(() => {
        if (!cancelled) setArticles([]);
      });
    return () => {
      cancelled = true;
    };
  }, [limit, orderBy, orderDirection, subtitle, author, enabled]);

  return articles;
};
