import type { RegisteredComponent } from "@builder.io/sdk-react";
import { withImage } from "../../../registry/shared";
import ArticleCard from "./index";

export const registration: RegisteredComponent[] = [
  {
    component: ArticleCard,
    name: "ArticleCard",
    ...withImage(),
    inputs: [
      {
        name: "article",
        type: "reference",
        model: "article",
        helperText:
          "Pick an article to fill the card from its subtitle (tag), title, excerpt, publish date and hero image, and to link to it. Any field below overrides the article's value.",
      },
      { name: "tag", type: "string", localized: true, helperText: "Override the tag. Defaults to the article's subtitle." },
      { name: "title", type: "string", localized: true, helperText: "Override the title. Defaults to the article's title." },
      { name: "excerpt", type: "longText", localized: true, helperText: "Override the summary. Defaults to the article's excerpt." },
      { name: "date", type: "string", helperText: "Override the display date, e.g. March 4, 2026. Defaults to the article's publish date." },
      {
        name: "image",
        type: "file",
        allowedFileTypes: ["jpeg", "jpg", "png", "webp", "avif"],
        helperText: "Override the image. Defaults to the article's hero image.",
      },
      {
        name: "link",
        type: "CMSLink",
        helperText: "Override the destination. Defaults to the referenced article's page.",
      },
    ],
  },
];
