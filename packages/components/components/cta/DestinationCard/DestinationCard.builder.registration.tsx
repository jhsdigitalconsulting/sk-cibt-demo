import type { RegisteredComponent } from "@builder.io/sdk-react";
import { withImage } from "../../../registry/shared";
import DestinationCard from "./index";

export const registration: RegisteredComponent[] = [
  {
    component: DestinationCard,
    name: "DestinationCard",
    ...withImage(),
    inputs: [
      { name: "country", type: "string", localized: true, required: true, defaultValue: "India" },
      { name: "fromPrice", type: "string", required: true, defaultValue: "$242" },
      { name: "image", required: true, ...{ type: "file", allowedFileTypes: ["jpeg","jpg","png","webp","avif"], defaultValue: "https://placehold.co/600x400/EEE/5ce1e6.png" } },
      { name: "pillLeft", type: "string", localized: true, defaultValue: "Tourist e-Visa" },
      { name: "pillRight", type: "string", localized: true, defaultValue: "4-6 days" },
      { name: "buttonLabel", type: "string", localized: true, defaultValue: "Get Started" },
      { name: "link", type: "CMSLink", defaultValue: { type: "url", href: "#" } },
    ],
  },
];
