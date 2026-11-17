"use client";

import { FC } from "react";
import type { ModelReference } from "@repo/types";
import ArticleCard from "../ArticleCard";
import { useArticleQuery } from "./useLatestArticles";

export interface ArticleGridProps {
  // Articles picked by hand. Leave empty to show the latest articles instead.
  articles?: Array<{ article?: ModelReference }>;
  limit?: number;
  orderBy?: string;
  orderDirection?: string;
  subtitle?: string;
  author?: string;
  columns?: string;
}

// Static class names so Tailwind can see them at build time.
const COLUMN_CLASSES: Record<string, string> = {
  "2": "grid-cols-1 md:grid-cols-2",
  "3": "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
  "4": "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
};

const ArticleGrid: FC<ArticleGridProps> = ({
  articles,
  limit = 3,
  orderBy = "data.publishDate",
  orderDirection = "descending",
  subtitle,
  author,
  columns = "3",
}) => {
  const picked = (articles || []).filter((item) => item.article?.id);
  const latest = useArticleQuery(
    { limit, orderBy, orderDirection, subtitle, author },
    picked.length === 0,
  );
  const items = picked.length > 0 ? picked.map((item) => item.article) : latest;

  return (
    <div className={`grid gap-5 w-full max-w-[1200px] mx-auto px-4 ${COLUMN_CLASSES[columns] || COLUMN_CLASSES["3"]}`}>
      {items.map((item, index) => (
        <ArticleCard key={item?.id || index} article={item as ModelReference} />
      ))}
    </div>
  );
};

export { ArticleGrid };
export default ArticleGrid;
