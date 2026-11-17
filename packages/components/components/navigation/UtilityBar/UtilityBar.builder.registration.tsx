import type { RegisteredComponent } from "@builder.io/sdk-react";
import { withImage } from "../../../registry/shared";
import UtilityBar from "./index";

export const registration: RegisteredComponent[] = [
  {
    component: UtilityBar,
    name: "UtilityBar",
    ...withImage(),
    inputs: [
      { name: "label", type: "string", localized: true, required: true, defaultValue: "Secure customer portal" },
      { name: "link", type: "CMSLink", defaultValue: { type: "url", href: "#" } },
    ],
  },
];
