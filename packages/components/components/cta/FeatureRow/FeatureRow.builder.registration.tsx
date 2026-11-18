import type { RegisteredComponent } from "@builder.io/sdk-react";
import { withImage } from "../../../registry/shared";
import FeatureRow from "./index";

export const registration: RegisteredComponent[] = [
  {
    component: FeatureRow,
    name: "FeatureRow",
    ...withImage(),
    shouldReceiveBuilderProps: {
      builderBlock: true,
      builderContext: true,
    },
    inputs: [
      { name: "eyebrow", type: "string", localized: true, helperText: "Small label above the heading" },
      { name: "heading", type: "string", localized: true, required: true, defaultValue: "Visa Services" },
      { name: "body", type: "longText", localized: true, required: true, defaultValue: "Describe the service in a sentence or two." },
      {
        name: "checklist",
        type: "list",
        defaultValue: [],
        subFields: [{ name: "text", type: "string", localized: true, required: true }],
      },
      { name: "linkLabel", type: "string", localized: true, helperText: "Text of the link under the checklist" },
      { name: "link", type: "CMSLink", defaultValue: { type: "url", href: "#" } },
      { name: "image", required: true, helperText: "Image shown beside the text", ...{ type: "file", allowedFileTypes: ["jpeg","jpg","png","webp","avif"], defaultValue: "https://placehold.co/600x400/EEE/5ce1e6.png" } },
      { name: "imageAlt", type: "string", localized: true, helperText: "Alt text; defaults to the heading" },
      { name: "reverse", type: "boolean", defaultValue: false, helperText: "Image on the left, text on the right" },
      { name: "badgeNumber", type: "string", helperText: "Optional number shown in a circle, e.g. 1" },
      { name: "badgeColor", type: "string", enum: ["crimson", "navy"], defaultValue: "crimson" },
      { name: "fullHeightImage", type: "boolean", defaultValue: false, helperText: "Taller image crop" },
      { name: "content", type: "uiBlocks", hideFromUI: true, defaultValue: { blocks: [] } },
    ],
  },
];
