import type { RegisteredComponent } from "@builder.io/sdk-react";
import { withImage } from "../../../registry/shared";
import ArticleCard from "./index";

export const registration: RegisteredComponent[] = [
  {
    component: ArticleCard,
    name: "ArticleCard",
    ...withImage(),
    inputs: [
      { name: "tag", type: "string", required: true, defaultValue: "TRAVEL GUIDE" },
      { name: "title", type: "string", required: true, defaultValue: "Article title goes here" },
      { name: "excerpt", type: "longText", defaultValue: "A short summary of the article." },
      { name: "date", type: "string", required: true, defaultValue: "March 4, 2026", helperText: "Display text, e.g. March 4, 2026" },
      { name: "image", required: true, ...{ type: "file", allowedFileTypes: ["jpeg","jpg","png","webp","avif"], defaultValue: "https://placehold.co/600x400/EEE/5ce1e6.png" } },
      { name: "link", type: "CMSLink", defaultValue: { type: "url", href: "#" } },
    ],
  },
];
