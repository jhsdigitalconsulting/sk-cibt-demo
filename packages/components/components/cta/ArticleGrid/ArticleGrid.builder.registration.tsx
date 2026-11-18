import type { RegisteredComponent } from "@builder.io/sdk-react";
import { withImage } from "../../../registry/shared";
import ArticleGrid from "./index";

export const registration: RegisteredComponent[] = [
  {
    component: ArticleGrid,
    name: "ArticleGrid",
    ...withImage(),
    inputs: [
      {
        name: "orderBy",
        friendlyName: "Order by",
        type: "string",
        enum: [
          { label: "Publish date", value: "data.publishDate" },
          { label: "Title", value: "data.title" },
          { label: "Last updated", value: "lastUpdated" },
          { label: "Created", value: "createdDate" },
        ],
        defaultValue: "data.publishDate",
        helperText: "Used when no articles are picked below.",
      },
      {
        name: "orderDirection",
        friendlyName: "Order type",
        type: "string",
        enum: ["descending", "ascending"],
        defaultValue: "descending",
      },
      {
        name: "limit",
        type: "number",
        defaultValue: 3,
        helperText: "How many articles to show.",
      },
      {
        name: "subtitle",
        friendlyName: "Only show subtitle/category",
        type: "string",
        localized: true,
        helperText: "Optional. Exact match on the article subtitle, e.g. Destination Guide.",
        advanced: true,
      },
      {
        name: "author",
        friendlyName: "Only show author",
        type: "string",
        helperText: "Optional. Exact match on the article author.",
        advanced: true,
      },
      {
        name: "columns",
        type: "string",
        enum: ["2", "3", "4"],
        defaultValue: "3",
        helperText: "Cards per row on desktop.",
      },
      {
        name: "articles",
        type: "list",
        helperText:
          "Optional. Leave empty to show the latest articles automatically, or add articles to choose exactly which ones appear.",
        subFields: [
          { name: "article", type: "reference", model: "article", required: true },
        ],
      },
    ],
  },
];
