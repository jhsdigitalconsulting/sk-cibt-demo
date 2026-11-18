import type { RegisteredComponent } from "@builder.io/sdk-react";
import { standardThemes, withImage } from "../../../registry/shared";
import Footer from "./index";

export const registration: RegisteredComponent[] = [
  {
    component: Footer,
    name: "Footer",
    ...withImage(),
    inputs: [
      {
        name: "theme",
        type: "string",
        enum: standardThemes,
        defaultValue: "dark",
        friendlyName: "Theme",
        helperText: "Visual theme for the footer background, text and links.",
      },
      {
        name: "logo",
        type: "file",
        allowedFileTypes: ["jpeg", "jpg", "png", "svg", "webp", "gif"],
        friendlyName: "Logo",
        helperText: "Leave empty to use the logo from the Site context.",
      },
      {
        name: "navigation",
        type: "reference",
        model: "navigation",
        friendlyName: "Footer Navigation",
        helperText:
          "Pick the Navigation entry shown here. Leave empty to use the built-in default menu.",
      },
      { name: "wordmarkPrimary", type: "string", helperText: "Text logo, first part (colored), e.g. CIBT. Overrides the logo image in the multi-column layout." },
      { name: "wordmarkSecondary", type: "string", helperText: "Text logo, second part (white), e.g. visas." },
      { name: "tagline", type: "string", localized: true, helperText: "Short line under the logo (multi-column layout)." },
      { name: "phone", type: "string", helperText: "Phone number shown under the tagline." },
      { name: "languageLabel", type: "string", localized: true, helperText: "Static language selector label, e.g. United States · English." },
      {
        name: "linkGroups",
        type: "list",
        friendlyName: "Link Columns",
        helperText: "Adding columns switches the footer to the multi-column layout.",
        subFields: [
          { name: "heading", type: "string", localized: true, required: true },
          {
            name: "links",
            type: "list",
            subFields: [
              { name: "text", type: "string", localized: true, required: true },
              { name: "link", type: "CMSLink", defaultValue: { type: "url", href: "#" } },
            ],
          },
        ],
      },
      { name: "clientsHeading", type: "string", localized: true, helperText: "Heading of the client portal column." },
      { name: "clientsButtonLabel", type: "string", localized: true },
      { name: "clientsButtonLink", type: "CMSLink", defaultValue: { type: "url", href: "#" } },
      { name: "clientsCaption", type: "string", localized: true },
      {
        name: "legalLinks",
        type: "list",
        friendlyName: "Legal Links",
        helperText: "Links in the bottom bar, shown separated by dots.",
        subFields: [
          { name: "text", type: "string", localized: true, required: true },
          { name: "link", type: "CMSLink", defaultValue: { type: "url", href: "#" } },
        ],
      },
      {
        name: "socialNetworks",
        type: "list",
        subFields: [
          { name: "name", type: "string" },
          { name: "href", type: "string" },
        ],
      },
    ],
  },
];
